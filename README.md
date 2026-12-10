# CIS 3339 Homework 1 — CampusHub

A full-stack Student and Course Management System migrated to Vue 3 and MongoDB. The application supports student records, course catalog management, and course enrollments.

## Requirements

- Node.js 20 or newer (Node.js 18.18+ is also supported by the selected Vite version)
- npm (included with Node.js)
- MongoDB Community Edition running locally
- A modern web browser

## Environment configuration

The repository includes a root `.env` file for the local grading environment:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
```

This configuration uses a local MongoDB database. No MongoDB Atlas account, credentials, or cloud service is required. The application connects to MongoDB and initializes the required unique indexes automatically when the server starts. MongoDB creates the database and collections as records are first stored; no manual database creation, seed, migration, or import step is required.

## Start MongoDB Community Edition

Make sure the local MongoDB service is running before starting the application.

**Windows** (run PowerShell as Administrator if needed):

```powershell
net start MongoDB
```

You can also start the MongoDB Server service from Windows Services (`services.msc`).

**macOS with Homebrew:**

```bash
brew services start mongodb-community
```

**Linux with systemd:**

```bash
sudo systemctl start mongod
```

## Install, build, and run

Run all commands from the repository root (the folder containing this README and the root `package.json`).

Install dependencies for both the backend and frontend workspaces:

```bash
npm install
```

Build the Vue production application:

```bash
npm run build
```

Start the Express production server:

```bash
npm start
```

Open the application at:

**http://localhost:3000**

The Express server serves the built Vue assets and the `/api` endpoints from the same origin. Vue Router routes such as `/students`, `/courses`, and `/enrollments` are supported on direct navigation and browser refresh.

## Optional development workflow

Open two terminals at the repository root.

Terminal 1 — backend:

```bash
npm run dev:backend
```

Terminal 2 — Vite frontend:

```bash
npm run dev:frontend
```

Open **http://127.0.0.1:5173**. Vite proxies `/api` requests to the Express server at `http://127.0.0.1:3000`.

## Application features

### Students

- Add a student with name, student ID, phone number, and ZIP code.
- Search students by name or student ID.
- View student information in the directory.
- Delete a student. The student's enrollments are deleted automatically.
- Student IDs must be unique.

### Courses

- Add a course with a course ID and course name.
- List all courses in the catalog.
- Delete a course. The course's enrollments are deleted automatically.
- Course IDs are normalized to uppercase and must be unique.

### Enrollments

- Select students and courses using records loaded from the backend.
- Enroll a student in a course.
- Prevent duplicate student/course enrollments.
- Select a course and view its roster.
- Remove an individual enrollment.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/students` | List students; optional `?search=` filters by name or student ID |
| POST | `/api/students` | Add a student |
| DELETE | `/api/students/:id` | Delete a student and their enrollments |
| GET | `/api/courses` | List courses |
| POST | `/api/courses` | Add a course |
| DELETE | `/api/courses/:id` | Delete a course and its enrollments |
| GET | `/api/enrollments` | List enrollments; optional `?courseId=` filters by course |
| POST | `/api/enrollments` | Enroll a student in a course |
| DELETE | `/api/enrollments/:id` | Remove an enrollment |
| GET | `/api/health` | Check server and database status |

## Data integrity and database behavior

- Mongoose schemas validate required fields.
- Unique MongoDB indexes prevent duplicate student IDs, course IDs, and student/course enrollment pairs.
- The server initializes all model indexes before accepting requests, including on a new, empty database.
- Enrollment creation verifies that both referenced records exist.
- Deleting a student or course removes dependent enrollments.
- Duplicate-key errors return HTTP `409`; validation errors return `400`; missing records return `404`.
- Student, course, and enrollment data is stored in MongoDB. The legacy `students.json` file is not used by the application.

## Project structure

```text
cis3339-homework1/
├── backend/
│   ├── models/
│   ├── routes/
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── router/
│   │   ├── services/
│   │   ├── stores/
│   │   └── views/
│   ├── index.html
│   └── vite.config.js
├── images/                 # Original assignment reference images
├── .env
├── .gitignore
├── package.json
└── README.md
```

## Testing checklist

1. Start MongoDB Community Edition.
2. From a clean local assignment database, run `npm install`, `npm run build`, and `npm start`.
3. Add John (`1001`, `555-1234`, `77001`) and Jane (`1002`, `555-5678`, `77002`).
4. Search for John and verify his record appears.
5. Attempt to add another student with ID `1001`; verify that the application rejects the duplicate.
6. Delete John and verify that he no longer appears.
7. Add `CIS 3339` — `Enterprise Applications Development` and `CIS 3368` — `Advanced Object-Oriented Programming`.
8. Attempt to add a duplicate course ID and verify that it is rejected.
9. Enroll a student in a course, repeat the same enrollment, and verify that the duplicate is rejected.
10. Select a course and verify that its enrolled students appear in the roster.
11. Delete a student and a course and verify their associated enrollments are removed.
12. Stop and restart the application. Verify that MongoDB records persist.
13. Refresh `/courses` and `/enrollments` directly in the browser and verify that the routes load.

## Submission notes

- Commit the root `.env` file because the assignment requires a real local MongoDB configuration to be included. It contains no passwords or cloud secrets.
- Do not commit `node_modules/` or the generated `frontend/dist/` folder.
- The production build is generated by `npm run build` before the production server is started.
