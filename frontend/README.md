# ActionTrack — Meeting Action Item Tracker

A React + Tailwind CSS web application that turns raw meeting notes into tracked, actionable tasks so decisions, owners, and deadlines don't get lost after a meeting ends.

## About the Project

Meetings often end with clear verbal commitments that never make it into a task tracker. ActionTrack solves this with a focused three-step workflow:

1. **Input Notes (`/`)** — Split-pane workspace with a raw transcript editor on the left and a live extracted output ledger on the right (with raw JSON toggle). Unresolved owners or deadlines are left `null` rather than guessed.
2. **Management (`/manage`)** — Flat, inline-editable ledger table for reviewing and updating tasks (`title`, `description`, `owner`, `deadline`, `status`), filtering by status or missing info, adding missed tasks manually, and deleting tasks. Missing owners or deadlines are flagged with amber indicators.
3. **Progress (`/progress`)** — Three-column Kanban board (**To Do**, **In Progress**, **Completed**) with a proportional progress bar, drag-and-drop between columns, and accessible per-card status dropdowns.

## Tech Stack

- **UI Framework:** React 19 (functional components & hooks)
- **Routing:** React Router (`react-router-dom`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Typography:** IBM Plex Sans & IBM Plex Mono
- **Build Tool:** Vite 6
- **Linting:** ESLint

## Architecture

```
src/
├── App.jsx                   # BrowserRouter, TaskProvider, top utility Navbar, route definitions
├── main.jsx                  # React entry point
├── index.css                 # Tailwind CSS theme tokens & font configuration
├── context/
│   └── TaskContext.jsx       # Shared task state synced with the backend REST API (optimistic updates)
├── pages/
│   ├── InputNotesPage.jsx    # Split-pane meeting notes editor, extraction trigger & JSON preview
│   ├── ManagementPage.jsx    # Filterable, inline-editable task ledger, warnings, add & delete
│   └── ProgressPage.jsx      # 3-column Kanban board (drag-and-drop + status dropdown)
└── utils/
    ├── extractTasks.js       # Task model factory (createTask) & deterministic parser (extractTasks)
    └── statusConfig.js       # Centralized status labels, colors, and column styling tokens
```

### Key Architectural Decisions

- **Data Model (`src/utils/extractTasks.js`)**
  Every task conforms to a normalized shape:
  - `id`: Unique identifier (`crypto.randomUUID()` with fallback)
  - `title`: Action item summary
  - `description`: Optional extra context
  - `owner`: Assigned person (`string | null`)
  - `deadline`: Due date or timeframe (`string | null`)
  - `status`: `'todo' | 'in-progress' | 'completed'`
  - `sourceText`: Original line from the meeting notes (or `'Manually added'`)
  - `createdAt`: ISO-8601 timestamp

- **Isolated Extraction Layer (`extractTasks(notesText)`)**
  Deterministic parsing logic lives in a standalone function in `src/utils/extractTasks.js`, decoupled from UI components. It identifies action items, owners (`@name`, `assigned to`, `Owner:`, `Name will ...`, `Name to ...`), and deadlines (`by Friday`, `due next week`, explicit dates) without fabricating missing fields. `TaskContext` also exposes `extractTasksWithAI(notesText)` calling `POST /api/tasks/extract`.

- **Shared State & Backend Sync (`src/context/TaskContext.jsx`)**
  `TaskProvider` manages the single source of truth for all pages via React Context (`useTasks()`), backed by the REST API at `VITE_API_URL` (defaults to `https://tcules-1.onrender.com`):
  - `GET /api/tasks` — Load all tasks on mount / refresh
  - `POST /api/tasks` — Create one or multiple tasks
  - `PATCH /api/tasks/:id` — Update task fields or status
  - `DELETE /api/tasks/:id` — Delete a single task
  - `DELETE /api/tasks` — Clear all tasks
  - `POST /api/tasks/extract` — Extract tasks via the backend API

  Mutations apply optimistic UI updates and automatically re-sync via `fetchTasks()` if a request fails.

- **Design System (`src/index.css`, `src/utils/statusConfig.js`)**
  Swiss-utilitarian light workspace inspired by Linear / GitHub Issues:
  - Flat surface layering with `1px` hairline borders (`#E2E2DC`), warm off-white canvas (`#F6F6F3`), and single pine accent (`#0F5C4D`).
  - Status indicators always pair color with a text label: **To Do** (`#71717A`), **In Progress** (`#2563A6`), **Completed** (`#1F7A47`).
  - Monospace tabular numerals (`IBM Plex Mono`) for counts, deadlines, and raw notes/JSON inspection.

- **Routing (`src/App.jsx`)**
  `BrowserRouter` maps `/` (Input Notes), `/manage` (Management), and `/progress` (Progress) inside a shared `44px` sticky utility bar showing live task and incomplete counts.

## Environment Configuration

Create a `.env` file in `frontend/` to point to a custom or local backend:

```env
VITE_API_URL=http://localhost:4000
```

If omitted, the app defaults to `https://tcules-1.onrender.com`.

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run ESLint
npm run lint
```
