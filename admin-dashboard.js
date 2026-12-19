const dashboardStatus = document.querySelector("#admin-dashboard-status");
const logoutButton = document.querySelector("#admin-logout");
const onboardingForm = document.querySelector("#onboarding-form");
const saveButton = onboardingForm.querySelector('button[type="submit"]');

async function verifyAdminSession() {
  let response;
  try {
    response = await fetch("./api/session", { cache: "no-store" });
  } catch {
    dashboardStatus.textContent = "Could not verify your admin session.";
    return;
  }

  if (!response.ok) {
    dashboardStatus.textContent = "Could not verify your admin session.";
    return;
  }

  const session = await response.json();
  if (!session.authenticated) {
    window.location.replace("./admin.html");
  }
}

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;
  let response;
  try {
    response = await fetch("./api/logout", { method: "POST" });
  } catch {
    dashboardStatus.textContent = "Could not sign out. Try again.";
    logoutButton.disabled = false;
    return;
  }

  if (!response.ok) {
    dashboardStatus.textContent = "Could not sign out. Try again.";
    logoutButton.disabled = false;
    return;
  }

  window.location.assign("./admin.html");
});

verifyAdminSession();

onboardingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  saveButton.disabled = true;
  dashboardStatus.dataset.state = "";
  dashboardStatus.textContent = "Saving profile...";

  const formValues = Object.fromEntries(new FormData(onboardingForm));
  const profile = {
    ...formValues,
    training_days: Number(formValues.training_days),
    minutes_per_session: Number(formValues.minutes_per_session),
    age: Number(formValues.age),
    height_cm: Number(formValues.height_cm),
    weight_kg: Number(formValues.weight_kg),
    consent: onboardingForm.elements.consent.checked,
  };

  let response;
  try {
    response = await fetch("./api/profiles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
  } catch {
    dashboardStatus.dataset.state = "error";
    dashboardStatus.textContent = "Could not connect to FitSync. Try again.";
    saveButton.disabled = false;
    return;
  }

  if (response.status === 401) {
    window.location.replace("./admin.html");
    return;
  }

  let result;
  try {
    result = await response.json();
  } catch {
    dashboardStatus.dataset.state = "error";
    dashboardStatus.textContent = "Could not save this profile. Try again.";
    saveButton.disabled = false;
    return;
  }

  if (!response.ok || result.saved !== true) {
    dashboardStatus.dataset.state = "error";
    dashboardStatus.textContent = result.error || "Could not save this profile. Try again.";
    saveButton.disabled = false;
    return;
  }

  onboardingForm.reset();
  dashboardStatus.dataset.state = "success";
  dashboardStatus.textContent = "Profile saved on this computer. You can add another member.";
  saveButton.disabled = false;
});
