# Task-Flow

Task-Flow is a small full-stack **personal task manager**: create, view, edit, toggle completion, and delete tasks. The browser UI talks to a **REST API** only; tasks are stored in **SQLite** on disk.

## Tech stack

- **Backend:** Node.js 20+, Express, **`sql.js`** (SQLite in WebAssembly — no native `node-gyp` binary), CORS, `dotenv`
- **Frontend:** React 18, Vite 5, `fetch` for HTTP
- **Database:** SQLite file (path configurable via environment)

This project was built for the AcmeAI Fellowship technical assignment. **AI assistance (Cursor)** was used for scaffolding and iteration; all behaviour was reviewed against the brief.

## Prerequisites

- **Node.js** 20 or newer (includes `npm`)
- **npm** 10+

Check versions:

```bash
node -v
npm -v
```

## Repository layout

```text
task-flow/
├── backend/          # Express API + SQLite
├── frontend/         # Vite + React UI
└── README.md
```

## Local setup

### 1. Clone and enter the project

```bash
cd task-flow
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
```

The SQLite file is created automatically on first run (default: `backend/data/tasks.db`). Override with `DATABASE_PATH` in `.env`.

Start the API:

```bash
npm run dev
```

API base URL defaults to `http://localhost:3100`. Health check: `GET http://localhost:3100/api/health`.

### 3. Frontend (new terminal)

```bash
cd frontend
npm install
```

For local development, the Vite dev server **proxies** `/api` to the backend on port **3100**, so you usually do **not** need `VITE_API_URL`. If you change `PORT` in `backend/.env`, update the `target` in `frontend/vite.config.js` to match.

```bash
npm run dev
```

Open `http://localhost:5173`.

### 4. Production-style frontend build (optional)

```bash
cd frontend
npm run build
npm run preview
```

If the preview host/port differs from the API, set `VITE_API_URL` in `frontend/.env` (see `frontend/.env.example`) to your API origin so `fetch` calls resolve correctly.

## Database

- **Engine:** SQLite
- **Table:** `tasks`
- **Columns:** `id`, `title`, `description`, `status` (`pending` | `completed`), `created_at`, `updated_at`

No separate seed step is required; the API creates the table on startup. To reset data, stop the server and delete the database file configured by `DATABASE_PATH`.

## Running tests

Backend integration-style tests (task creation validation) use Node’s built-in test runner and `supertest`:

```bash
cd backend
npm test
```

## API summary

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/tasks` | List all tasks |
| `POST` | `/api/tasks` | Create `{ title, description? }` |
| `PUT` | `/api/tasks/:id` | Update `{ title?, description?, status? }` |
| `PATCH` | `/api/tasks/:id/toggle` | Toggle `pending` ↔ `completed` |
| `DELETE` | `/api/tasks/:id` | Delete task |

JSON responses use **camelCase** date fields (`createdAt`, `updatedAt`). Validation errors return **400**; missing tasks return **404**.

## Postman (local testing)

Base URL (default backend port): **`http://localhost:3100`**

If you changed `PORT` in `backend/.env`, replace `3100` below with your port.

| Method | URL | Body (JSON) |
|--------|-----|-------------|
| **GET** | `http://localhost:3100/api/health` | — |
| **GET** | `http://localhost:3100/api/tasks` | — |
| **POST** | `http://localhost:3100/api/tasks` | `{"title":"My task","description":"optional"}` |
| **PUT** | `http://localhost:3100/api/tasks/1` | `{"title":"Updated title"}` — any of `title`, `description`, `status` (`pending` \| `completed`). **Use an `id` that exists** (from GET); if the DB is empty or that row was deleted, you get **404**. |
| **PATCH** | `http://localhost:3100/api/tasks/1/toggle` | — (no body) |
| **DELETE** | `http://localhost:3100/api/tasks/1` | — |

Replace **`1`** with a real task `id` from the GET list.

### Postman: POST `/api/tasks` (create)

1. Method **POST**, URL `http://localhost:3100/api/tasks`.
2. Open the **Body** tab (query **Params** do *not* send JSON to the server).
3. Select **raw**, then set the dropdown on the right to **JSON**.
4. Paste for example:
   ```json
   { "title": "Buy milk", "description": "2%" }
   ```
5. Click **Send**. You should get **201 Created** and the saved task in the response.

If you use **form-data** or **x-www-form-urlencoded** without JSON, Express will not see `title` in `req.body` and you will get **400** with a hint in the error message.

## Features checklist (assignment)

- View tasks with title, description, status, created date  
- Add task (title required, description optional)  
- Toggle pending / completed  
- Delete with confirmation  
- Edit title/description  
- Filter: All / Pending / Completed (**bonus**)  
- Client + server validation for empty title  
- Custom responsive CSS  
- Light / dark theme toggle (saved in the browser)

## Licence

Provided for evaluation / learning purposes.
