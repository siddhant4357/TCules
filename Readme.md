# ActionTrack — Meeting Action Item Tracker

A full-stack web application that turns raw meeting notes into tracked, actionable tasks so decisions, owners, and deadlines don't get lost after a meeting ends.

## About the Project

Meetings frequently end with clear verbal commitments that never make it into a task tracker. ActionTrack provides a focused three-step workflow:

1. **Input Notes (`/`)** — Split-pane workspace with a raw transcript editor on the left and live extracted output on the right (including a raw JSON toggle). Unresolved owners or deadlines are left `null` rather than guessed.
2. **Management (`/manage`)** — Flat, inline-editable ledger table to edit `title`, `description`, `owner`, `deadline`, and `status`, filter by status or missing info, add missed tasks manually, and delete tasks. Missing owners or deadlines are flagged with amber indicators.
3. **Progress (`/progress`)** — Three-column Kanban board (**To Do**, **In Progress**, **Completed**) with a proportional progress bar, drag-and-drop between columns, and accessible per-card status dropdowns.

## Tech Stack

### Frontend (`frontend/`)
- **UI Framework:** React 19 (functional components & hooks)
- **Routing:** React Router (`react-router-dom`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Typography:** IBM Plex Sans & IBM Plex Mono
- **Build Tool:** Vite 6
- **Linting:** ESLint

### Backend (`Backend/`)
- **Runtime / Server:** Node.js, Express 4
- **Database:** MongoDB Atlas via Mongoose 8
- **AI Extraction:** Groq Chat Completions API (default model `llama-3.3-70b-versatile`)
- **Utilities:** `cors`, `dotenv`

## Project Structure

```
TCules/
├── Readme.md
├── Backend/
│   ├── server.js               # HTTP server entrypoint (default port 4000)
│   ├── app.js                  # Express app, CORS, JSON parser, route mounting
│   ├── package.json
│   ├── db/
│   │   └── db.js               # MongoDB connection helper (DB_CONNECT)
│   ├── models/
│   │   └── Task.js             # Mongoose schema for Task documents
│   └── routes/
│       └── tasks.js            # REST CRUD + Groq AI /extract endpoint
└── frontend/
    ├── README.md
    ├── index.html              # Google Fonts (IBM Plex Sans & Mono) & app title
    ├── package.json
    └── src/
        ├── App.jsx             # BrowserRouter, TaskProvider, top utility Navbar, routes
        ├── main.jsx            # React entry point
        ├── index.css           # Tailwind v4 theme tokens & base styles
        ├── context/
        │   └── TaskContext.jsx # Shared task state + REST API sync (optimistic updates)
        ├── pages/
        │   ├── InputNotesPage.jsx   # Split-pane transcript editor & extraction ledger
        │   ├── ManagementPage.jsx   # Filterable inline-editable task table
        │   └── ProgressPage.jsx     # 3-column Kanban board (drag-and-drop + dropdown)
        └── utils/
            ├── extractTasks.js      # Task factory (createTask) & deterministic parser
            └── statusConfig.js      # Centralized status labels, colors & column styles
```

## Architecture

### Task Data Model
Both the frontend (`createTask`) and backend (`Backend/models/Task.js`) share the same normalized shape (`_id` is stripped on JSON serialization):

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` (UUID) | auto-generated | Unique identifier |
| `title` | `string` | `""` | Action item summary |
| `description` | `string` | `""` | Optional context or details |
| `owner` | `string \| null` | `null` | Assigned owner (`null` if unspecified) |
| `deadline` | `string \| null` | `null` | Due date/timeframe (`null` if unspecified) |
| `status` | `'todo' \| 'in-progress' \| 'completed'` | `'todo'` | Current workflow status |
| `sourceText` | `string` | `""` | Original snippet from notes (or `'Manually added'`) |
| `createdAt` | `string` (ISO-8601) | current time | Creation timestamp |

### Extraction Layers
- **Deterministic fallback (`frontend/src/utils/extractTasks.js`):** Standalone `extractTasks(notesText)` function decoupled from UI components. Detects action items, owners (`@name`, `assigned to`, `Owner:`, `Name will ...`, `Name to ...`), and deadlines (`by Friday`, `due next week`, explicit dates) without fabricating missing fields.
- **AI extraction (`POST /api/tasks/extract`):** Uses Groq's JSON-mode chat completions API to extract structured tasks while leaving unspecified `owner` and `deadline` values as `null`.

### Shared State & API Sync (`frontend/src/context/TaskContext.jsx`)
`TaskProvider` manages the single source of truth via React Context (`useTasks()`), applying optimistic UI updates for mutations and re-syncing via `GET /api/tasks` if any request fails.

## API Endpoints

Base URL: `/api/tasks`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/tasks` | Fetch all tasks sorted by `createdAt` descending |
| `POST` | `/api/tasks` | Create one task object or an array of tasks |
| `POST` | `/api/tasks/extract` | Extract tasks from `{ notesText }` using Groq AI |
| `PATCH` | `/api/tasks/:id` | Update fields/status on a task |
| `DELETE` | `/api/tasks/:id` | Delete a single task |
| `DELETE` | `/api/tasks` | Clear all tasks |

## Design System

Swiss-utilitarian light workspace inspired by Linear and GitHub Issues:
- **Typography:** `IBM Plex Sans` for UI hierarchy and task titles; `IBM Plex Mono` (`tabular-nums`) for counts, IDs, deadlines, and raw transcript/JSON views.
- **Palette:** Canvas `#F6F6F3`, surfaces `#FFFFFF` / `#EFEFEA`, hairline borders `#E2E2DC`, ink `#18181B`, single accent `#0F5C4D`.
- **Status indicators (color + label):** **To Do** (`#71717A`), **In Progress** (`#2563A6`), **Completed** (`#1F7A47`), missing-info warnings (`#8A4B08` / `#FDF4E7`).

## Environment Variables

### `Backend/.env`
```env
PORT=4000
DB_CONNECT=<your-mongodb-atlas-connection-string>
GROQ_API_KEY=<your-groq-api-key>
GROQ_MODEL=llama-3.3-70b-versatile
```

### `frontend/.env`
```env
VITE_API_URL=http://localhost:4000
```
If `VITE_API_URL` is omitted, the frontend defaults to `https://tcules-1.onrender.com`.

## Getting Started

### 1. Run the Backend
```bash
cd Backend
npm install
npm start
```

### 2. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```

### Other Frontend Scripts
```bash
npm run build   # Production build
npm run lint    # ESLint check
```

## Troubleshooting

- **MongoDB Atlas connection error (`IP isn't whitelisted`):** In Atlas, go to **Security → Network Access → Add IP Address**, whitelist your current IP (or `0.0.0.0/0` temporarily for local dev), wait ~1–2 minutes until Active, and restart `npm start`. Also ensure free M0 clusters are not paused and that special characters in your password are URL-encoded.
- **`GROQ_API_KEY is not configured`:** Add `GROQ_API_KEY` to `Backend/.env` and restart the backend server to enable `POST /api/tasks/extract`.
