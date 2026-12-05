# Technical Design Document

## Overview

The To-Do List Life Dashboard is a zero-dependency, client-side productivity web application built with semantic HTML (`index.html`), a single stylesheet (`css/style.css`), and a single vanilla JavaScript file (`js/app.js`). The application combines five interactive capabilities — Greeting with Custom Name, Customizable Focus Timer with SVG progress ring, To-Do List with duplicate guard and sorting, Quick Links, and Light/Dark Mode — all persisted directly in browser `localStorage` with no backend server or build step.

## Architecture

### High-Level Structure

All logic is consolidated inside `js/app.js` into cleanly separated functional sections sharing lightweight JSON storage helpers:

```text
index.html
├── Topbar (Brand + Light/Dark Theme Toggle)
└── Workspace (2-Column Responsive Layout)
    ├── Sidebar (350px)
    │   ├── Greeting Widget (Clock, Date, Dynamic Greeting, Inline Custom Name)
    │   └── Focus Timer Widget (SVG Progress Ring, Controls, Presets, Custom Minutes)
    └── Main Content (1fr)
        ├── To-Do List Widget (Counter, Sort Pills, Add/Edit/Done/Delete, Duplicate Guard)
        └── Quick Links Widget (Form with URL Normalization, Link Cards Grid)
```

### File Organization

```text
.
├── .kiro/
│   └── specs/
│       └── to-do-list-life-dashboard/
├── css/
│   └── style.css
├── js/
│   └── app.js
├── index.html
└── README.md
```

### Design Principles

- **Strict Minimal Stack:** Pure HTML, CSS, and Vanilla JS (1 CSS file, 1 JS file, no frameworks or npm/test packages).
- **Defensive Storage Handling:** `loadJSON(key, fallback)` wraps `JSON.parse` in `try/catch` to recover safely from malformed or missing storage entries.
- **Safe DOM Updates:** All user-entered strings (custom name, tasks, link labels) are rendered using `textContent` rather than `innerHTML` to prevent XSS.
- **Non-Destructive Sorting:** Task sorting clones the tasks array (`[...tasks]`) before sorting so switching back to `default` always restores the original creation order.

## Components and Interfaces

### 1. Storage Helpers (`loadJSON`, `saveJSON`)

- `STORAGE_KEYS` centralizes all five Local Storage keys.
- `loadJSON(key, fallback)` reads and parses JSON safely, returning `fallback` if missing or invalid.
- `saveJSON(key, value)` serializes and writes state immediately after mutations.

### 2. Theme Controller (Light / Dark Mode)

- Reads `dashboard_theme` on startup (defaults to `"light"`).
- Sets `document.documentElement.setAttribute("data-theme", theme)` and updates the toggle button label.
- CSS variables under `:root` (Light) and `[data-theme="dark"]` (Dark) handle smooth color transitions across all panels.

### 3. Greeting & Custom Name Widget

- Updates live 24-hour clock (`en-GB`), compact date (`en-US`), and time-based greeting every `1000ms` via `setInterval`.
- Greeting thresholds:
  - `05:00–11:59` → `Good Morning`
  - `12:00–16:59` → `Good Afternoon`
  - `17:00–20:59` → `Good Evening`
  - `21:00–04:59` → `Good Night`
- Inline name form toggles visibility via `.hidden`, trims user input, saves to `dashboard_name`, and immediately re-renders the greeting (`"${prefix},${userName}"`).

### 4. Focus Timer Widget

- State variables: `pomodoroMinutes` (1–180, default `25`), `totalSeconds`, `timeLeft`, and `timerInterval`.
- SVG progress ring (`r="88"`, circumference `2 * Math.PI * 88`) updates `strokeDashoffset` on every tick using `RING_CIRCUMFERENCE * (1 - timeLeft / totalSeconds)`.
- `stopTimer()` clears any active `setInterval` before pausing, resetting, or changing duration so duplicate timers cannot run simultaneously.
- Supports quick preset buttons (`15m`, `25m`, `45m`) and a custom minute form, syncing the active badge and saving to `dashboard_pomodoro_minutes`.

### 5. To-Do List Widget

