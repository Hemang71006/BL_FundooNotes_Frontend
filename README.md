# Fundoo Notes Frontend

A React single-page application for the Fundoo Notes REST API. It provides a Google Keep-style workspace for authentication, notes, labels, reminders, search, archive, trash, restore, and permanent deletion.

The application source is maintained on the `develop` branch. This `main` branch contains project documentation only.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Local Development Setup](#local-development-setup)
- [Environment Configuration](#environment-configuration)
- [Available Commands](#available-commands)
- [Application Flow](#application-flow)
- [API Integration](#api-integration)
- [Validation and Error Handling](#validation-and-error-handling)
- [Testing](#testing)
- [Production Build and Deployment](#production-build-and-deployment)
- [Troubleshooting](#troubleshooting)

---

## Overview

The client is a browser-only React application. It communicates with the Fundoo Notes backend over HTTP and does not connect directly to a database, cache, message broker, or mail server.

Key capabilities:

- Registration, login, logout, forgot-password, and reset-password screens.
- JWT session persistence with local expiry checks and automatic bearer headers.
- Dashboard views for Notes, Pinned, Reminders, Archive, Trash, and labels.
- Note create, read, update, delete, pin, unpin, archive, unarchive, trash, restore, and permanent delete actions.
- Label create, rename, delete, sidebar filtering, and note-label assignment controls.
- Reminder create, edit, cancel, complete, delete, and status-grouped views.
- Debounced keyword search with status and label filtering.
- Centralized API error normalization, inline field validation, retry controls, and duplicate-submit protection.

---

## Architecture

```text
Browser
  |
  | renders
  v
React SPA (Vite)
  |
  |-- src/main.jsx       mounts StrictMode + AuthProvider
  |-- src/App.jsx        switches auth views and protected dashboard
  |-- src/pages          screen-level state and data orchestration
  |-- src/components     reusable UI and interaction components
  |-- src/context        authentication state and 401 handling
  |-- src/services       Axios client and endpoint-specific API calls
  |-- src/utils          token, error, validation, and time helpers
  |
  | HTTPS / HTTP + Bearer JWT
  v
Fundoo Notes REST API
```

### Request pipeline

1. `src/config/apiConfig.js` resolves `VITE_API_BASE_URL`.
2. `src/services/apiClient.js` creates the shared Axios instance with a 10-second timeout and JSON content type.
3. The request interceptor attaches `Authorization: Bearer <token>` to protected endpoints.
4. Endpoint modules in `src/services/` issue typed API calls.
5. `src/utils/apiError.js` converts backend and network errors into user-facing messages.
6. On HTTP `401`, the registered handler in `AuthProvider` clears the session and shows the login view.

### State and navigation

Navigation is component-state driven. `App.jsx` controls authentication screens, while `DashboardPage.jsx` and `Sidebar.jsx` control dashboard views. There is no URL router dependency; views are not addressable by deep links.

### Session model

- Storage key: `fundoo-auth-session`.
- Stored data: bearer token and user email. Passwords are never stored.
- Validation: token must have three JWT parts, `tokenType` must be `Bearer`, and the payload `exp` must be in the future.
- Invalid or expired sessions are removed automatically.
- Logout is best-effort remotely and always clears local state.

---

## Technology Stack

The project is JavaScript/JSX only, packaged as an ES module (`"type": "module"`).

| Area | Package |
|---|---|
| UI | `react`, `react-dom` |
| HTTP | `axios` |
| Build tooling | `vite`, `@vitejs/plugin-react` |
| Testing | `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` |
| Linting | `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals` |

Use an active Node.js LTS release supported by Vite 8 and npm.

---

## Project Structure

```text
fundoo-notes-frontend/
├── .env.example
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── vitest.config.js
├── public/
│   ├── favicon.svg
│   └── icons.svg
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.css
    ├── index.css
    ├── assets/
    ├── components/
    │   ├── auth/
    │   ├── LabelManager.jsx
    │   ├── Navbar.jsx
    │   ├── NoteCard.jsx
    │   ├── NoteEditor.jsx
    │   ├── NoteList.jsx
    │   ├── NoteModal.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── ReminderForm.jsx
    │   ├── ReminderItem.jsx
    │   ├── SearchBar.jsx
    │   └── Sidebar.jsx
    ├── config/
    │   └── apiConfig.js
    ├── context/
    │   ├── AuthProvider.jsx
    │   └── authContext.js
    ├── hooks/
    │   ├── useAuth.js
    │   └── useSubmitGuard.js
    ├── pages/
    │   ├── DashboardPage.jsx
    │   ├── ForgotPasswordPage.jsx
    │   ├── LoginPage.jsx
    │   ├── RegisterPage.jsx
    │   ├── RemindersPage.jsx
    │   └── ResetPasswordPage.jsx
    ├── services/
    │   ├── apiClient.js
    │   ├── authService.js
    │   ├── labelService.js
    │   ├── noteService.js
    │   └── reminderService.js
    ├── test/
    │   └── setup.js
    └── utils/
        ├── apiError.js
        ├── reminderTime.js
        ├── token.js
        └── validators.js
```

Tests are colocated with the modules they cover, for example `src/pages/DashboardPage.test.jsx` and `src/components/NoteModal.test.jsx`.

---

## Prerequisites

- Windows with PowerShell, or an equivalent shell on another platform.
- Node.js and npm on an active LTS release supported by Vite 8.
- Git with access to this repository.
- A running Fundoo Notes backend reachable from the browser.
- A backend account for API-dependent flows.

Use `npm.cmd` instead of `npm` on Windows PowerShell if script execution policy blocks `npm.ps1`.

---

## Local Development Setup

From the repository root:

```powershell
cd D:\Bridgelabz_Java\BL_FundooNotes_Frontend
git switch develop
git pull origin develop
npm.cmd install
```

Create the local environment file:

```powershell
Copy-Item .env.example .env
notepad .env
```

Start the development server:

```powershell
npm.cmd run dev
```

Open the URL printed by Vite, normally:

```text
http://localhost:5173
```

Stop the server with `Ctrl+C`.

---

## Environment Configuration

The frontend reads one environment variable:

| Variable | Required | Default in source | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | No | `http://localhost:8080/api` | Base URL for all API requests |

```dotenv
VITE_API_BASE_URL=http://localhost:8080/api
```

Notes:

- Vite exposes only `VITE_`-prefixed variables to client code.
- `.env` is local configuration; `.env.example` is the committed template.
- Restart `npm.cmd run dev` after changing `.env`.
- Do not commit real credentials or private configuration.

For a deployed frontend, set `VITE_API_BASE_URL` to the public backend API URL before building. The backend must allow the deployed frontend origin in its CORS configuration.

---

## Available Commands

| Command | Purpose |
|---|---|
| `npm.cmd install` | Install dependencies from `package-lock.json` |
| `npm.cmd run dev` | Start the Vite development server |
| `npm.cmd test` | Run the full Vitest suite once |
| `npm.cmd run lint` | Run ESLint across the project |
| `npm.cmd run build` | Produce the optimized bundle in `dist/` |
| `npm.cmd run preview` | Preview the production bundle locally |

---

## Application Flow

### Authentication screens

`App.jsx` renders one of the authentication views or the protected dashboard:

- login
- register
- forgot-password
- reset-password
- dashboard

Successful login stores the session and switches to the dashboard. `ProtectedRoute` hides authenticated content when no valid session exists and asks the app to show the login view.

### Dashboard views

The sidebar selects one of:

- Notes
- Pinned
- Reminders
- Archive
- Trash
- a specific label

Notes, Pinned, Archive, Trash, and label views fetch through the search API with the appropriate `status` and optional `labelId`. The Reminders view fetches all and upcoming reminders in parallel and groups them by backend status.

### Notes and labels

- `NoteEditor` requires a title of at most 255 characters and allows a description of up to 5000 characters.
- Opening a note loads `NoteModal`, which supports editing, label actions, and reminders.
- Trashed notes remain viewable; edit, label, and reminder controls are hidden for them.
- Card actions adapt to the current view: pin/unpin, archive/unarchive, trash, restore, and permanent delete.
- `LabelManager` supports create, rename, and delete with a 50-character name limit and optional 7-character color.
- Selecting a label in the sidebar filters active notes by that label.

### Reminders

- Reminder date and time are interpreted in `Asia/Kolkata` and must be in the future.
- Values are submitted as `YYYY-MM-DDTHH:mm:00` without a timezone suffix.
- `ReminderItem` offers Edit, Cancel, and Complete for `PENDING` and `FAILED` reminders; Delete and Open note are always available.
- The Reminders page groups items into Upcoming, Overdue, Completed, Sent, and Cancelled or failed.
- A successful create response means the backend accepted the request for processing; it does not imply immediate email delivery.

### Search and filtering

- The navbar search input feeds a 300 ms debounced search in `DashboardPage`.
- Filter chips summarize the active view, keyword, and selected label.
- **Clear filters** removes keyword and label constraints.
- Stale responses are ignored when filters change quickly.

---

## API Integration

All paths below are relative to `VITE_API_BASE_URL`.

### Authentication

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/users/register` | Register an account |
| `POST` | `/auth/login` | Log in and receive a bearer token |
| `POST` | `/auth/forgot-password` | Request a password reset OTP |
| `POST` | `/auth/reset-password` | Reset a password with an OTP |
| `POST` | `/auth/logout` | Best-effort remote logout |

The first four paths are public and do not receive an automatic bearer token. Logout is protected and sends the token explicitly.

### Notes

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/notes` | List active notes |
| `POST` | `/notes` | Create a note |
| `GET` | `/notes/{id}` | Read one note |
| `PUT` | `/notes/{id}` | Update a note |
| `PATCH` | `/notes/{id}/pin` | Pin a note |
| `PATCH` | `/notes/{id}/unpin` | Unpin a note |
| `PATCH` | `/notes/{id}/archive` | Archive a note |
| `PATCH` | `/notes/{id}/unarchive` | Unarchive a note |
| `PATCH` | `/notes/{id}/trash` | Move a note to trash |
| `PATCH` | `/notes/{id}/restore` | Restore a note |
| `DELETE` | `/notes/{id}` | Permanently delete a note |
| `GET` | `/notes/search` | Keyword, status, and label filtering |

### Labels

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/labels` | List labels |
| `POST` | `/labels` | Create a label |
| `PUT` | `/labels/{id}` | Update a label |
| `DELETE` | `/labels/{id}` | Delete a label |
| `POST` | `/notes/{noteId}/labels/{labelId}` | Assign a label to a note |
| `DELETE` | `/notes/{noteId}/labels/{labelId}` | Remove a label from a note |

### Reminders

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/notes/{noteId}/reminders` | Create a reminder |
| `GET` | `/notes/reminders` | List all reminders |
| `GET` | `/notes/reminders/upcoming` | List upcoming reminders |
| `GET` | `/notes/{noteId}/reminders` | List reminders for one note |
| `PUT` | `/notes/reminders/{id}` | Update a reminder time |
| `PATCH` | `/notes/reminders/{id}/cancel` | Cancel a reminder |
| `PATCH` | `/notes/reminders/{id}/complete` | Complete a reminder |
| `DELETE` | `/notes/reminders/{id}` | Delete a reminder |

---

## Validation and Error Handling

`src/utils/apiError.js` normalizes backend and network failures:

- `401`/`403`: backend message or session-expiry fallback.
- Timeout: `The request took too long. Please try again.`
- Network failure: `Unable to reach the backend. Check that the server is running.`
- Server errors: friendly server-error message.
- Validation maps are read from `validationErrors`, `fieldErrors`, or `errors`.

Form validation covers:

- email format and length,
- 8–100 character passwords,
- 6-digit OTP,
- note title and description limits,
- label name and color limits,
- future Asia/Kolkata reminder times.

The UI uses `role="alert"` for errors and `role="status"` for loading and success messages. Retry controls are available for notes, labels, reminders, and note details. `useSubmitGuard` blocks duplicate submissions and ignores superseded responses.

---

## Testing

The project uses Vitest with `jsdom`, React Testing Library, and jest-dom matchers. Shared setup lives in `src/test/setup.js`.

```powershell
npm.cmd test
```

Coverage includes validators, API error mapping, submit guard, authentication context, authentication pages, dashboard state and actions, note modal behavior, and reminders under React StrictMode.

The global setup cleans up rendered components, clears mocks and `localStorage` after each test, and stubs `window.confirm`.

Run lint and tests before merging application changes:

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

---

## Production Build and Deployment

Build the static bundle:

```powershell
npm.cmd run build
```

The output is written to `dist/`. Preview it locally:

```powershell
npm.cmd run preview
```

### Deployment notes

- Set `VITE_API_BASE_URL` to the production API URL before running the build. Vite embeds this value into the bundle; changing it after build requires a rebuild.
- Serve `dist/` from any static web host or CDN.
- Serve `index.html` for the application root.
- Ensure the backend allows the deployed origin through `CORS_ALLOWED_ORIGINS`.
- Use HTTPS in production for both the frontend and API.
- Do not place secrets in `VITE_` variables; they are visible to the browser.
- Rebuild and redeploy when environment values change.

---

## Troubleshooting

### The app shows "Unable to reach the backend"

Confirm that the backend is running, `VITE_API_BASE_URL` is correct, and CORS allows the frontend origin. Restart the dev server after editing `.env`.

### Every protected screen returns to login

The saved JWT may be expired, invalid, or revoked. Log in again. Corrupt sessions are removed automatically.

### A session-expiry notice remains visible

Edit the login email or password, or submit a new login attempt. If it persists after a successful login, refresh the page and confirm that the backend returned a valid bearer token.

### Login succeeds but notes requests fail

The backend may be reachable while Redis, MySQL, or another required backend service is unavailable. Check backend health and logs; the frontend does not manage those services.

### Reminder times are rejected

Use a future date and 24-hour time in `Asia/Kolkata`. The frontend validates this before calling the backend, and the backend performs its own validation.

### `.env`, `dist/`, or `node_modules/` appear as untracked

They are local artifacts. Do not commit them. The development branch contains the ignore rules that exclude them; `main` contains documentation only.

### Build or tests fail after a dependency update

Delete the local dependency directory and install from the committed lockfile:

```powershell
Remove-Item -Recurse -Force node_modules
npm.cmd install
```
