const countdown = document.querySelector("#workout-countdown");
const timerStatus = document.querySelector("#workout-timer-status");
const storageKey = "fitsync.workout.endsAt";
const workoutDuration = 30 * 60 * 1000;
const now = Date.now();
const storedValue = window.localStorage.getItem(storageKey);
const storedEnd = storedValue === null ? null : Number(storedValue);
const hasStoredEnd = storedEnd !== null && Number.isFinite(storedEnd) && storedEnd > 0;
const startsNewWorkout =
  !hasStoredEnd || (storedEnd <= now && document.body.dataset.workoutPage === "workout");
let workoutEndsAt = startsNewWorkout ? now + workoutDuration : storedEnd;
let intervalId = null;

if (startsNewWorkout) {
  window.localStorage.setItem(storageKey, String(workoutEndsAt));
}

function updateWorkoutCountdown() {
  const secondsLeft = Math.max(0, Math.ceil((workoutEndsAt - Date.now()) / 1000));
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  countdown.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  countdown.dateTime = `PT${secondsLeft}S`;

  if (secondsLeft === 0) {
    if (intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
    timerStatus.textContent = "Workout time is up.";
  }
}

window.addEventListener("storage", (event) => {
  if (event.key !== storageKey || event.newValue === null) {
    return;
  }

  const updatedEnd = Number(event.newValue);
  if (!Number.isFinite(updatedEnd) || updatedEnd <= 0) {
    return;
  }

  workoutEndsAt = updatedEnd;
  updateWorkoutCountdown();
  if (workoutEndsAt > Date.now() && intervalId === null) {
    intervalId = window.setInterval(updateWorkoutCountdown, 1000);
  }
});

timerStatus.textContent = "Continues across workout pages.";
updateWorkoutCountdown();
if (workoutEndsAt > Date.now()) {
  intervalId = window.setInterval(updateWorkoutCountdown, 1000);
}
