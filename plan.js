const form = document.querySelector("#plan-form");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const age = Number(document.querySelector("#age").value);
  const height = Number(document.querySelector("#height").value);
  const weight = Number(document.querySelector("#weight").value);
  const goal = document.querySelector("#goal").value;
  const duration = document.querySelector("#duration").value;
  const sex = document.querySelector("#sex").value;

  if (!age || !height || !weight || !goal || !sex) {
    return;
  }
  const params = new URLSearchParams({ age, height, weight, goal, duration, sex });
  window.location.replace(`./plan-result.html?${params.toString()}`);
});
