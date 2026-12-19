import argparse
import hmac
import http.cookies
import json
import math
import os
import secrets
import sqlite3
import sys
import threading
import time
import urllib.parse
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


ROOT = Path(__file__).resolve().parent
COOKIE_NAME = "fitsync_admin_session"
SESSION_TTL_SECONDS = 8 * 60 * 60
MAX_REQUEST_BYTES = 8192
ALLOWED_GOALS = {
    "fat_loss",
    "muscle_gain",
    "strength",
    "endurance",
    "general_fitness",
}
ALLOWED_EXPERIENCE_LEVELS = {"beginner", "intermediate", "advanced"}
ALLOWED_LOCATIONS = {"commercial_gym", "home_dumbbells", "bodyweight_only"}
ALLOWED_BIOLOGICAL_SEX = {"female", "male", "intersex", "prefer_not_to_say"}
SESSIONS = {}
SESSIONS_LOCK = threading.Lock()


class FitSyncHandler(SimpleHTTPRequestHandler):
    server_version = "FitSync"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def _request_path(self):
        return urllib.parse.unquote(urllib.parse.urlsplit(self.path).path).casefold()

    def _send_json(self, status, payload, headers=()):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        for name, value in headers:
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(body)

    def _read_json_object(self):
        if self.headers.get_content_type() != "application/json":
            self._send_json(415, {"error": "Expected a JSON request."})
            return None

        try:
            length = int(self.headers.get("Content-Length", ""))
        except ValueError:
            self._send_json(400, {"error": "Invalid request."})
            return None

        if length <= 0 or length > MAX_REQUEST_BYTES:
            self._send_json(400, {"error": "Invalid request."})
            return None

        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self._send_json(400, {"error": "Invalid request."})
            return None

        if not isinstance(payload, dict):
            self._send_json(400, {"error": "Invalid request."})
            return None
        return payload

    def _session_token(self):
        cookie = http.cookies.SimpleCookie()
        try:
            cookie.load(self.headers.get("Cookie", ""))
        except http.cookies.CookieError:
            return None

        morsel = cookie.get(COOKIE_NAME)
        return morsel.value if morsel else None

    def _is_authenticated(self):
        token = self._session_token()
        if not token:
            return False

        with SESSIONS_LOCK:
            expires_at = SESSIONS.get(token)
            if expires_at is None:
                return False
            if expires_at <= time.time():
                del SESSIONS[token]
                return False
            return True

    def do_GET(self):
        path = self._request_path()
        if path == "/api/session":
            self._send_json(200, {"authenticated": self._is_authenticated()})
            return

        if path == "/admin-dashboard.html" and not self._is_authenticated():
            self.send_response(303)
            self.send_header("Location", "/admin.html")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            return

        super().do_GET()

    def do_POST(self):
        path = self._request_path()
        if path == "/api/login":
            self._login()
            return
        if path == "/api/logout":
            self._logout()
            return
        if path == "/api/profiles":
            if not self._is_authenticated():
                self._send_json(401, {"error": "Admin sign-in required."})
                return
            self._save_profile()
            return
        self.send_error(404, "Not found")

    def _login(self):
        payload = self._read_json_object()
        if payload is None:
            return

        email = payload.get("email")
        password = payload.get("password")
        if not isinstance(email, str) or not isinstance(password, str):
            self._send_json(400, {"error": "Invalid request."})
            return

        email_matches = hmac.compare_digest(
            email.strip().casefold().encode("utf-8"),
            ADMIN_EMAIL.casefold().encode("utf-8"),
        )
        password_matches = hmac.compare_digest(
            password.encode("utf-8"),
            ADMIN_PASSWORD.encode("utf-8"),
        )
        if not (email_matches and password_matches):
            self._send_json(401, {"error": "Invalid email or password."})
            return

        token = secrets.token_urlsafe(32)
        with SESSIONS_LOCK:
            SESSIONS[token] = time.time() + SESSION_TTL_SECONDS

        cookie = (
            f"{COOKIE_NAME}={token}; HttpOnly; SameSite=Strict; "
            f"Path=/; Max-Age={SESSION_TTL_SECONDS}"
        )
        self._send_json(
            200,
            {"authenticated": True},
            headers=(("Set-Cookie", cookie),),
        )

    def _logout(self):
        token = self._session_token()
        if token:
            with SESSIONS_LOCK:
                SESSIONS.pop(token, None)

        expired_cookie = (
            f"{COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0"
        )
        self._send_json(
            200,
            {"authenticated": False},
            headers=(("Set-Cookie", expired_cookie),),
        )

    def _save_profile(self):
        payload = self._read_json_object()
        if payload is None:
            return

        try:
            profile = validate_profile(payload)
        except ValueError as error:
            self._send_json(400, {"error": str(error)})
            return

        try:
            profile_id = store_profile(profile)
        except (OSError, sqlite3.Error) as error:
            self.log_error("Could not save an onboarding profile: %s", error)
            self._send_json(500, {"error": "Could not save this profile. Try again."})
            return

        self._send_json(201, {"saved": True, "profile_id": profile_id})

    def end_headers(self):
        if self._request_path() == "/admin-dashboard.html":
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def list_directory(self, path):
        self.send_error(404, "Not found")
        return None


