# SprintBoard

**SprintBoard** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) project and task management application built for individuals and small teams to organize projects, track task progress, manage deadlines, and monitor completion metrics.

---

## Problem Statement

Small teams and individual developers often struggle to keep track of project milestones, task priorities, and upcoming deadlines across scattered notes. SprintBoard provides a focused, single-workspace solution with a live dashboard, project-level progress tracking, a Kanban task board, and a searchable/filterable task list.

---

## Features

- **Dashboard:** Live metrics for total projects, total tasks, completed tasks, in-progress tasks, overdue tasks, recent tasks, and per-project completion progress bars.
- **Project Management:** Create, view, edit, and delete projects (with confirmation dialog). Deleting a project **cascade deletes** its associated tasks to prevent orphaned records.
- **Task Management:** Create, view, edit, and delete tasks with title, description, project assignment, status (`To Do`, `In Progress`, `Completed`), priority (`Low`, `Medium`, `High`), and due date.
- **Kanban Task Board:** Three-column board (`To Do`, `In Progress`, `Completed`) with accessible status-change controls and project filtering.
- **Search & Filtering:** Search tasks by title, filter by project, status, and priority, and sort by due date.
- **Responsive UI:** Light-themed, navy-text, blue-accent interface with sidebar navigation, loading states, empty states, form validation, and error/success alerts.

---

## Technology Stack

- **Frontend:** React 18, Vite, React Router DOM, Axios, Lucide React
- **Backend:** Node.js, Express.js, express-validator, CORS, dotenv
- **Database:** MongoDB with Mongoose
- **Testing:** Vitest, Supertest, `mongodb-memory-server`, React Testing Library

---

## Architecture Overview

- **Backend (`server/`):** Express application creation (`src/app.js`) is separated from server startup (`src/server.js`) so Supertest can test routes without binding a network port. Routes validate input with `express-validator`, controllers interact with Mongoose models (`Project`, `Task`), and centralized middleware (`errorHandler.js`) handles `CastError`, `ValidationError`, and `500` errors safely.
- **Frontend (`client/`):** React SPA with `react-router-dom` routes for Dashboard (`/`), Projects (`/projects`), Project Details (`/projects/:id`), Task Board (`/board`), and Task List (`/tasks`). All API calls go through `src/services/api.js`, proxied to `http://localhost:5000/api` in development via Vite.

---

## Repository Structure

```text
sprintboard/
  client/
    src/
      components/
      pages/
      services/
      styles/
      tests/
      App.jsx
      main.jsx
    package.json
    vite.config.js
  server/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      seed/
      app.js
      server.js
    tests/
    package.json
  docs/
    screenshots/
    CODE0_EXPERIENCE.md
    INTERVIEW_GUIDE.md
  .env.example
  .gitignore
  package.json
  README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested on v20.19.4)
- **npm** v9+ (tested on 10.8.2)
- **MongoDB** (local MongoDB instance or a MongoDB Atlas cluster)

---

## Installation & Environment Configuration

1. Clone the repository:
   ```bash
   git clone https://github.com/vanshyeole2291/sprintboard-mern.git
   cd sprintboard-mern
   ```

2. Install dependencies for root, server, and client:
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

3. Create `server/.env` from `.env.example`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/sprintboard
   CLIENT_URL=http://localhost:5173
   ```
   *(Replace `MONGODB_URI` with your MongoDB Atlas connection string if using Atlas.)*

---

## Running the Application

- **Run both backend and frontend together:**
  ```bash
  npm run dev
  ```
- **Run individually:**
  ```bash
  npm run server
  npm run client
  ```
- **Seed sample data (optional, skips if projects already exist):**
  ```bash
  npm run seed
  ```

---

## Running Tests

- **Run all backend and frontend tests:**
  ```bash
  npm test
  ```
- **Run individually:**
  ```bash
  npm test --prefix server
  npm test --prefix client
  ```

---

## API Endpoint Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/dashboard` | Summary metrics, recent tasks, project progress |
| `GET` | `/api/projects` | List all projects with task counts & progress |
| `POST` | `/api/projects` | Create a new project |
| `GET` | `/api/projects/:id` | Get project details and its tasks |
| `PATCH` | `/api/projects/:id` | Update project name/description |
| `DELETE` | `/api/projects/:id` | Delete project and cascade delete its tasks |
| `GET` | `/api/tasks` | List tasks (supports `search`, `project`, `status`, `priority`, `sortBy`) |
| `POST` | `/api/tasks` | Create a new task |
| `GET` | `/api/tasks/:id` | Get a single task |
| `PATCH` | `/api/tasks/:id` | Update task fields or status |
| `DELETE` | `/api/tasks/:id` | Delete a task |

---

## Screenshots

*Capture screenshots of the running Dashboard, Projects page, and Task Board, save them under `docs/screenshots/`, and link them here.*

---

## Code0 Experience

See [docs/CODE0_EXPERIENCE.md](docs/CODE0_EXPERIENCE.md) for the Code0 VS Code extension activity log.

---

## Known Limitations

- Single-workspace application (no user authentication or multi-user roles).
- No pagination on `/api/tasks` or `/api/projects` (suitable for small teams).
- Kanban board uses accessible `<select>` status controls rather than drag-and-drop.

## Future Improvements

- Add JWT authentication and user-scoped workspaces.
- Add drag-and-drop support on the Kanban board.
- Add pagination and due-date email/in-app reminders.
