const STORAGE_KEYS = {
  THEME: "dashboard_theme",
  NAME: "dashboard_name",
  POMODORO_MIN: "dashboard_pomodoro_minutes",
  TASKS: "dashboard_tasks",
  LINKS: "dashboard_links",
};

const DEFAULT_LINKS = [
  { id: "def-1", name: "Google", url: "https://google.com" },
  { id: "def-2", name: "GitHub", url: "https://github.com" },
  { id: "def-3", name: "YouTube", url: "https://youtube.com" },
];

const RING_CIRCUMFERENCE = 2 * Math.PI * 88;

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// --- 1. Theme (Light / Dark Mode) ---
const themeToggleBtn = document.getElementById("theme-toggle");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggleBtn.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

applyTheme(localStorage.getItem(STORAGE_KEYS.THEME) || "light");

themeToggleBtn.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

// --- 2. Greeting, Clock & Custom Name ---
const clockEl = document.getElementById("clock");
const dateEl = document.getElementById("date");
const greetingEl = document.getElementById("greeting-text");
const editNameBtn = document.getElementById("edit-name-btn");
const nameForm = document.getElementById("name-form");
const nameInput = document.getElementById("name-input");
const cancelNameBtn = document.getElementById("cancel-name-btn");

let userName = localStorage.getItem(STORAGE_KEYS.NAME) || "";

function getGreetingPrefix(hour) {
  if (hour >= 5 && hour < 12) return "Good Morning";
  if (hour >= 12 && hour < 17) return "Good Afternoon";
  if (hour >= 17 && hour < 21) return "Good Evening";
  return "Good Night";
}

function updateClockAndGreeting() {
  const now = new Date();
  clockEl.textContent = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  dateEl.textContent = now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const prefix = getGreetingPrefix(now.getHours());
  greetingEl.textContent = userName ? `${prefix}, ${userName}` : prefix;
}

editNameBtn.addEventListener("click", () => {
  nameInput.value = userName;
  nameForm.classList.remove("hidden");
  nameInput.focus();
});

cancelNameBtn.addEventListener("click", () => {
  nameForm.classList.add("hidden");
});

nameForm.addEventListener("submit", (e) => {
  e.preventDefault();
  userName = nameInput.value.trim();
  localStorage.setItem(STORAGE_KEYS.NAME, userName);
  nameForm.classList.add("hidden");
  updateClockAndGreeting();
});

updateClockAndGreeting();
setInterval(updateClockAndGreeting, 1000);

// --- 3. Focus Timer (Custom Duration + SVG Progress Ring) ---
const timerDisplay = document.getElementById("timer-display");
const timerStatus = document.getElementById("timer-status");
const timerBadge = document.getElementById("timer-badge");
const ringProgress = document.getElementById("ring-progress");
const startBtn = document.getElementById("start-btn");
const stopBtn = document.getElementById("stop-btn");
const resetBtn = document.getElementById("reset-btn");
const durationForm = document.getElementById("duration-form");
const durationInput = document.getElementById("duration-input");
const presetBtns = document.querySelectorAll(".preset-btn");

let pomodoroMinutes = parseInt(localStorage.getItem(STORAGE_KEYS.POMODORO_MIN), 10);
if (isNaN(pomodoroMinutes) || pomodoroMinutes < 1 || pomodoroMinutes > 180) {
  pomodoroMinutes = 25;
}

let totalSeconds = pomodoroMinutes * 60;
let timeLeft = totalSeconds;
let timerInterval = null;

ringProgress.style.strokeDasharray = String(RING_CIRCUMFERENCE);

function syncPresetUI() {
  durationInput.value = pomodoroMinutes;
  timerBadge.textContent = `${pomodoroMinutes} min`;
  presetBtns.forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.minutes) === pomodoroMinutes);
  });
}

