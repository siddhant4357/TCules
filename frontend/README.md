# ActionTrack — Meeting Action Item Tracker

A React + Tailwind CSS web application that turns raw meeting notes into tracked, actionable tasks so decisions, owners, and deadlines don't get lost after a meeting ends.

## About the Project

Meetings often end with clear verbal commitments that never make it into a task tracker. ActionTrack solves this with a focused three-step workflow:

1. **Input (`/`)** — Paste raw meeting notes and extract structured action items, owners, and deadlines. Missing owners or deadlines are left `null` rather than guessed.
2. **Management (`/manage`)** — Review extracted tasks, inline-edit any field (`title`, `description`, `owner`, `deadline`, `status`), add missed tasks manually, delete tasks, and spot missing owners/deadlines via warning badges.
3. **Progress (`/progress`)** — Track execution on a three-column Kanban board (**To Do**, **In Progress**, **Completed**) with drag-and-drop and accessible status dropdowns.

## Tech Stack

- **UI Framework:** React 19 (functional components & hooks)
- **Routing:** React Router (`react-router-dom`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Build Tool:** Vite 6
- **Linting:** ESLint

## Architecture

```
src/
├── App.jsx                   # BrowserRouter, TaskProvider, sticky Navbar, route definitions
├── main.jsx                  # React entry point
├── index.css                 # Tailwind CSS entry
├── context/
│   └── TaskContext.jsx       # Shared task state + localStorage persistence
├── pages/
│   ├── InputNotesPage.jsx    # Meeting notes textarea, extraction trigger & preview
│   ├── ManagementPage.jsx    # Inline-editable task list, warnings, manual add & delete
│   └── ProgressPage.jsx      # 3-column Kanban board (drag-and-drop + status dropdown)
└── utils/
    └── extractTasks.js       # Task model factory (createTask) & isolated parser (extractTasks)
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
  The parsing logic lives in a standalone function in `src/utils/extractTasks.js`, decoupled from all UI components. It identifies action items, owners (`@name`, `assigned to`, `Owner:`, `Name will ...`, `Name to ...`), and deadlines (`by Friday`, `due next week`, explicit dates) without fabricating missing fields. This isolation allows swapping the heuristic parser for an LLM API call later without modifying React components.

- **Shared State & Persistence (`src/context/TaskContext.jsx`)**
  `TaskProvider` manages the single source of truth for all pages via React Context (`useTasks()`), hydrating from and syncing to `localStorage` under the `actiontrack_tasks_v1` key so tasks survive page refreshes.

- **Routing (`src/App.jsx`)**
  `BrowserRouter` maps `/` (Input), `/manage` (Management), and `/progress` (Progress) with a shared navigation bar showing live task counts.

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
