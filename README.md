# Fundoo Notes Frontend

A React single-page application for the Fundoo Notes backend. It provides a Google Keep-style interface for registration, login, notes, labels, reminders, search, archiving, trash, restore, and permanent deletion.

This repository follows a branch-based workflow:

- `main` — stable project documentation (this README)
- `develop` — integrated application code
- `feature/*` — individual feature branches

The application source is therefore not present on `main`. Check out `develop` before installing dependencies or running the app.

---

## Main Features

- User registration, login, logout, forgot-password, and reset-password screens.
- JWT-based session storage in the browser with local expiry checks.
- Automatic `Authorization: Bearer` header on protected API requests.
- Session-expiry notice when a protected request returns HTTP `401`.
- Dashboard views for Notes, Pinned, Reminders, Archive, Trash, and individual labels.
- Create, read, update, delete, pin, unpin, archive, unarchive, trash, restore, and permanently delete notes.
- Label creation, renaming, deletion, sidebar filtering, and note-label assign/remove actions.
- Reminder creation, editing, cancellation, completion, deletion, and grouped reminder views.
- Debounced keyword search with status and label filtering.
- Centralized API error normalization, inline validation, retry controls, and duplicate-submit protection.
- Vitest and React Testing Library coverage for utilities, hooks, context, components, and pages.
- ESLint flat configuration and a production build through Vite.

---

## Technology Stack

Versions below are the declared ranges in `package.json` on `develop`.

| Area | Package | Declared version |
|---|---|---|
| UI | `react` | `^19.3.1` |
| UI | `react-dom` | `^19.3.1` |
| HTTP | `axios` | `^1.21.1` |
| Build tool | `vite` | `^8.3.6` |
| React plugin | `@vitejs/plugin-react` | `^6.1.2` |
| Testing | `vitest` | `^5.1.2` |
| Testing | `jsdom` | `^31.0.1` |
| Testing | `@testing-library/react` | `^16.3.3` |
| Testing | `@testing-library/jest-dom` | `^8.0.0` |
| Testing | `@testing-library/user-event` | `^14.6.13` |
| Linting | `eslint` | `^10.14.0` |
| Linting | `@eslint/js` | `^10.0.1` |
| Linting | `eslint-plugin-react-hooks` | `^7.1.1` |
| Linting | `eslint-plugin-react-refresh` | `^0.5.7` |
| Globals | `globals` | `^17.13.0` |

The project is JavaScript/JSX only. It is an ES module project (`"type": "module"`) and uses no TypeScript and no URL router dependency.

---

## Project Structure

```text
fundoo-notes-frontend/
├── .env.example                 # Template for the API base URL
├── .gitignore                   # Ignore rules on develop/feature branches
├── eslint.config.js             # ESLint flat configuration
├── index.html                   # Vite entry HTML
├── package.json                 # Scripts and dependencies
├── package-lock.json
├── vite.config.js               # React plugin configuration
├── vitest.config.js             # jsdom test configuration
├── public/
│   ├── favicon.svg
│   └── icons.svg
└── src/
    ├── main.jsx                 # React root; mounts StrictMode + AuthProvider
    ├── App.jsx                  # Auth views, protected dashboard, logout flow
    ├── App.css
    ├── index.css
    ├── assets/
    ├── components/
    │   ├── auth/                # AuthLayout, AuthInput, PasswordInput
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
    │   └── apiConfig.js         # API_BASE_URL
    ├── context/
    │   ├── AuthProvider.jsx
    │   └── authContext.js
    ├── hooks/
    │   ├── useAuth.js
    │   └── useSubmitGuard.js
    ├── pages/
    │   ├── DashboardPage.jsx
    │   ├── RemindersPage.jsx
    │   ├── LoginPage.jsx
    │   ├── RegisterPage.jsx
    │   ├── ForgotPasswordPage.jsx
    │   └── ResetPasswordPage.jsx
    ├── services/
    │   ├── apiClient.js         # Shared Axios instance and interceptors
    │   ├── authService.js
    │   ├── labelService.js
    │   ├── noteService.js
    │   └── reminderService.js
    ├── test/
    │   └── setup.js             # jest-dom matchers and test cleanup
    └── utils/
        ├── apiError.js
        ├── reminderTime.js
        ├── token.js
        └── validators.js
```