function renderTimer() {
  const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const secs = String(timeLeft % 60).padStart(2, "0");
  timerDisplay.textContent = `${mins}:${secs}`;

  const ratio = totalSeconds > 0 ? timeLeft / totalSeconds : 0;
  ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function setPomodoroMinutes(minutes) {
  pomodoroMinutes = minutes;
  localStorage.setItem(STORAGE_KEYS.POMODORO_MIN, String(pomodoroMinutes));
  stopTimer();
  totalSeconds = pomodoroMinutes * 60;
  timeLeft = totalSeconds;
  timerStatus.textContent = "Ready";
  syncPresetUI();
  renderTimer();
}

startBtn.addEventListener("click", () => {
  if (timerInterval) return;
  if (timeLeft <= 0) {
    timeLeft = totalSeconds;
  }
  timerStatus.textContent = "Focusing...";
  timerInterval = setInterval(() => {
    timeLeft -= 1;
    renderTimer();
    if (timeLeft <= 0) {
      stopTimer();
      timerStatus.textContent = "Session complete!";
    }
  }, 1000);
});

stopBtn.addEventListener("click", () => {
  if (!timerInterval) return;
  stopTimer();
  timerStatus.textContent = "Paused";
});

resetBtn.addEventListener("click", () => {
  stopTimer();
  timeLeft = totalSeconds;
  timerStatus.textContent = "Ready";
  renderTimer();
});

presetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    setPomodoroMinutes(Number(btn.dataset.minutes));
  });
});

durationForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const parsed = parseInt(durationInput.value, 10);
  if (isNaN(parsed) || parsed < 1 || parsed > 180) {
    durationInput.value = pomodoroMinutes;
    return;
  }
  setPomodoroMinutes(parsed);
});

syncPresetUI();
renderTimer();

// --- 4. To-Do List (CRUD, Prevent Duplicates, Sort) ---
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskError = document.getElementById("task-error");
const taskList = document.getElementById("task-list");
const taskEmpty = document.getElementById("task-empty");
const taskCounter = document.getElementById("task-counter");
const sortBtns = document.querySelectorAll(".sort-btn");

let tasks = loadJSON(STORAGE_KEYS.TASKS, []);
let currentSort = "default";
let editingTaskId = null;
let errorTimeout = null;

function showTaskError(message) {
  taskError.textContent = message;
  taskError.classList.remove("hidden");
  clearTimeout(errorTimeout);
  errorTimeout = setTimeout(() => {
    taskError.classList.add("hidden");
  }, 3000);
}

function clearTaskError() {
  taskError.classList.add("hidden");
  clearTimeout(errorTimeout);
}

function isDuplicateTask(text, ignoreId = null) {
  const normalized = text.trim().toLowerCase();
  return tasks.some(
    (task) => task.id !== ignoreId && task.text.trim().toLowerCase() === normalized
  );
}

function getSortedTasks() {
  const copy = [...tasks];
  if (currentSort === "pending") {
    copy.sort((a, b) => Number(a.done) - Number(b.done));
  } else if (currentSort === "completed") {
    copy.sort((a, b) => Number(b.done) - Number(a.done));
  } else if (currentSort === "az") {
    copy.sort((a, b) => a.text.localeCompare(b.text, undefined, { sensitivity: "base" }));
  }
  return copy;
}

function saveAndRenderTasks() {
  saveJSON(STORAGE_KEYS.TASKS, tasks);
  renderTasks();
}

