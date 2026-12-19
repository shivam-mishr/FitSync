const dialog = document.querySelector(".app-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogContent = document.querySelector(".dialog-content");

const cardLoginForm = document.querySelector(".card-login-form");

function clearCardLoginForm() {
  if (!cardLoginForm) {
    return;
  }

  cardLoginForm.reset();
  cardLoginForm.elements.email.value = "";
  cardLoginForm.elements.password.value = "";
}

clearCardLoginForm();
window.addEventListener("pageshow", clearCardLoginForm);

const dialogViews = {
  login: {
    title: "Admin sign in",
    content: `
      <form class="login-form">
        <label>Email address<input name="email" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" required /></label>
        <label>Password<input name="password" type="password" autocomplete="current-password" required /></label>
        <button class="dialog-submit" type="submit">Sign in</button>
        <p class="login-message" role="status" aria-live="polite" hidden></p>
      </form>
    `,
  },
  "create-account": {
    title: "Create a new account",
    content: `
      <form class="login-form create-account-form">
        <label>Name<input name="name" type="text" autocomplete="name" required /></label>
        <label>Email address<input name="email" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" required /></label>
        <label>Password<input name="password" type="password" autocomplete="new-password" minlength="8" required /></label>
        <button class="dialog-submit" type="submit">Create account</button>
        <p class="login-message" role="status" aria-live="polite" hidden></p>
      </form>
    `,
  },
};

document.querySelectorAll("[data-dialog]").forEach((button) => {
  button.addEventListener("click", () => {
    const view = dialogViews[button.dataset.dialog];
    dialogTitle.textContent = view.title;
    dialogContent.innerHTML = view.content;
    dialog.showModal();
  });
});

document.querySelector(".dialog-close").addEventListener("click", () => {
  dialog.close();
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    dialog.close();
  }
});

document.querySelector(".card-login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const message = form.querySelector(".card-login-message");
  const submitButton = form.querySelector(".card-login-submit");
  submitButton.disabled = true;
  message.hidden = false;
  message.textContent = "Signing in...";

  const emailMatches = form.elements.email.value.trim().toLowerCase() === "shivam@fitsync.com";
  const passwordMatches = form.elements.password.value === "admin@12345678";

  if (emailMatches && passwordMatches) {
    window.location.assign("./plan.html");
    return;
  }

  message.textContent = "Invalid email or password.";
  submitButton.disabled = false;
});

dialog.addEventListener("submit", async (event) => {
  if (!event.target.matches(".login-form")) {
    return;
  }

  event.preventDefault();
  const form = event.target;
  if (form.matches(".create-account-form")) {
    const message = form.querySelector(".login-message");
    message.hidden = false;
    message.dataset.state = "pending";
    message.textContent = "Account creation is ready for the next setup step.";
    return;
  }

  const message = form.querySelector(".login-message");
  const submitButton = form.querySelector(".dialog-submit");
  const passwordInput = form.elements.password;
  message.hidden = false;
  message.dataset.state = "pending";
  message.textContent = "Signing in...";
  submitButton.disabled = true;

  let response;
  try {
    response = await fetch("./api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.elements.email.value,
        password: passwordInput.value,
      }),
    });
  } catch {
    message.dataset.state = "error";
    message.textContent = "Could not connect to FitSync. Try again.";
    submitButton.disabled = false;
    return;
  }

  if (response.status === 401) {
    message.dataset.state = "error";
    message.textContent = "Invalid email or password.";
    passwordInput.value = "";
    passwordInput.focus();
    submitButton.disabled = false;
    return;
  }

  if (!response.ok) {
    message.dataset.state = "error";
    message.textContent = "Sign in failed. Try again.";
    submitButton.disabled = false;
    return;
  }

  window.location.assign("./admin-dashboard.html");
});
