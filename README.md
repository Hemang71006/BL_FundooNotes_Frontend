# Fundoo Notes Frontend

A React single-page application for the Fundoo Notes REST API. It provides a Google Keep-style workspace for authentication, email verification, notes, labels, colors, themes, reminders, search, archive, trash, restore, Excel import/export, and permanent deletion.

Application source is maintained on `develop`. This `main` branch contains project documentation only.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Local Development](#local-development)
- [Environment Configuration](#environment-configuration)
- [Available Commands](#available-commands)
- [Application Flow](#application-flow)
- [API Integration](#api-integration)
- [Validation and Error Handling](#validation-and-error-handling)
- [Testing](#testing)
- [Production Build](#production-build)
- [Troubleshooting](#troubleshooting)

---

## Overview

The client is browser-only and communicates with the backend over HTTP. It does not connect directly to MySQL, Redis, RabbitMQ, or SMTP.

Key capabilities:

- Registration, login, logout, password recovery, and email verification.
- JWT session persistence with local expiry checks and automatic bearer headers.
- Dashboard views for Notes, Pinned, Reminders, Archive, Trash, and labels.
- Note create, read, update, delete, pin, unpin, archive, unarchive, trash, restore, and permanent delete.
- Optional note colors and validated label colors.
- Persisted light/dark theme with a system-preference fallback.
- XLSX note import with background job status and XLSX export download.
- Label create, rename, delete, sidebar filtering, and note-label assignment.
- Reminder create, edit, cancel, complete, delete, and status-grouped views.
- Debounced keyword search with status and label filtering.
- Centralized API error handling, inline validation, retry controls, and duplicate-submit protection.

---

## Architecture

```text
Browser
  |
  v
React SPA (Vite)
  |
  |-- src/main.jsx       StrictMode + ThemeProvider + AuthProvider
  |-- src/App.jsx        auth views, verification deep link, protected dashboard
  |-- src/pages          screen-level state and data orchestration
  |-- src/components     reusable UI and interaction components
  |-- src/context        authentication and theme state
  |-- src/hooks          reusable state helpers
  |-- src/services       Axios client and endpoint-specific API calls
  |-- src/constants      shared color palette
  |-- src/utils          token, error, validation, and time helpers
  |
  | HTTP + Bearer JWT
  v
Fundoo Notes REST API
```

### Request pipeline

1. `src/config/apiConfig.js` resolves `VITE_API_BASE_URL`.
2. `src/services/apiClient.js` creates an Axios instance with a 10-second timeout.
3. The request interceptor attaches `Authorization: Bearer <token>` to protected endpoints.
4. Endpoint modules in `src/services/` issue API calls.
5. `src/utils/apiError.js` converts backend and network failures into user-facing messages.
6. On HTTP `401`, the handler registered in `AuthProvider` clears the session and shows login.

### State and navigation

Authentication screens are controlled by `App.jsx`. The dashboard uses local state for views, search, labels, modals, and messages. The only deep-link exception is the verification URL: `/verify-email?token=<token>` opens `VerifyEmailPage` on load and removes the token from the browser URL after verification.

### Session and theme persistence

- Auth storage key: `fundoo-auth-session`; it stores a bearer token and email, never a password.
- Invalid or expired sessions are removed automatically.
- Theme storage key: `fundoo-theme`; accepted values are `light` and `dark`.
- Theme choice is applied to `document.documentElement` as `data-theme` and `color-scheme`.

---

## Technology Stack

The project uses JavaScript/JSX ES modules.

| Area | Package |
|---|---|
| UI | `react`, `react-dom` |
| HTTP | `axios` |
| Build | `vite`, `@vitejs/plugin-react` |
| Testing | `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom` |
| Linting | `eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` |

Use an active Node.js LTS release supported by Vite 8.

---

## Project Structure

```text
BL_FundooNotes_Frontend/
|-- .env.example
|-- eslint.config.js
|-- index.html
|-- package.json
|-- package-lock.json
|-- vite.config.js
|-- vitest.config.js
`-- src/
    |-- main.jsx
    |-- App.jsx
    |-- App.css
    |-- index.css
    |-- components/
    |   |-- auth/
    |   |-- ExcelTools.jsx
    |   |-- LabelManager.jsx
    |   |-- Navbar.jsx
    |   |-- NoteCard.jsx
    |   |-- NoteEditor.jsx
    |   |-- NoteList.jsx
    |   |-- NoteModal.jsx
    |   |-- ProtectedRoute.jsx
    |   |-- ReminderForm.jsx
    |   |-- ReminderItem.jsx
    |   |-- SearchBar.jsx
    |   |-- Sidebar.jsx
    |   `-- ThemeToggle.jsx
    |-- constants/colors.js
    |-- context/
    |   |-- AuthProvider.jsx
    |   |-- ThemeProvider.jsx
    |   |-- authContext.js
    |   `-- themeContext.js
    |-- hooks/
    |   |-- useAuth.js
    |   |-- useSubmitGuard.js
    |   `-- useTheme.js
    |-- pages/
    |   |-- DashboardPage.jsx
    |   |-- ForgotPasswordPage.jsx
    |   |-- LoginPage.jsx
    |   |-- RegisterPage.jsx
    |   |-- RemindersPage.jsx
    |   |-- ResetPasswordPage.jsx
    |   `-- VerifyEmailPage.jsx
    |-- services/
    |   |-- apiClient.js
    |   |-- authService.js
    |   |-- batchService.js
    |   |-- labelService.js
    |   |-- noteService.js
    |   `-- reminderService.js
    |-- test/setup.js
    `-- utils/
        |-- apiError.js
        |-- reminderTime.js
        |-- token.js
        `-- validators.js
```

Tests are colocated with the modules they cover.

---

## Local Development

```powershell
cd D:\Bridgelabz_Java\BL_FundooNotes_Frontend
git switch develop
git pull origin develop
npm.cmd install
Copy-Item .env.example .env
npm.cmd run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`. Use `npm.cmd` instead of `npm` on Windows PowerShell if `npm.ps1` is blocked by execution policy.

---

## Environment Configuration

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | No | `http://localhost:8080/api` | Backend API base URL |

```dotenv
VITE_API_BASE_URL=http://localhost:8080/api
```

Vite exposes only `VITE_`-prefixed variables to client code. Restart the dev server after changing `.env`. Do not put secrets in `VITE_` variables because they are visible in the browser bundle.

The backend must allow this origin through `CORS_ALLOWED_ORIGINS`, and its `EMAIL_VERIFICATION_URL` should point to `<frontend-origin>/verify-email`.

---

## Available Commands

| Command | Purpose |
|---|---|
| `npm.cmd install` | Install dependencies from the lockfile |
| `npm.cmd run dev` | Start the Vite development server |
| `npm.cmd test` | Run the full Vitest suite once |
| `npm.cmd run lint` | Run ESLint |
| `npm.cmd run build` | Build the optimized bundle in `dist/` |
| `npm.cmd run preview` | Preview the production bundle |

---

## Application Flow

### Authentication

`App.jsx` renders login, register, forgot-password, reset-password, verify-email, or the protected dashboard. Successful login stores the session and switches to the dashboard. `ProtectedRoute` hides authenticated content when no valid session exists.

Registration shows inbox guidance and a resend shortcut. A verification link opens `/verify-email?token=...`, calls the backend once, and then offers either login navigation or a resend form. Login errors that mention verification also expose a resend shortcut.

### Dashboard

The sidebar selects Notes, Pinned, Reminders, Archive, Trash, or a specific label. Keyword, status, and label filters are summarized with chips and can be cleared. Stale responses are ignored when filters change quickly.

### Notes, colors, and labels

- `NoteEditor` requires a title of at most 255 characters and allows a description of up to 5000 characters.
- A shared palette lets users choose a note color. Colors are sent as `#RRGGBB` values and rendered on note cards.
- `LabelManager` validates a 50-character label name and an optional strict hex color.
- Label colors appear in the sidebar and label manager.
- Opening a note loads `NoteModal`, which supports editing, colors, label actions, and reminders.
- Trashed notes remain viewable; edit, label, and reminder controls are hidden.

### Themes

The theme toggle is available in the navbar and authentication pages. The selection is persisted in `localStorage`; first-time visitors inherit the operating-system preference when available.

### Excel tools

The dashboard exposes XLSX import and export:

- Only `.xlsx` files up to 1 MiB are accepted.
- Import posts multipart form data to `/batch/import` and polls `/batch/status/{executionId}`.
- A completed import refreshes the current note view.
- Export downloads the authenticated user's notes as `fundoo-notes.xlsx`.

### Reminders

Reminder times are interpreted in `Asia/Kolkata` and must be in the future. Values are submitted as `YYYY-MM-DDTHH:mm:00` without a timezone suffix. Reminder actions adapt to backend status, and successful creation only means the request was accepted for processing.

---

## API Integration

All paths are relative to `VITE_API_BASE_URL`.

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/users/register` | Register an account |
| `POST` | `/auth/verify-email` | Verify an emailed token |
| `POST` | `/auth/resend-verification-email` | Request a new verification link |
| `POST` | `/auth/login` | Log in and receive a bearer token |
| `POST` | `/auth/logout` | Best-effort remote logout |
| `POST` | `/auth/forgot-password` | Request a password reset OTP |
| `POST` | `/auth/reset-password` | Reset a password |
| `GET` | `/notes` | List active notes |
| `POST` | `/notes` | Create a note |
| `GET` | `/notes/{id}` | Read one note |
| `PUT` | `/notes/{id}` | Update a note, including its color |
| `PATCH` | `/notes/{id}/pin` | Pin a note |
| `PATCH` | `/notes/{id}/unpin` | Unpin a note |
| `PATCH` | `/notes/{id}/archive` | Archive a note |
| `PATCH` | `/notes/{id}/unarchive` | Unarchive a note |
| `PATCH` | `/notes/{id}/trash` | Move a note to trash |
| `PATCH` | `/notes/{id}/restore` | Restore a note |
| `DELETE` | `/notes/{id}` | Permanently delete a note |
| `GET` | `/notes/search` | Keyword, status, and label filtering |
| `GET` | `/labels` | List labels |
| `POST` | `/labels` | Create a label |
| `PUT` | `/labels/{id}` | Update a label |
| `DELETE` | `/labels/{id}` | Delete a label |
| `POST` | `/notes/{noteId}/labels/{labelId}` | Assign a label |
| `DELETE` | `/notes/{noteId}/labels/{labelId}` | Remove a label |
| `POST` | `/batch/import` | Upload an XLSX import file |
| `GET` | `/batch/status/{executionId}` | Check import status |
| `GET` | `/batch/export` | Download an XLSX export |

Verification and password recovery endpoints are public. All other calls receive the bearer token automatically.

---

## Validation and Error Handling

`src/utils/apiError.js` normalizes backend and network failures:

- `401`/`403`: backend message or session-expiry fallback.
- Timeout: friendly retry message.
- Network failure: backend-unreachable message.
- Server errors: friendly server-error message.
- Validation maps are read from `validationErrors`, `fieldErrors`, or `errors`.

Forms validate:

- Email format and length.
- 8–100 character passwords.
- Six-digit OTP values.
- Note title and description limits.
- Note and label colors as `#RRGGBB`.
- Future Asia/Kolkata reminder times.
- XLSX extension and 1 MiB import limit before upload.

Errors use `role="alert"`; loading and success messages use `role="status"`. `useSubmitGuard` blocks duplicate submissions and ignores superseded responses.

---

## Testing

```powershell
npm.cmd test
```

The Vitest suite uses `jsdom`, React Testing Library, and jest-dom matchers. It covers validators, API error mapping, submit guard, authentication context and pages, email verification, dashboard state and actions, note colors, note modal behavior, themes, Excel tools, and reminders.

The shared setup cleans up rendered components, clears mocks and `localStorage`, and stubs `window.confirm` after each test.

Run all checks before merging application changes:

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

---

## Production Build

```powershell
npm.cmd run build
```

The output is written to `dist/`. Preview it with `npm.cmd run preview`.

Deployment notes:

- Set `VITE_API_BASE_URL` before building; Vite embeds it into the bundle.
- Serve `dist/` from any static host and serve `index.html` for the app root.
- Configure the backend CORS origin and verification URL for the deployed domain.
- Use HTTPS for both frontend and API.
- Do not commit `.env`, `dist/`, or `node_modules/`.

---

## Troubleshooting

| Symptom | Check |
|---|---|
| "Unable to reach the backend" | Backend URL, CORS origin, and dev-server restart after `.env` changes |
| Every protected screen returns to login | Token expiry, invalid token, or remote logout; log in again |
| Verification token reported invalid or expired | Tokens are single-use and expire after 24 hours; request a new link |
| No verification email arrived | Check backend SMTP profile, sender, spam folder, and resend limits |
| Theme resets unexpectedly | Check that `localStorage` is available for the current origin |
| Excel import rejected | Use a valid `.xlsx` file no larger than 1 MiB |
| Import status remains running | Poll again later; the backend job may still be starting |
| Reminder times rejected | Use a future time in `Asia/Kolkata` |
| Build or tests fail after dependency updates | Remove `node_modules`, then run `npm.cmd install` |

---

## Author

**Hemang**

**Repository:** https://github.com/Hemang71006/BL_FundooNotes_Frontend