Test files are colocated with the code they cover, for example `src/pages/RemindersPage.test.jsx` and `src/components/NoteModal.test.jsx`.

---

## Prerequisites

- Windows with PowerShell.
- Node.js and npm. Use an active LTS Node.js release that supports Vite 8.
- Git with access to `https://github.com/Hemang71006/BL_FundooNotes_Frontend.git`.
- The Fundoo Notes backend running and reachable from the browser.
- A backend account for API-dependent flows such as notes, labels, and reminders.

The frontend does not include a server, database, or mock backend. API-dependent screens show an error when the backend is unavailable.

---

## Installation and Setup (Windows PowerShell)

Because `main` contains only documentation, switch to `develop` first:

```powershell
cd D:\Bridgelabz_Java\BL_FundooNotes_Frontend
git checkout develop
git pull origin develop
npm.cmd install
```

Create a local environment file from the committed template:

```powershell
Copy-Item .env.example .env
notepad .env
```

A typical local `.env` contains:

```dotenv
VITE_API_BASE_URL=http://localhost:8080/api
```

Start the Vite development server:

```powershell
npm.cmd run dev
```

Open the local URL printed by Vite, normally:

```text
http://localhost:5173
```

Stop the server with `Ctrl+C` in the terminal.

---

## Environment Configuration

The only environment variable read by the frontend is:

| Variable | Required | Default in source | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | No | `http://localhost:8080/api` | Base URL prepended to every API request |

It is read in `src/config/apiConfig.js`:

```js
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'
```

Notes:

- Vite exposes only `VITE_`-prefixed variables to client code.
- `.env` is ignored on `develop`; `.env.example` is committed.
- Restart `npm.cmd run dev` after changing `.env`.
- Do not commit real credentials or private configuration.

---

## Available npm Scripts

All commands below are defined in `package.json`.

| Command | What it does |
|---|---|
| `npm.cmd run dev` | Starts the Vite development server |
| `npm.cmd run build` | Produces the production bundle in `dist/` |
| `npm.cmd run lint` | Runs ESLint across the project |
| `npm.cmd test` | Runs the full Vitest suite once |
| `npm.cmd run preview` | Previews the production build locally |

There is no separate watch-test, coverage, or formatting script.

---

## Authentication and Protected Routes

`src/main.jsx` wraps the application in `React.StrictMode` and `AuthProvider`.

### Login and session storage

- `AuthProvider` restores a session from `localStorage` on startup.
- The storage key is `fundoo-auth-session`.
- A saved session must contain a `Bearer` token with three JWT-shaped parts and a future `exp` value.
- The session stores the token and user email; passwords are never stored.
- Corrupt, expired, or incomplete sessions are removed automatically.

### Public and protected requests

`src/services/apiClient.js` creates one Axios instance with:

- `baseURL` from `VITE_API_BASE_URL`
- `timeout: 10000` ms
- `Content-Type: application/json`

Public paths that do not receive an automatic bearer token are:

```text
/users/register
/auth/login
/auth/forgot-password
/auth/reset-password
```

All other requests receive `Authorization: Bearer <token>` when a session exists.

### Session expiry

When a protected request returns HTTP `401`, the API client invokes the handler registered by `AuthProvider`. The app then:

1. clears the local session,
2. switches to the unauthenticated state,
3. shows: `Your session has expired. Please log in again.`

On `LoginPage`, a fresh page-local API error takes priority over an older auth notice. Stale notices are cleared when the user edits the email or password field or starts a new login attempt.

`ProtectedRoute` hides authenticated content when the user is not authenticated and asks `App.jsx` to show the login view. The context also exposes `isRestoring`, but the provider currently sets only `authenticated` or `unauthenticated`, so the restoring branch is not exercised.

---

## API Integration

All paths below are relative to `VITE_API_BASE_URL`.

### Authentication

| Method | Path | Used for |
|---|---|---|
| `POST` | `/users/register` | Registration |
| `POST` | `/auth/login` | Login |
| `POST` | `/auth/forgot-password` | Password reset OTP request |
| `POST` | `/auth/reset-password` | Password reset |
| `POST` | `/auth/logout` | Best-effort remote logout with explicit bearer header |

