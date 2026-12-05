# Requirements Document

## Introduction

The To-Do List Life Dashboard is a client-side web application that serves as a personal productivity homepage. It presents users with a real-time clock and customizable greeting, a customizable Pomodoro focus timer, a persistent to-do list with duplicate prevention and sorting, quick-access website links, and a Light/Dark theme toggle — all stored in the browser's Local Storage with no backend or test runner setup required. The application is delivered as a single HTML page with one CSS file and one JavaScript file.

## Glossary

- **Dashboard**: The single HTML page (`index.html`) that hosts all widgets.
- **Greeting_Widget**: The section displaying the live time, date, time-of-day greeting, and optional custom user name.
- **Focus_Timer**: The countdown timer widget with circular SVG progress ring, presets, and custom duration support.
- **Todo_List**: The widget that manages task creation, editing, completion, deletion, duplicate prevention, and sorting.
- **Task**: A single to-do item with an `id`, `text`, and `done` boolean state.
- **Quick_Links**: The widget holding user-defined shortcut cards to external websites.
- **Link**: A single quick-link entry with an `id`, `name`, and normalized `url`.
- **Theme_Controller**: The component managing Light and Dark color themes via the `data-theme` attribute.
- **Local_Storage**: The browser's `localStorage` API used for all client-side persistence.

## Requirements

### Requirement 1: Real-Time Greeting

**User Story:** As a user, I want to see the current time, date, and a contextual greeting, so that I am immediately oriented when I open the dashboard.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL display the current time in 24-hour HH:MM:SS format, updated every second.
2. THE Greeting_Widget SHALL display the current date in a human-readable format.
3. WHEN the local hour is between 05:00 and 11:59, THE Greeting_Widget SHALL display "Good Morning".
4. WHEN the local hour is between 12:00 and 16:59, THE Greeting_Widget SHALL display "Good Afternoon".
5. WHEN the local hour is between 17:00 and 20:59, THE Greeting_Widget SHALL display "Good Evening".
6. WHEN the local hour is between 21:00 and 04:59, THE Greeting_Widget SHALL display "Good Night".

---

### Requirement 2: Focus Timer

**User Story:** As a user, I want a countdown timer with start, stop, and reset controls, so that I can structure focused work sessions.

#### Acceptance Criteria

1. THE Focus_Timer SHALL initialize with a default duration of 25 minutes (25:00) unless a custom duration is saved in Local_Storage.
2. WHEN the user activates the Start control, THE Focus_Timer SHALL begin counting down in one-second intervals without creating duplicate intervals.
3. WHILE the Focus_Timer is counting down, THE Focus_Timer SHALL update both the MM:SS display and circular SVG progress ring each second.
4. WHEN the user activates the Stop control, THE Focus_Timer SHALL pause the countdown and retain the remaining time.
5. WHEN the user activates the Reset control, THE Focus_Timer SHALL stop any active countdown and restore the display to the configured duration.
6. WHEN the countdown reaches 00:00, THE Focus_Timer SHALL stop automatically and display a completion status message.

---

### Requirement 3: To-Do List — Add and Display Tasks

**User Story:** As a user, I want to add tasks to a list, so that I can track what I need to do during the day.

#### Acceptance Criteria

1. THE Todo_List SHALL provide a text input field and an Add Task button for entering new tasks.
2. WHEN the user submits a valid non-empty task, THE Todo_List SHALL append the new Task, clear the input field, and update the completion counter.
3. IF the user attempts to submit an empty or whitespace-only input, THEN THE Todo_List SHALL reject the submission and display an inline error message.
4. WHEN the Dashboard loads, THE Todo_List SHALL retrieve and render all Tasks previously saved in Local_Storage.

---

### Requirement 4: To-Do List — Edit Tasks

**User Story:** As a user, I want to edit an existing task's text, so that I can correct or update what I need to do.

#### Acceptance Criteria

1. THE Todo_List SHALL provide an Edit control on each Task entry.
2. WHEN the user activates the Edit control on a Task, THE Todo_List SHALL replace the Task's text display with an editable input pre-populated with the current task text, along with Save and Cancel controls.
3. WHEN the user confirms the edit (via Save or Enter) with valid non-empty, non-duplicate text, THE Todo_List SHALL update the Task's text, persist to Local_Storage, and return to display mode.
4. WHEN the user presses Escape or clicks Cancel, THE Todo_List SHALL discard changes and return to display mode.

---

### Requirement 5: To-Do List — Complete and Delete Tasks

**User Story:** As a user, I want to mark tasks as done and delete tasks I no longer need, so that I can track progress and keep the list tidy.

#### Acceptance Criteria

1. THE Todo_List SHALL provide a checkbox on each Task entry for toggling completion state.
2. WHEN the user toggles a Task checkbox, THE Todo_List SHALL apply a distinct completed style (strikethrough and reduced opacity) and update the completion counter.
3. THE Todo_List SHALL provide a Delete control on each Task entry that removes the Task from the list.
4. WHEN a Task's completion state changes or a Task is deleted, THE Dashboard SHALL persist the updated Task list to Local_Storage.

