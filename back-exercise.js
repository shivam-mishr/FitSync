const video = document.querySelector("#back-video");
const timer = document.querySelector("#back-timer");
const statusMessage = document.querySelector("#back-status");

let remainingMilliseconds = 60_000;
let playbackStartedAt = null;
let intervalId = null;

function getRemainingMilliseconds() {
  if (playbackStartedAt === null) {
    return remainingMilliseconds;
  }

  return Math.max(0, remainingMilliseconds - (performance.now() - playbackStartedAt));
}

function renderTimer() {
  const totalSeconds = Math.ceil(getRemainingMilliseconds() / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  timer.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  timer.dateTime = `PT${totalSeconds}S`;
}

function stopTimer() {
  if (intervalId === null) {
    return;
  }

  remainingMilliseconds = getRemainingMilliseconds();
  playbackStartedAt = null;
  window.clearInterval(intervalId);
  intervalId = null;
  renderTimer();
}

function tick() {
  renderTimer();

  if (getRemainingMilliseconds() === 0) {
    remainingMilliseconds = 0;
    playbackStartedAt = null;
    window.clearInterval(intervalId);
    intervalId = null;
    video.pause();
    statusMessage.textContent = "One-minute set complete. Take a moment to rest.";
  }
}

video.addEventListener("playing", () => {
  if (intervalId !== null || remainingMilliseconds <= 0) {
    return;
  }

  playbackStartedAt = performance.now();
  intervalId = window.setInterval(tick, 200);
  statusMessage.textContent = "Timer running. Pause the video to pause the timer.";
});

video.addEventListener("pause", () => {
  stopTimer();
  if (remainingMilliseconds > 0) {
    statusMessage.textContent = "Timer paused. Press play to continue your set.";
  }
});

video.addEventListener("error", () => {
  statusMessage.textContent = "The Back 1 video could not be played in this browser.";
});

video.play().catch(() => {
  statusMessage.textContent = "Press play to start the video and one-minute timer.";
});