function renderTasks() {
  taskList.innerHTML = "";
  const completedCount = tasks.filter((t) => t.done).length;
  taskCounter.textContent = `${completedCount} / ${tasks.length} done`;

  const sorted = getSortedTasks();
  taskEmpty.classList.toggle("hidden", sorted.length > 0);

  sorted.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item${task.done ? " done" : ""}`;

    const left = document.createElement("div");
    left.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveAndRenderTasks();
    });

    const actions = document.createElement("div");
    actions.className = "task-actions";

    if (editingTaskId === task.id) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "task-edit-input";
      editInput.value = task.text;

      const saveEdit = () => {
        const updated = editInput.value.trim();
        if (!updated) {
          showTaskError("Task cannot be empty.");
          return;
        }
        if (isDuplicateTask(updated, task.id)) {
          showTaskError("That task already exists.");
          return;
        }
        clearTaskError();
        task.text = updated;
        editingTaskId = null;
        saveAndRenderTasks();
      };

      editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") saveEdit();
        if (e.key === "Escape") {
          editingTaskId = null;
          renderTasks();
        }
      });

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn btn-accent btn-sm";
      saveBtn.textContent = "Save";
      saveBtn.addEventListener("click", saveEdit);

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "btn btn-ghost btn-sm";
      cancelBtn.textContent = "Cancel";
      cancelBtn.addEventListener("click", () => {
        editingTaskId = null;
        renderTasks();
      });

      left.append(checkbox, editInput);
      actions.append(saveBtn, cancelBtn);
      li.append(left, actions);
      taskList.appendChild(li);
      editInput.focus();
    } else {
      const span = document.createElement("span");
      span.className = "task-text";
      span.textContent = task.text;

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-ghost btn-sm";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => {
        editingTaskId = task.id;
        renderTasks();
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-danger btn-sm";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", () => {
        tasks = tasks.filter((t) => t.id !== task.id);
        saveAndRenderTasks();
      });

      left.append(checkbox, span);
      actions.append(editBtn, deleteBtn);
      li.append(left, actions);
      taskList.appendChild(li);
    }
  });
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    showTaskError("Please enter a task.");
    return;
  }
  if (isDuplicateTask(text)) {
    showTaskError("This task is already in your list.");
    return;
  }
  clearTaskError();
  tasks.push({ id: String(Date.now()), text, done: false });
  taskInput.value = "";
  saveAndRenderTasks();
});

sortBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentSort = btn.dataset.sort;
    sortBtns.forEach((b) => b.classList.toggle("active", b === btn));
    renderTasks();
  });
});

renderTasks();

// --- 5. Quick Links ---
const linkForm = document.getElementById("link-form");
const linkNameInput = document.getElementById("link-name");
const linkUrlInput = document.getElementById("link-url");
const linkError = document.getElementById("link-error");
const linksContainer = document.getElementById("links-container");

let links = loadJSON(STORAGE_KEYS.LINKS, null);
if (links === null) {
  links = [...DEFAULT_LINKS];
  saveJSON(STORAGE_KEYS.LINKS, links);
}

function normalizeUrl(rawUrl) {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    const validHost = parsed.hostname === "localhost" || parsed.hostname.includes(".");
    if ((parsed.protocol === "http:" || parsed.protocol === "https:") && validHost) {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function renderLinks() {
  linksContainer.innerHTML = "";

  if (links.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.style.gridColumn = "1 / -1";
    empty.style.marginTop = "0";
    empty.textContent = "No quick links saved yet.";
    linksContainer.appendChild(empty);
    return;
  }

  links.forEach((link) => {
    const card = document.createElement("div");
    card.className = "link-card";

    const anchor = document.createElement("a");
    anchor.className = "link-anchor";
    anchor.href = link.url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";

    const badge = document.createElement("span");
    badge.className = "link-badge";
    badge.textContent = link.name.charAt(0).toUpperCase();

    const meta = document.createElement("span");
    meta.className = "link-meta";

    const title = document.createElement("span");
    title.className = "link-title";
    title.textContent = link.name;

    const host = document.createElement("span");
    host.className = "link-host";
    host.textContent = getHostname(link.url);

    meta.append(title, host);
    anchor.append(badge, meta);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "link-delete";
    delBtn.setAttribute("aria-label", `Delete ${link.name}`);
    delBtn.textContent = "×";
    delBtn.addEventListener("click", () => {
      links = links.filter((l) => l.id !== link.id);
      saveJSON(STORAGE_KEYS.LINKS, links);
      renderLinks();
    });

    card.append(anchor, delBtn);
    linksContainer.appendChild(card);
  });
}

linkForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = linkNameInput.value.trim();
  const url = normalizeUrl(linkUrlInput.value);

  if (!name || !url) {
    linkError.textContent = "Enter both a valid label and URL (e.g. github.com).";
    linkError.classList.remove("hidden");
    return;
  }

  linkError.classList.add("hidden");
  links.push({ id: String(Date.now()), name, url });
  saveJSON(STORAGE_KEYS.LINKS, links);
  linkNameInput.value = "";
  linkUrlInput.value = "";
  renderLinks();
});

renderLinks();