### Notes

| Method | Path | Used for |
|---|---|---|
| `GET` | `/notes` | Unfiltered active notes |
| `POST` | `/notes` | Create note |
| `GET` | `/notes/{id}` | Open note details |
| `PUT` | `/notes/{id}` | Update note |
| `PATCH` | `/notes/{id}/pin` | Pin note |
| `PATCH` | `/notes/{id}/unpin` | Unpin note |
| `PATCH` | `/notes/{id}/archive` | Archive note |
| `PATCH` | `/notes/{id}/unarchive` | Unarchive note |
| `PATCH` | `/notes/{id}/trash` | Move note to trash |
| `PATCH` | `/notes/{id}/restore` | Restore note |
| `DELETE` | `/notes/{id}` | Permanently delete note |
| `GET` | `/notes/search` | Keyword, status, and label filtering |

The Notes view calls `/notes`. Pinned, Archive, Trash, Label, and keyword-filtered views call `/notes/search` with `status` values `PINNED`, `ARCHIVED`, `TRASHED`, or `ACTIVE`, plus an optional `labelId`.

`getArchivedNotes()`, `getTrashedNotes()`, and `getNotesByLabel()` are exported helpers but are not used by the current UI.

### Labels

| Method | Path | Used for |
|---|---|---|
| `GET` | `/labels` | List labels |
| `POST` | `/labels` | Create label |
| `PUT` | `/labels/{id}` | Rename/update label |
| `DELETE` | `/labels/{id}` | Delete label |
| `POST` | `/notes/{noteId}/labels/{labelId}` | Assign label to note |
| `DELETE` | `/notes/{noteId}/labels/{labelId}` | Remove label from note |

### Reminders

| Method | Path | Used for |
|---|---|---|
| `POST` | `/notes/{noteId}/reminders` | Create reminder |
| `GET` | `/notes/reminders` | List all reminders |
| `GET` | `/notes/reminders/upcoming` | List upcoming reminders |
| `GET` | `/notes/{noteId}/reminders` | List reminders for one note |
| `PUT` | `/notes/reminders/{id}` | Update reminder time |
| `PATCH` | `/notes/reminders/{id}/cancel` | Cancel reminder |
| `PATCH` | `/notes/reminders/{id}/complete` | Mark reminder complete |
| `DELETE` | `/notes/reminders/{id}` | Delete reminder |

---

## Notes, Labels, and Reminders

### Notes

- `NoteEditor` requires a title up to 255 characters and allows a description up to 5000 characters.
- Opening a note shows `NoteModal`, which fetches the latest note and supports editing.
- Trashed notes remain viewable, but Edit, Labels, and Reminder controls are hidden for trashed notes.
- Card actions depend on the current view:
  - Notes/Pinned/Label: archive and move to trash, plus pin or unpin.
  - Archive: unarchive and move to trash.
  - Trash: restore and permanently delete.
- Permanent deletion asks for confirmation with `window.confirm`.

### Labels

- Use **Manage** in the sidebar to create, rename, and delete labels.
- Label names are required and limited to 50 characters; color is optional and limited to 7 characters.
- Selecting a label in the sidebar filters notes by that label.
- The backend API used by this frontend does not return labels already assigned to a note, so the modal can send assign/remove requests but cannot display current assignment status.

### Reminders

- Reminders are created from a note's modal and edited from the note modal or Reminders view.
- Date and time are interpreted in `Asia/Kolkata` and must be in the future.
- Reminder times are submitted as `YYYY-MM-DDTHH:mm:00` without a timezone suffix.
- `ReminderItem` offers Edit, Cancel, and Complete only for `PENDING` or `FAILED` reminders; Delete and Open note are always available.
- The Reminders page groups items into Upcoming, Overdue, Completed, Sent, and Cancelled or failed.
- A successful creation means the backend accepted the request for processing. It does not guarantee that an email has already been delivered.

### Search and Filtering

- `SearchBar` in the navbar feeds a 300 ms debounced search in `DashboardPage`.
- The dashboard shows filter chips for the active view, keyword, and label, with a **Clear filters** button.
- Stale responses are ignored when filters change quickly.

