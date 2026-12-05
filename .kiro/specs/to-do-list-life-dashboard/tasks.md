# Implementation Plan: To-Do List Life Dashboard

## Overview

This plan implements a client-side productivity dashboard with Greeting, Focus Timer, To-Do List, Quick Links, and five interactive challenges (Light/Dark Mode, Custom Name, Custom Pomodoro Duration, Duplicate Task Prevention, and Task Sorting). Built strictly with vanilla JavaScript (`js/app.js`), CSS (`css/style.css`), and HTML (`index.html`) with no external dependencies and all state persisted in `localStorage`.

## Tasks

- [x] 1. Set up project structure and foundation
  - Create `index.html` with semantic HTML structure for all dashboard widgets
  - Create single stylesheet `css/style.css` and single script `js/app.js`
  - _Requirements: 9.1, 9.2, 9.3_

- [x] 2. Implement Storage Manager
  - [x] 2.1 Create Storage Manager with availability check
    - Implement safe JSON Local Storage read/write helpers (`loadJSON`, `saveJSON`) with try-catch fallback
    - Centralize keys in `STORAGE_KEYS`
    - _Requirements: 8.1, 8.2, 8.3_

  - [x] 2.2 Write unit tests for Storage Manager
    - Initial tests verified during development; test runner and `tests/` removed in final cleanup per NFR-1 (no test setup required)
    - _Requirements: 8.3, 9.1_

- [x] 3. Implement Greeting Widget
  - [x] 3.1 Create Greeting Widget with time and date formatting
    - Implement live 24-hour clock, formatted date, and time-based greeting updated every 1000ms
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [x] 3.2 Write unit tests for Greeting Widget
    - Initial boundary checks verified during development; test files removed in final cleanup per NFR-1
    - _Requirements: 1.3, 1.4, 1.5, 1.6_

- [x] 4. Implement Focus Timer Widget
  - [x] 4.1 Create Focus Timer state management and core logic
    - Implement 25-minute default countdown with Start, Stop, and Reset controls
    - Prevent duplicate running intervals and render `MM:SS` plus circular SVG progress ring
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [x] 4.2 Add timer completion notification and UI controls
    - Display completion status message automatically when countdown reaches `00:00`
    - Wire up Start, Stop, and Reset buttons with status updates (`Ready`, `Focusing...`, `Paused`, `Session complete!`)
    - _Requirements: 2.6_

  - [x] 4.3 Write unit tests for Focus Timer
    - Initial timer transitions verified during development; test files removed in final cleanup per NFR-1
    - _Requirements: 2.2, 2.3, 2.4, 2.5_

- [x] 5. Checkpoint - Verify foundation and static widgets
  - Verified Greeting and Focus Timer rendering and controls in browser.

- [x] 6. Implement To-Do List Widget
  - [x] 6.1 Create To-Do List data model and storage integration
    - Store tasks as `{ id, text, done }` under `dashboard_tasks` in `localStorage`
    - Load and render persisted tasks on page initialization
    - _Requirements: 3.4, 8.1, 8.2_

  - [x] 6.2 Implement task add, display, and completion
    - Implement task submission with inline empty-input validation and live completion counter
    - Implement checkbox toggle with `.done` strikethrough styling and immediate storage sync
    - _Requirements: 3.1, 3.2, 3.3, 5.1, 5.2, 5.4_

  - [x] 6.3 Implement task edit and delete
    - Implement inline edit mode (`editingTaskId`) with Save/Cancel controls and Enter/Escape keyboard support
    - Implement task deletion synced to `localStorage`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 5.3, 5.4_

  - [x] 6.4 Write unit tests for To-Do List
    - Verified manually in browser; automated test runner omitted in final build per NFR-1 (no test setup required)
    - _Requirements: 3.2, 3.3, 5.2, 5.3_

