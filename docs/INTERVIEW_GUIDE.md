# SprintBoard — Interview Preparation Guide

## 1. Architecture & Design Decisions (Plain Language)

- **Why MERN was selected:** MongoDB, Express.js, React.js, and Node.js use JavaScript/JSON end-to-end. This keeps data models, API payloads, and frontend state consistent without context-switching between languages.
- **How React communicates with Express:** React (`client/src/services/api.js`) uses `axios` to send HTTP requests (`GET`, `POST`, `PATCH`, `DELETE`) to `/api/*`. In development, Vite's proxy (`client/vite.config.js`) forwards `/api` requests to `http://localhost:5000` so there are no CORS issues.
- **How MongoDB stores projects and tasks:** Projects live in the `projects` collection (`server/src/models/Project.js`) and tasks live in the `tasks` collection (`server/src/models/Task.js`). Each task stores a `project` field (`ObjectId` referencing `Project`).
- **How Mongoose schemas work:** Mongoose enforces required fields, string length limits, enum values (`To Do`, `In Progress`, `Completed` and `Low`, `Medium`, `High`), automatic `createdAt`/`updatedAt` timestamps, and indexes (`project + status`, `dueDate`, `createdAt`).
- **How REST endpoints work:** Express routes (`server/src/routes/`) map HTTP methods and URLs to controller functions (`server/src/controllers/`). `app.js` is separated from `server.js` so Supertest can import `createApp()` without binding a network port.
- **How validation works:** `express-validator` rules in `projectRoutes.js` and `taskRoutes.js` validate request bodies before controllers run, and `validateRequest.js` returns `400 Bad Request` with structured field errors.
- **How errors are handled:** Controllers forward unexpected errors via `next(error)` to `errorHandler.js`, which maps Mongoose `CastError`/`ValidationError` to `400` and hides internal stack traces on `500` responses.
- **How dashboard statistics are calculated:** `dashboardController.js` runs parallel Mongoose queries (`countDocuments`, `find`, and `Task.aggregate`) to compute total projects, total/completed/in-progress/overdue tasks, recent tasks, and per-project completion percentages from live database records.
- **How tests work:** Backend tests (`server/tests/api.test.js`) use Vitest, Supertest, and `mongodb-memory-server` for an isolated in-memory MongoDB instance. Frontend tests (`client/src/tests/`) use Vitest and React Testing Library with mocked API calls.
- **What I would improve next:** Add user authentication (JWT), drag-and-drop on the Kanban board, pagination on the task list, and due-date reminder notifications.

---

## 2. 15 Likely Interview Questions & Answers

1. **Why did you separate `app.js` from `server.js`?**
   So Supertest can import `createApp()` directly in tests without starting an HTTP listener on a port.
2. **What happens to tasks when a project is deleted?**
   `deleteProject` in `projectController.js` performs a cascade delete (`Task.deleteMany({ project: id })`) so no orphaned tasks remain.
3. **Why did you use `ObjectId` references instead of embedding tasks inside projects?**
   Referencing lets us query, filter, sort, and paginate tasks independently without hitting MongoDB's 16MB document limit.
4. **How do you prevent invalid `status` or `priority` values?**
   Both `express-validator` at the route layer and Mongoose `enum` constraints at the schema layer enforce allowed values.
5. **How are overdue tasks calculated?**
   In `dashboardController.js`, a task is overdue if `status !== 'Completed'` and `dueDate` is non-null and `< now`.
6. **How does search and filtering work?**
   `GET /api/tasks` builds a MongoDB filter object dynamically from `search` (case-insensitive `$regex` on `title`), `project`, `status`, and `priority`, plus `sortBy` for due dates.
7. **Why use `mongodb-memory-server` in backend tests?**
   It spins up an isolated, ephemeral MongoDB instance in memory so tests are fast, repeatable, and never touch a real database.
8. **How does the frontend handle loading and error states?**
   Each page tracks `loading` and `error` state, rendering `LoadingIndicator` while fetching and an `.alert-error` banner using `getErrorMessage()` if an API call fails.
9. **How do you avoid accidental duplicate seed data?**
   `seedData.js` checks `Project.countDocuments() > 0` before inserting and exits early if projects already exist.
10. **How do you prevent leaking internal server errors to clients?**
    `errorHandler.js` logs the full error on the server but returns a generic `"Internal server error."` message for `500` responses.
11. **Why use `PATCH` instead of `PUT` for updates?**
    `PATCH` supports partial updates (e.g., changing only `status` on the Kanban board) without requiring the client to resend every field.
12. **How does Vite communicate with Express in development?**
    `client/vite.config.js` proxies `/api` requests to `http://localhost:5000`.
13. **What indexes did you add and why?**
    `{ project: 1, status: 1 }` for fast project/board queries, `{ dueDate: 1 }` for sorting and overdue checks, and `{ createdAt: -1 }` for recent items.
14. **How did you make the Kanban board accessible?**
    Each task card has a labeled `<select>` control (`aria-label="Change status for ..."`) so keyboard and screen-reader users can change status reliably.
15. **What are the current limitations of SprintBoard?**
    Single-workspace (no user login/multi-tenancy yet), no pagination on large task lists, and no drag-and-drop on the Kanban board.