- State variables: `tasks`, `currentSort` (`default`, `pending`, `completed`, `az`), and `editingTaskId`.
- **Duplicate Prevention:** `isDuplicateTask(text, ignoreId)` performs trimmed, case-insensitive comparison across all tasks (ignoring the task being edited) and shows a temporary inline error banner via `showTaskError()` instead of browser `alert()`.
- **Inline Editing:** Clicking Edit sets `editingTaskId` and renders an inline `<input>` with Enter-to-save and Escape-to-cancel keyboard shortcuts.
- **Sorting & Counter:** Pill buttons update `currentSort` and re-render sorted copies; `#task-counter` displays `${completedCount} /${tasks.length} done`.

### 6. Quick Links Widget

- Initializes with 3 default links (Google, GitHub, YouTube) only when `dashboard_links` is `null` in Local Storage.
- `normalizeUrl(rawUrl)` auto-prepends `https://` if missing, validates with the native `URL` constructor, checks hostname validity, and restricts protocols to `http:` and `https:`.
- `getHostname(url)` extracts a clean domain label for display inside each link card.
- Renders accessible `<a>` cards with `target="_blank" rel="noopener noreferrer"` and per-card delete controls.

## Data Models & Local Storage Schema

| Storage Key | Type | Default | Structure / Notes |
| :--- | :--- | :--- | :--- |
| `dashboard_theme` | `string` | `"light"` | `"light"` or `"dark"` |
| `dashboard_name` | `string` | `""` | Trimmed display name (max 30 chars) |
| `dashboard_pomodoro_minutes` | `string` | `"25"` | Integer minutes (`1` to `180`) |
| `dashboard_tasks` | `JSON Array` | `[]` | `[{ "id": "1704067200000", "text": "Finish project", "done": false }]` |
| `dashboard_links` | `JSON Array` | 3 default links | `[{ "id": "def-1", "name": "Google", "url": "https://google.com" }]` |

## UI/UX Design Approach

- **Layout:** Two-column Bento workspace (`350px` sidebar + `1fr` main content, max-width `1120px`) collapsing into a single column at `@media (max-width: 860px)`.
- **Color Palette:** Muted neutral grey surfaces (`#d9dde2` / `#f5f6f8` in Light mode; `#17191e` / `#21242b` in Dark mode) paired with soft pink accents (`#d95d8a` in Light mode; `#f08ab0` in Dark mode) and clear semantic danger states.
- **Typography:** System UI sans-serif for interface clarity and monospace numerals (`ui-monospace`) for the live clock and Focus Timer to prevent horizontal jitter.
- **Accessibility:** Semantic HTML landmarks (`<header>`, `<main>`, `<aside>`, `<section>`), `aria-label` on icon/toggle buttons, `aria-live="polite"` on timer status, `role="alert"` on inline validation messages, and full keyboard support for forms and inline editing.

## Error Handling & Validation

- **Storage Failures:** Corrupted JSON is caught in `loadJSON()` and replaced cleanly with default state.
- **Empty & Duplicate Tasks:** Blocked with inline `#task-error` feedback that auto-hides after 3 seconds.
- **Invalid URLs / Missing Labels:** Blocked with inline `#link-error` feedback before writing to state.
- **Out-of-Range Timer Duration:** Non-numeric values or numbers outside `1–180` revert cleanly to the current valid `pomodoroMinutes`.

## Verification Strategy

Per NFR-1 (*no complex setup required* and *no test setup required*), automated test runner dependencies (`node_modules`, `vitest`, `tests/`) were removed from the final deliverable in favor of direct manual verification in modern browsers:

- **Persistence Check:** Add/edit/complete/delete tasks, add/delete links, set custom name, change Pomodoro duration, toggle Dark Mode, and reload browser to verify full state restoration.
- **Validation Check:** Test empty inputs, duplicate task entries (different letter casing), and URLs with/without `https://`.
- **Responsive & Cross-Browser Check:** Verify desktop and mobile layouts (`<860px`) in Chrome, Firefox, Edge, and Safari, and verify live deployment on GitHub Pages.

## Security & Deployment

- **XSS Mitigation:** User input is strictly inserted via `textContent`; external URLs are restricted to `http:`/`https:` schemes and opened with `rel="noopener noreferrer"`.
- **Deployment:** Static repository deployed directly via GitHub Pages from the `main` branch root directory with zero build steps.