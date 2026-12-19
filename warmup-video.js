const clips = {
  "arms-circle": {
    title: "Arms circle",
    category: "WARM-UP",
    src: "./arms-circle.mp4",
  },
  "toe-touches": {
    title: "TOE touches",
    category: "WARM-UP",
    src: "./toe-touches.mp4",
  },
  "hip-circles": {
    title: "HIP circles",
    category: "WARM-UP",
    src: "./hip-circle.mp4",
  },
  "neck-rolls": {
    title: "Neck Rolls",
    category: "WARM-UP",
    src: "./neck-rolls.mp4",
  },
  "indoor-cycling": {
    title: "Indoor Cycling",
    category: "CARDIO",
    src: "./indoor-cycling.mp4",
  },
  "cross-trainer": {
    title: "Cross-Trainer",
    category: "CARDIO",
    src: "./cross-trainer.mp4",
  },
  treadmill: {
    title: "Treadmill",
    category: "CARDIO",
    src: "./treadmill.mp4",
  },
  chest: {
    title: "Chest",
    category: "STRENGTH",
    src: "./Chest.MOV",
  },
  "butterfly-chest": {
    title: "Butterfly Chest",
    category: "STRENGTH",
    src: "./Butterfuly%20Chest.MOV",
  },
  "biceps-machine": {
    title: "Biceps with machine",
    category: "STRENGTH",
    src: "./Biceps%20with%20machine.MOV",
  },
  "heavy-chest": {
    title: "Heavy Chest",
    category: "STRENGTH",
    src: "./Heavy%20Chest.MOV",
  },
  squat: {
    title: "Squat",
    category: "LEGS",
    src: "./Squat.MOV",
  },
  "pull-ups": {
    title: "PullUps",
    category: "BACK",
    src: "./PullUps.MOV",
  },
  shoulder: {
    title: "Shoulder",
    category: "SHOULDERS",
    src: "./Shoulder.MOV",
  },
  triceps: {
    title: "Triceps",
    category: "ARMS",
    src: "./Triceps.MOV",
  },
};

const category = document.querySelector("#exercise-video-category");
const title = document.querySelector("#exercise-video-title");
const video = document.querySelector("#exercise-video");
const statusMessage = document.querySelector("#exercise-video-status");
const clip = clips[new URLSearchParams(window.location.search).get("move")];
const backLink = document.querySelector("#exercise-back-link");
const backLabel = document.querySelector("#exercise-back-label");
const move = new URLSearchParams(window.location.search).get("move");

if (["chest", "butterfly-chest", "biceps-machine", "heavy-chest", "pull-ups", "shoulder", "squat", "triceps"].includes(move)) {
  backLink.href = "./exercises.html";
  backLink.setAttribute("aria-label", "Back to exercise categories");
  backLabel.textContent = "Exercises";
}

if (!clip) {
  title.textContent = "Exercise not found";
  statusMessage.textContent = "Choose an exercise from the workout page.";
  video.hidden = true;
} else {
  category.textContent = `FITSYNC / ${clip.category}`;
  title.textContent = clip.title;
  document.title = `${clip.title} — FitSync`;
  video.src = clip.src;
  video.addEventListener("playing", () => {
    statusMessage.textContent = "Video is playing. Use the controls to pause or replay it.";
  });
  video.addEventListener("error", () => {
    statusMessage.textContent = "This exercise video could not be loaded.";
  });
  video.play().catch(() => {
    statusMessage.textContent = "Press play to start the exercise video.";
  });
}
