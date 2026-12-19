const loginForm = document.querySelector("#admin-login-form");
const loginStatus = document.querySelector("#admin-login-status");
const submitButton = loginForm.querySelector('button[type="submit"]');

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  submitButton.disabled = true;
  loginStatus.textContent = "Signing in...";

  let response;
  try {
    response = await fetch("./api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: loginForm.elements.email.value,
        password: loginForm.elements.password.value,
      }),
    });
  } catch {
    loginStatus.textContent = "Could not connect to FitSync. Try again.";
    submitButton.disabled = false;
    return;
  }

  if (response.status === 401) {
    loginStatus.textContent = "Invalid email or password.";
    loginForm.elements.password.value = "";
    loginForm.elements.password.focus();
    submitButton.disabled = false;
    return;
  }

  if (!response.ok) {
    loginStatus.textContent = "Sign in failed. Try again.";
    submitButton.disabled = false;
    return;
  }

  window.location.assign("./admin-dashboard.html");
});