---

### Requirement 6: Quick Links — Add and Display Links

**User Story:** As a user, I want to save favorite website shortcuts on the dashboard, so that I can open them with a single click.

#### Acceptance Criteria

1. THE Quick_Links widget SHALL provide input fields for a link label and URL, plus an Add Link button.
2. WHEN the user submits a non-empty label and valid URL (auto-prepending `https://` when omitted), THE Quick_Links widget SHALL add the Link and display it as a clickable card.
3. IF the user submits an empty label or invalid URL, THEN THE Quick_Links widget SHALL reject the submission and show an inline error message.
4. WHEN the user clicks a Link card, THE Quick_Links widget SHALL open the associated URL in a new browser tab with `rel="noopener noreferrer"`.
5. WHEN the Dashboard loads for the first time with no saved links, THE Quick_Links widget SHALL initialize with default shortcut links and persist them to Local_Storage.

---

### Requirement 7: Quick Links — Delete Links

**User Story:** As a user, I want to remove quick links I no longer use, so that the widget stays relevant.

#### Acceptance Criteria

1. THE Quick_Links widget SHALL provide a Delete control on each Link card.
2. WHEN the user activates the Delete control on a Link, THE Quick_Links widget SHALL remove that Link from the display and persist the updated list to Local_Storage.

---

### Requirement 8: Data Persistence

**User Story:** As a user, I want my preferences, tasks, and links saved automatically, so that my data persists across reloads.

#### Acceptance Criteria

1. THE Dashboard SHALL save theme, custom name, Pomodoro duration, tasks, and quick links to Local_Storage whenever modified.
2. WHEN the Dashboard loads, THE Dashboard SHALL read all stored state from Local_Storage before rendering.
3. IF Local_Storage returns invalid JSON, THEN THE storage helper SHALL fall back gracefully to default values without breaking normal operation.

---

### Requirement 9: File Structure and Technical Constraints

**User Story:** As a developer, I want the project to follow strict file structure and zero-dependency constraints, so that it remains lightweight and ready for GitHub Pages.

#### Acceptance Criteria

1. THE Dashboard SHALL be implemented using only HTML, CSS, and vanilla JavaScript with no external frameworks, bundlers, backend servers, or test runner dependencies.
2. THE Dashboard SHALL contain strictly one CSS file located at `css/style.css`.
3. THE Dashboard SHALL contain strictly one JavaScript file located at `js/app.js`.
4. THE Dashboard SHALL function directly in modern versions of Chrome, Firefox, Edge, and Safari as a static site.

---

### Requirement 10: Challenge — Light / Dark Mode

**User Story:** As a user, I want to switch between Light and Dark mode, so that the dashboard stays comfortable in any lighting condition.

#### Acceptance Criteria

1. THE Theme_Controller SHALL provide a toggle button in the topbar to switch between Light and Dark mode.
2. WHEN the theme is toggled, THE Dashboard SHALL immediately update CSS custom properties via `[data-theme="dark"]` and persist the preference in Local_Storage.

---

### Requirement 11: Challenge — Custom Name in Greeting

**User Story:** As a user, I want to personalize the greeting with my own name, so that the dashboard feels tailored to me.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL provide an Edit name control that opens an inline form.
2. WHEN the user saves a custom name, THE Greeting_Widget SHALL display `"[Greeting], [Name]"` and save the name in Local_Storage.

---

### Requirement 12: Challenge — Custom Pomodoro Duration

**User Story:** As a user, I want to adjust the Focus Timer duration, so that I can adapt sessions to different tasks.

#### Acceptance Criteria

1. THE Focus_Timer SHALL provide quick duration preset buttons (15m, 25m, 45m) and a custom minute input (1–180 minutes).
2. WHEN the user selects a preset or submits a custom duration, THE Focus_Timer SHALL stop any running timer, update the countdown and badge, and persist the duration in Local_Storage.

---

### Requirement 13: Challenge — Prevent Duplicate Tasks

**User Story:** As a user, I want duplicate tasks to be blocked automatically, so that my to-do list stays clean.

#### Acceptance Criteria

1. WHEN adding a new task or saving an edited task, THE Todo_List SHALL check existing tasks using trimmed, case-insensitive comparison.
2. IF a matching task already exists, THEN THE Todo_List SHALL reject the change and display an inline warning message.

---

### Requirement 14: Challenge — Sort Tasks

**User Story:** As a user, I want to sort my tasks by status or alphabetically, so that I can prioritize what to work on next.

#### Acceptance Criteria

1. THE Todo_List SHALL provide sort controls for Default order, Pending first, Done first, and Alphabetical (A–Z).
2. WHEN the user changes the sort mode, THE Todo_List SHALL re-render the list in the selected order without mutating the underlying saved insertion order.