### Import/Export

There is no import or export feature in this frontend. No file upload, download, CSV/JSON handling, or related API call is implemented.

---

## Error Handling

`src/utils/apiError.js` normalizes backend and network errors into user-facing messages:

- `401`/`403`: backend message or the session-expiry fallback.
- Timeout: `The request took too long. Please try again.`
- Network failure: `Unable to reach the backend. Check that the server is running.`
- Server error (`5xx`): friendly server-error message.
- Validation maps are read from `validationErrors`, `fieldErrors`, or `errors`.

The UI provides:

- inline field validation on auth, note, label, and reminder forms,
- `role="alert"` error messages and `role="status"` loading/success messages,
- Retry buttons for notes, labels, reminders, and note details,
- `useSubmitGuard` to block duplicate submissions and ignore superseded responses.

---

## Testing

The project uses Vitest with `jsdom`, React Testing Library, jest-dom matchers, and a shared setup file at `src/test/setup.js`.

Run the full suite:

```powershell
npm.cmd test
```

Latest verified result: **8 test files and 43 tests passed**, with no failures, errors, or skipped tests.

The suite covers:

- validators and API error mapping,
- submit-guard behavior,
- `AuthProvider` notice and login behavior,
- authentication pages,
- dashboard state and actions,
- note modal behavior,
- reminders under React StrictMode.

The global setup clears mocks, cleans up rendered components, clears `localStorage`, and stubs `window.confirm` after each test.

---

## Linting and Production Build

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd run preview
```

- `lint` uses ESLint flat config with browser globals, recommended JavaScript rules, React Hooks rules, and React Refresh rules. `dist/` is ignored.
- `build` writes the optimized client bundle to `dist/`.
- `preview` serves the production build locally.

Lint and build both pass on `develop` and `feature/12-error-handling-ui-testing`.

---

## Backend Integration and Required Services

Start the backend before using API-dependent screens. The frontend expects the REST API at `VITE_API_BASE_URL`; the default is `http://localhost:8080/api`.

The backend owns persistence, authentication, token issuance, caching, messaging, and mail delivery. Configure and start those backend services according to the backend project's documentation. The frontend only sends HTTP requests and stores the returned JWT session; it does not connect directly to databases, caches, queues, or mail servers.

If requests fail, confirm that:

1. the backend is running,
2. `VITE_API_BASE_URL` is correct,
3. CORS allows the frontend origin,
4. the saved JWT has not expired,
5. required backend services are available.

---

## Troubleshooting

### The app shows "Unable to reach the backend"

Check that the backend is running and that `.env` contains the correct `VITE_API_BASE_URL`. Restart the dev server after editing `.env`.

### Every protected screen returns to login

The saved JWT may be expired or invalid. Log in again. The app removes corrupt sessions automatically.

### A session-expiry notice remains visible

It should clear when you edit the login email or password or submit a new login attempt. If it persists after a successful login, refresh the page and confirm that the backend returned a valid `Bearer` token.

### `.env`, `dist/`, or `node_modules/` show as untracked

`main` contains only this README and has no `.gitignore`. These files are normal local artifacts and should not be committed to `main`. Switch to `develop`, where the tracked `.gitignore` excludes them.

### Reminder times are rejected

Use a future date and 24-hour time in `Asia/Kolkata`. The frontend validates this before calling the backend.

---

## Known Limitations

- Navigation uses component state, not URL routes. There are no deep links or browser history entries for views.
- `isRestoring` exists in the auth context but is never set to `restoring`.
- Some note service helpers are unused by the UI; Archive, Trash, and Label views use `/notes/search`.
- Current label assignments cannot be displayed by `NoteModal`.
- No frontend import/export, attachment upload, profile settings, or change-password flow is implemented.
- `dist/` and other local artifacts are generated and should never be committed.
- `main` is documentation-only; run the application from `develop` or a feature branch.

---

## Git Workflow

Use existing branches only:

```powershell
git checkout develop
git pull origin develop
```

Do not merge application code into `main` for documentation changes. Keep commit messages prefixed with `[Hemang]:`.
