function bmiCategory(bmi) {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Healthy range";
  if (bmi < 30) return "Overweight";
  return "Obesity range";
}

function goalPlan(goal) {
  const plans = {
    "fat-loss": ["Incline walk or cycling", "Full-body strength circuit", "Moderate cardio + core"],
    "muscle-gain": ["Push: chest, shoulders, triceps", "Pull: back and biceps", "Legs: squat, hinge and calves"],
    "strength": ["Squat and single-leg work", "Bench press and push variations", "Deadlift and pull variations"],
    "general-fitness": ["Full-body strength", "Cardio intervals", "Mobility and core"]
  };
  return plans[goal] || plans["general-fitness"];
}

const params = new URLSearchParams(window.location.search);
const height = Number(params.get("height"));
const weight = Number(params.get("weight"));
const goal = params.get("goal");
const duration = params.get("duration");
const output = document.querySelector("#generated-plan");

if (!height || !weight || !goal) {
  output.innerHTML = `<p>Please <a href="./plan.html">enter your details</a> first.</p>`;
} else {
  const bmi = weight / ((height / 100) ** 2);
  const category = bmiCategory(bmi);
  const workouts = goalPlan(goal);
  const periodCount = duration === "month" ? 4 : 7;
  const schedule = [];

  for (let index = 0; index < periodCount; index += 1) {
    if (duration === "week") {
      const label = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][index];
      if (index === 6) schedule.push({ label, work: ["Rest and gentle stretching", "Light walk or mobility", "Plan recovery and sleep"] });
      else if (index === 5) schedule.push({ label, work: ["Easy cardio", "Choose a comfortable pace", "10-minute mobility cooldown"] });
      else schedule.push({ label, work: [workouts[index % workouts.length], "3 sets of 8-12 repetitions", "Warm-up and 5-minute cooldown"] });
    } else {
      schedule.push({ label: `Week ${index + 1}`, work: [workouts[0], workouts[1], workouts[2], `Increase effort gradually: week ${index + 1} of 4`, "At least one full rest or mobility day"] });
    }
  }

  const scheduleHtml = schedule.map((item) => `
    <article class="schedule-card">
      <h3>${item.label}</h3>
      <ul>${item.work.map((task) => `<li>${task}</li>`).join("")}</ul>
    </article>
  `).join("");

  output.innerHTML = `
    <div class="plan-summary">
      <div class="summary-card">BMI<strong>${bmi.toFixed(1)}</strong></div>
      <div class="summary-card">BMI category<strong>${category}</strong></div>
      <div class="summary-card">Plan<strong>${duration === "month" ? "4 weeks" : "7 days"}</strong></div>
    </div>
    <section class="bmi-graph" aria-label="BMI graph">
      <div class="bmi-graph-header"><h2>Your BMI</h2><span>${category}</span></div>
      <div class="bmi-circle-layout">
        <div class="bmi-ring"><div class="bmi-ring-content"><strong>${bmi.toFixed(1)}</strong><span>${category}</span></div></div>
        <div class="bmi-legend">
          <div class="bmi-legend-item"><i style="background:#7eb8ff"></i><div><strong>Underweight</strong>Below 18.5</div></div>
          <div class="bmi-legend-item"><i style="background:#70c96a"></i><div><strong>Healthy</strong>18.5 - 24.9</div></div>
          <div class="bmi-legend-item"><i style="background:#f2c84b"></i><div><strong>Overweight</strong>25.0 - 29.9</div></div>
          <div class="bmi-legend-item"><i style="background:#f07a67"></i><div><strong>Obesity</strong>30.0 and above</div></div>
        </div>
      </div>
    </section>
    <p class="bmi-note">This beginner-friendly plan is general guidance, not medical advice. Stop if you feel pain, dizziness, or unusual fatigue.</p>
    <div class="schedule">${scheduleHtml}</div>
  `;
}
