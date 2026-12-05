# To-Do List Life Dashboard

A lightweight, client-side productivity dashboard built with pure HTML, CSS, and Vanilla JavaScript. All preferences, tasks, and quick links are stored directly in the browser's `localStorage` with zero external dependencies or build steps.

> **Live Demo:** `[https://qiii0125.github.io/CodingCamp-30November26-FadhliShidqiWiratama/]`

## Features

### Core Features (MVP)
- **Live Greeting & Clock:** Displays a real-time 24-hour clock, current date, and dynamic time-of-day greeting (`Good Morning`, `Good Afternoon`, `Good Evening`, `Good Night`).
- **Focus Timer:** Default 25-minute Pomodoro countdown timer with Start, Stop, Reset controls and an animated SVG progress ring.
- **To-Do List:** Add tasks, inline edit tasks (with `Enter` to save and `Escape` to cancel), toggle completion status, delete tasks, and track progress with a live completion counter.
- **Quick Links:** Save favorite website shortcuts with automatic `https://` URL normalization, open links securely in a new tab, and delete links anytime.
- **Local Storage Persistence:** Automatically saves all data client-side across browser reloads.

### Completed Challenges (5 / 5)
- **Light / Dark Mode:** Instant theme switcher in the topbar saved to `localStorage`.
- **Custom Name in Greeting:** Inline name editor to personalize the greeting message.
- **Custom Pomodoro Duration:** Quick duration presets (`15m`, `25m`, `45m`) plus custom minute input (`1–180` minutes).
- **Prevent Duplicate Tasks:** Case-insensitive duplicate check when adding or editing tasks with inline warning feedback.
- **Sort Tasks:** Sort task list by Default order, Pending first, Done first, or Alphabetical (`A–Z`).

## Tech Stack

- **HTML5** — Semantic structure
- **CSS3** — Responsive 2-column Bento layout & CSS custom properties for Light/Dark themes
- **Vanilla JavaScript** — State management, DOM rendering, and Web Storage API (`localStorage`)

## Project Structure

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
