# FitSync

FitSync is a responsive fitness web app for exploring exercises, starting a workout timer, browsing gym accessories, and generating a basic workout plan from age, height, weight, goal, duration, and sex.

The project also includes an admin sign-in and dashboard for managing saved fitness profiles.

## Features

- Exercise category browsing with exercise and warm-up videos
- 30-minute workout timer
- Gym accessory guide
- Personalized weekly or monthly plan form
- BMI and workout plan result pages
- Admin sign-in and protected dashboard
- SQLite profile storage
- Responsive desktop and mobile layouts

## Tech Stack

- HTML, CSS, and JavaScript
- Python standard library HTTP server
- SQLite
- Git LFS for large video assets

## Run Locally

### Requirements

- Python 3
- PowerShell on Windows

### Start with PowerShell

Set your admin credentials in the environment before starting the server:

```powershell
$env:FITSYNC_ADMIN_EMAIL = "your-admin-email@example.com"
$env:FITSYNC_ADMIN_PASSWORD = "your-secure-password"
python server.py --host 127.0.0.1 --port 8765
```

Open **http://127.0.0.1:8765/** in your browser.

You can also use the included PowerShell launcher, which asks for the email and password interactively:

```powershell
.\run-server.ps1
```

## Admin Pages

- Sign-in: `http://127.0.0.1:8765/admin.html`
- Dashboard: `http://127.0.0.1:8765/admin-dashboard.html`

The dashboard requires authentication from the server. Use the `FITSYNC_ADMIN_EMAIL` and `FITSYNC_ADMIN_PASSWORD` values configured when the server starts.

## Main Pages

- `index.html` - Welcome and navigation
- `exercises.html` - Exercise categories
- `workout.html` - Workout session
- `plan.html` - Fitness profile form
- `plan-result.html` - Generated plan results
- `accessories.html` - Gym accessories
- `warmup-video.html` - Warm-up video player
- `admin.html` - Admin sign-in
- `admin-dashboard.html` - Admin dashboard

## Project Structure

```text
assets/            Images and app badges
server.py          Python HTTP server and API endpoints
plan.js            Plan form and plan calculations
plan-result.js     Result page rendering
workout.css/js     Workout page styles and timer
exercises.css/js   Exercise browser
*.html             Application pages
*.css              Page-specific styles
```

## Git LFS

Video files are stored with Git LFS. Install Git LFS and pull the media after cloning:

```powershell
git lfs install
git lfs pull
```

## Data Storage

On Windows, the server stores validated fitness profiles in `<LOCALAPPDATA>\FitSync\profiles.sqlite3`. On other systems, it uses `~/.local/share/fitsync/profiles.sqlite3`.

## Disclaimer

FitSync provides general fitness information and is not a substitute for advice from a qualified medical or fitness professional.