def validate_profile(payload):
    def choice(name, allowed, label):
        value = payload.get(name)
        if not isinstance(value, str) or value not in allowed:
            raise ValueError(f"Choose a valid {label}.")
        return value

    def integer(name, minimum, maximum, label):
        value = payload.get(name)
        if type(value) is not int or not minimum <= value <= maximum:
            raise ValueError(f"Enter a valid {label}.")
        return value

    def measurement(name, minimum, maximum, label):
        value = payload.get(name)
        if (
            isinstance(value, bool)
            or not isinstance(value, (int, float))
            or value < minimum
            or value > maximum
            or not math.isfinite(value)
        ):
            raise ValueError(f"Enter a valid {label}.")
        return float(value)

    injuries = payload.get("injuries_limitations")
    if not isinstance(injuries, str) or not injuries.strip() or len(injuries) > 2000:
        raise ValueError("Describe any limitations or enter None.")
    if payload.get("consent") is not True:
        raise ValueError("Consent is required before saving this profile.")

    return {
        "primary_goal": choice("primary_goal", ALLOWED_GOALS, "primary goal"),
        "experience_level": choice(
            "experience_level", ALLOWED_EXPERIENCE_LEVELS, "experience level"
        ),
        "training_days": integer("training_days", 1, 7, "training days"),
        "minutes_per_session": integer(
            "minutes_per_session", 10, 240, "session length"
        ),
        "workout_location": choice(
            "workout_location", ALLOWED_LOCATIONS, "workout location"
        ),
        "injuries_limitations": injuries.strip(),
        "age": integer("age", 13, 120, "age"),
        "biological_sex": choice(
            "biological_sex", ALLOWED_BIOLOGICAL_SEX, "biological sex"
        ),
        "height_cm": measurement("height_cm", 50, 250, "height"),
        "weight_kg": measurement("weight_kg", 20, 400, "weight"),
        "consent": True,
    }


def store_profile(profile):
    local_app_data = os.environ.get("LOCALAPPDATA")
    if local_app_data:
        data_directory = Path(local_app_data) / "FitSync"
    else:
        data_directory = Path.home() / ".local" / "share" / "fitsync"
    data_directory.mkdir(parents=True, exist_ok=True)
    database_path = data_directory / "profiles.sqlite3"

    with sqlite3.connect(database_path, timeout=5) as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS onboarding_profiles (
                id INTEGER PRIMARY KEY,
                created_at TEXT NOT NULL,
                primary_goal TEXT NOT NULL,
                experience_level TEXT NOT NULL,
                training_days INTEGER NOT NULL,
                minutes_per_session INTEGER NOT NULL,
                workout_location TEXT NOT NULL,
                injuries_limitations TEXT NOT NULL,
                age INTEGER NOT NULL,
                biological_sex TEXT NOT NULL,
                height_cm REAL NOT NULL,
                weight_kg REAL NOT NULL,
                consent INTEGER NOT NULL CHECK(consent = 1)
            )
            """
        )
        cursor = connection.execute(
            """
            INSERT INTO onboarding_profiles (
                created_at, primary_goal, experience_level, training_days,
                minutes_per_session, workout_location, injuries_limitations,
                age, biological_sex, height_cm, weight_kg, consent
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                datetime.now(timezone.utc).isoformat(timespec="seconds"),
                profile["primary_goal"],
                profile["experience_level"],
                profile["training_days"],
                profile["minutes_per_session"],
                profile["workout_location"],
                profile["injuries_limitations"],
                profile["age"],
                profile["biological_sex"],
                profile["height_cm"],
                profile["weight_kg"],
                int(profile["consent"]),
            ),
        )
        return cursor.lastrowid


def main():
    parser = argparse.ArgumentParser(description="Run the FitSync local web app.")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()

    global ADMIN_EMAIL, ADMIN_PASSWORD
    ADMIN_EMAIL = os.environ.get("FITSYNC_ADMIN_EMAIL")
    ADMIN_PASSWORD = os.environ.get("FITSYNC_ADMIN_PASSWORD")
    if not ADMIN_EMAIL or not ADMIN_PASSWORD:
        sys.exit(
            "Set FITSYNC_ADMIN_EMAIL and FITSYNC_ADMIN_PASSWORD before starting the server."
        )

    with ThreadingHTTPServer((args.host, args.port), FitSyncHandler) as server:
        print(f"FitSync is available at http://{args.host}:{args.port}/")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nFitSync server stopped.")


if __name__ == "__main__":
    main()
