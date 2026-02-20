// ================================
// Advanced Stopwatch Logic
// ================================

// Time state (in milliseconds)
let startTime = 0; // Timestamp when started (including resume)
let elapsedTime = 0; // Total elapsed time while running
let intervalId = null; // ID from setInterval
let isRunning = false;

// Lap tracking
const laps = [];

// DOM elements
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const millisecondsEl = document.getElementById("milliseconds");

const startBtn = document.getElementById("start-btn");
const pauseBtn = document.getElementById("pause-btn");
const resetBtn = document.getElementById("reset-btn");
const lapBtn = document.getElementById("lap-btn");

const lapsListEl = document.getElementById("laps-list");
const lapsCountEl = document.getElementById("laps-count");

const cardEl = document.querySelector(".stopwatch-card");
const statusIndicatorEl = document.querySelector(".status-indicator");
const statusTextEl = document.querySelector(".status-text");

// ================================
// Utility: Format time
// ================================
/**
 * Convert elapsed milliseconds into { minutes, seconds, centiseconds }.
 * We display MS as centiseconds (hundredths of a second).
 */
function getTimeParts(ms) {
  const totalCentiseconds = Math.floor(ms / 10);
  const centiseconds = totalCentiseconds % 100;
  const totalSeconds = Math.floor(totalCentiseconds / 100);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);

  return { minutes, seconds, centiseconds };
}

/**
 * Pad a number with leading zero if needed (2 digits).
 */
function pad2(num) {
  return num.toString().padStart(2, "0");
}

/**
 * Format milliseconds into "MM : SS : CS".
 */
function formatTime(ms) {
  const { minutes, seconds, centiseconds } = getTimeParts(ms);
  return `${pad2(minutes)} : ${pad2(seconds)} : ${pad2(centiseconds)}`;
}

// ================================
// UI Updates
// ================================
/**
 * Render the current elapsed time to the main display.
 */
function updateDisplay(ms) {
  const { minutes, seconds, centiseconds } = getTimeParts(ms);
  minutesEl.textContent = pad2(minutes);
  secondsEl.textContent = pad2(seconds);
  millisecondsEl.textContent = pad2(centiseconds);
}

/**
 * Update button enabled/disabled states.
 */
function updateButtonStates() {
  if (isRunning) {
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    resetBtn.disabled = false;
    lapBtn.disabled = false;
  } else {
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    lapBtn.disabled = true;

    // Reset button is only active if some time has elapsed
    resetBtn.disabled = elapsedTime === 0;
  }
}

/**
 * Update visual running state (neon glow, status text, dot animation).
 */
function updateRunningVisualState() {
  if (isRunning) {
    cardEl.classList.add("running");
    statusIndicatorEl.classList.add("running");
    statusTextEl.textContent = "Running";
  } else {
    cardEl.classList.remove("running");
    statusIndicatorEl.classList.remove("running");
    statusTextEl.textContent = "Paused";
  }
}

/**
 * Render the list of laps.
 */
function renderLaps() {
  lapsListEl.innerHTML = "";

  laps.forEach((lap, index) => {
    const item = document.createElement("div");
    item.className = "lap-item";

    const label = document.createElement("div");
    label.className = "lap-label";
    label.textContent = `Lap ${index + 1}`;

    const time = document.createElement("div");
    time.className = "lap-time";
    time.textContent = lap.timeString;

    const rightSide = document.createElement("div");
    rightSide.style.textAlign = "right";

    rightSide.appendChild(time);

    // Add delta vs previous lap if exists
    if (lap.deltaString) {
      const delta = document.createElement("div");
      delta.className = "lap-delta";
      delta.textContent = `+ ${lap.deltaString}`;
      rightSide.appendChild(delta);
    }

    item.appendChild(label);
    item.appendChild(rightSide);

    lapsListEl.appendChild(item);
  });

  lapsCountEl.textContent = laps.length.toString();

  // Scroll to bottom so the latest lap is visible
  if (lapsListEl.scrollHeight > lapsListEl.clientHeight) {
    lapsListEl.scrollTop = lapsListEl.scrollHeight;
  }
}

// ================================
// Core Stopwatch Functions
// ================================
/**
 * Start or resume the stopwatch.
 */
function startStopwatch() {
  if (isRunning) return; // Prevent multiple intervals

  // Calculate the new start time so we keep previously elapsed time
  startTime = performance.now() - elapsedTime;
  isRunning = true;

  // Update visuals and button states
  updateRunningVisualState();
  updateButtonStates();

  // High-frequency interval to keep display responsive, but still efficient
  intervalId = setInterval(() => {
    const now = performance.now();
    elapsedTime = now - startTime;
    updateDisplay(elapsedTime);
  }, 10);
}

/**
 * Pause the stopwatch.
 */
function pauseStopwatch() {
  if (!isRunning) return;

  isRunning = false;
  clearInterval(intervalId);
  intervalId = null;

  updateRunningVisualState();
  updateButtonStates();
}

/**
 * Reset the stopwatch and clear laps.
 */
function resetStopwatch() {
  // Stop if running
  if (isRunning) {
    clearInterval(intervalId);
    intervalId = null;
    isRunning = false;
  }

  // Reset timing
  startTime = 0;
  elapsedTime = 0;
  updateDisplay(0);

  // Clear laps
  laps.length = 0;
  renderLaps();

  updateRunningVisualState();
  updateButtonStates();
}

/**
 * Capture a lap.
 */
function recordLap() {
  if (!isRunning) return;

  const currentTime = elapsedTime;
  const timeString = formatTime(currentTime);

  // Delta vs previous lap
  let deltaString = null;
  if (laps.length > 0) {
    const prevLapTime = laps[laps.length - 1].rawMs;
    const deltaMs = currentTime - prevLapTime;
    deltaString = formatTime(deltaMs);
  }

  laps.push({
    rawMs: currentTime,
    timeString,
    deltaString
  });

  renderLaps();
}

// ================================
// Event Listeners
// ================================
startBtn.addEventListener("click", startStopwatch);
pauseBtn.addEventListener("click", pauseStopwatch);
resetBtn.addEventListener("click", resetStopwatch);
lapBtn.addEventListener("click", recordLap);

// Keyboard shortcuts (optional small UX boost)
// Space = start/pause, R = reset, L = lap
document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (key === " ") {
    event.preventDefault();
    if (isRunning) {
      pauseStopwatch();
    } else {
      startStopwatch();
    }
  } else if (key === "r") {
    resetStopwatch();
  } else if (key === "l") {
    recordLap();
  }
});

// Initialize display and states on load
updateDisplay(0);
updateButtonStates();
updateRunningVisualState();
renderLaps();