- [x] 7. Implement Quick Links Widget
  - [x] 7.1 Create Quick Links data model and storage integration
    - Store links as `{ id, name, url }` under `dashboard_links` with default shortcuts on first visit
    - _Requirements: 6.5, 8.1, 8.2_

  - [x] 7.2 Implement link add, display, and delete
    - Implement `normalizeUrl()` with `https://` auto-prepend and URL validation
    - Render clickable link cards (`target="_blank" rel="noopener noreferrer"`) with hostname preview and delete buttons
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 7.1, 7.2_

  - [x] 7.3 Write unit tests for Quick Links
    - Verified manually in browser; automated test runner omitted in final build per NFR-1 (no test setup required)
    - _Requirements: 6.2, 6.3, 7.2_

- [x] 8. Checkpoint - Verify all widgets function independently
  - Verified all four core widgets operate cleanly and persist state across page reloads.

- [x] 9. Add CSS styling and responsive design
  - [x] 9.1 Style all widget containers and components
    - Build 2-column Bento workspace layout with neutral grey and soft pink visual palette
    - Style SVG timer ring, task cards, inline edit fields, and quick link cards
    - _Requirements: 5.2, 9.2_

  - [x] 9.2 Implement responsive layout
    - Add responsive breakpoint (`max-width: 860px`) stacking workspace and link form cleanly on mobile devices
    - _Requirements: 9.4_

- [x] 10. Add accessibility and polish
  - [x] 10.1 Implement keyboard navigation and ARIA attributes
    - Add semantic landmarks, `aria-label`, `aria-live="polite"`, `role="alert"`, and Enter/Escape inline editing support
    - _Requirements: 9.4_

  - [x] 10.2 Add visual polish and transitions
    - Add hover transitions, smooth theme switching, and auto-dismissing inline validation messages
    - _Requirements: 9.4_

- [x] 11. Integration testing
  - Manually verified end-to-end flows across browser reloads: task CRUD, duplicate check, sorting, quick links, timer presets/custom duration, custom name, and theme persistence
  - _Requirements: 8.1, 8.2, 8.3_

- [x] 12. Final checkpoint and performance verification
  - Confirmed zero-dependency static execution directly from `index.html` with strictly 1 CSS file (`css/style.css`) and 1 JS file (`js/app.js`)
  - _Requirements: 9.1, 9.2, 9.3, 9.4_

- [x] 13. Implement Challenges & Single-File Refactor
  - [x] 13.1 Consolidate JS and clean up project folder
    - Merge all JavaScript modules into a single `js/app.js` and remove `node_modules/`, `tests/`, `package.json`, `package-lock.json`, and `vitest.config.js`
    - _Requirements: 9.1, 9.2, 9.3_

  - [x] 13.2 Implement all 5 interactive challenges
    - Add Light / Dark mode toggle (`dashboard_theme`)
    - Add inline Custom Name editor in Greeting (`dashboard_name`)
    - Add Pomodoro duration presets (15m/25m/45m) and custom minute input (`dashboard_pomodoro_minutes`)
    - Add case-insensitive duplicate task prevention on add and edit
    - Add pill-based task sorting (Default, Pending, Done, A–Z)
    - _Requirements: 10.1, 10.2, 11.1, 11.2, 12.1, 12.2, 13.1, 13.2, 14.1, 14.2_

## Notes

- All data is stored client-side in `localStorage` with zero external frameworks or build tools.
- User input is rendered exclusively via `textContent` to prevent XSS, and all external links enforce `rel="noopener noreferrer"`.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2", "3.1"] },
    { "id": 3, "tasks": ["3.2", "4.1"] },
    { "id": 4, "tasks": ["4.2"] },
    { "id": 5, "tasks": ["4.3"] },
    { "id": 6, "tasks": ["5"] },
    { "id": 7, "tasks": ["6.1", "7.1"] },
    { "id": 8, "tasks": ["6.2", "7.2"] },
    { "id": 9, "tasks": ["6.3"] },
    { "id": 10, "tasks": ["6.4", "7.3"] },
    { "id": 11, "tasks": ["8"] },
    { "id": 12, "tasks": ["9.1", "9.2"] },
    { "id": 13, "tasks": ["10.1", "10.2"] },
    { "id": 14, "tasks": ["11"] },
    { "id": 15, "tasks": ["12"] },
    { "id": 16, "tasks": ["13.1", "13.2"] }
  ]
}
```