# Assignment 10 – Admin & Employee Portal with Redux

The Assignment 9 job portal, extended with **two account types (admin / employee)**, **role-based routing**,
an **admin portal** (Employees table, Add Job form) and an **employee portal** (the Assignment 9 pages, with the
Jobs page now loaded from the API). All frontend state is managed with **Redux Toolkit**.

- **Frontend** (`frontend/`): React 19, **Redux Toolkit + React-Redux**, React Router 7, Material UI 9, Axios (Vite).
- **Backend** (`backend/`): Node.js, Express 5, MongoDB/Mongoose, bcrypt, express-session. This is the Assignment 8/9 API
  with user types, role-based access control and job postings added.

| Admin – Employees | Employee – Jobs |
|-------------------|-----------------|
| ![Employees page](docs/screenshots/admin-employees.png) | ![Jobs page](docs/screenshots/employee-jobs.png) |

---

## Table of contents

1. [Requirements checklist](#requirements-checklist)
2. [Project setup](#project-setup)
3. [Demo accounts](#demo-accounts)
4. [Routing and roles](#routing-and-roles)
5. [Redux state management](#redux-state-management)
6. [API reference](#api-reference)
7. [Folder structure](#folder-structure)
8. [Testing](#testing)
9. [Screenshots](#screenshots)

---

## Requirements checklist

### Backend enhancements

| Requirement | Implementation |
|-------------|----------------|
| `POST /user/create`: new required field `type`, only `"admin"` or `"employee"` | `type` is required in the Mongoose schema with `enum: ['admin', 'employee']` (`backend/src/models/User.js`) and validated in `validateType()` (`backend/src/validators/user.validator.js`). |
| Invalid `type` values are rejected | A missing type returns **400** `Type is required.`. Any other value (`"manager"`, `"Admin"` in the wrong case, `true`, `1`, arrays) returns **400** `Type must be either "admin" or "employee".`. Both cases are covered by Postman tests. |
| `GET /users` returns all user details **except passwords** | `GET /users` (`backend/src/routes/users.routes.js`) returns `id, fullName, email, type, imagePath, createdAt, updatedAt`. The query excludes the password hash (`{ password: 0 }`), so it never leaves MongoDB. The old `GET /user/getAll` path uses the same handler, so passwords are no longer exposed anywhere. |
| Changes in the Login API | `POST /user/login` and `GET /user/session` return `{ fullName, email, type }`, and the type is stored in the server-side session. |
| Job APIs | `POST /create/job` (admin) and `GET /jobs` (employee, with pagination and search) in `backend/src/routes/job.routes.js`. |

### Admin portal

| Requirement | Implementation |
|-------------|----------------|
| Admins only access admin pages | `<RequireRole role="admin">` wraps `/employees` and `/add-job` (`frontend/src/App/App.jsx`). An admin who opens an employee page gets the **Access denied (403)** page, and `/` redirects to `/employees`. The navbar only shows admin links. |
| Routing restricted by user type after login | After login the user is sent to their own portal: admin → `/employees`, employee → `/`. A page requested before login is only reopened if the user's role may access it (`canAccessPath`). |
| Employees page: all users (name, email, type) in a table | `frontend/src/pages/Employees/`: an MUI `Table` with **Name**, **Email** and **Type** columns, filled from `GET /users`. It also has header counts, search, a type filter and table pagination. |
| Add Job page, route `/add-job`, admin only | `frontend/src/pages/AddJob/` |
| Form fields: Company Name, Job Title, Description, Salary | MUI `TextField`s with client-side validation that mirrors the API rules, plus a live preview card. |
| On submit call `POST /create/job` | The `createJob` thunk (`frontend/src/store/slices/jobsSlice.js`) → `jobService.createJob()`. A spinner shows while saving, then a success alert and a toast. |

### Employee portal

| Requirement | Implementation |
|-------------|----------------|
| Employees only access employee pages | `<RequireRole role="employee">` wraps `/`, `/about`, `/jobs`, `/companies` and `/contact` (the Assignment 9 pages). An employee who opens `/employees` or `/add-job` gets **Access denied (403)**. |
| Jobs page, route `/jobs`, employees only | `frontend/src/pages/Jobs/` |
| Fetch jobs from `GET /jobs` | The `fetchJobs` thunk → `jobService.getJobs()`. Requests are cancelled when the page or search changes. |
| Display job listings in cards | `JobCard` (MUI `Card`) shows the company, title, description, salary and posting time, with a **View details** dialog. |

### Optional

| Requirement | Implementation |
|-------------|----------------|
| Loading spinners during API calls | `LoadingSpinner` (MUI `CircularProgress`) on the Jobs, Home, Employees and Company Showcase pages. Buttons show spinners while logging in, posting a job or logging out, and a full-page spinner shows while the session is being checked. |
| Pagination for job listings | Server-side pagination: `GET /jobs?page=&limit=` returns `{ jobs, pagination: { page, limit, total, totalPages } }`, and the Jobs page uses MUI `Pagination` (6 per page). The Employees table also has `TablePagination`. |

### Key requirements

| Requirement | Implementation |
|-------------|----------------|
| **Login required for all routes** | Every route except `/login` sits inside `<RequireAuth>` (`frontend/src/components/RequireAuth/`), including the 403 and 404 pages. Without a session the user is sent to `/login`. The API enforces the same rules: protected endpoints return **401** without a session and **403** for the wrong account type (`requireRole()` in `backend/src/middleware/requireAuth.js`). |
| **Redux for all state management** | One Redux Toolkit store (`frontend/src/store/`) holds every piece of state: auth/session, jobs, users, companies, form values and errors, and UI state (drawer, password visibility, toasts). The Assignment 9 React Context (`AuthContext`/`AuthProvider`) was removed. **No component uses `useState`, `useReducer` or `useContext`.** Components read state with `useSelector` and change it with `dispatch`. See [Redux state management](#redux-state-management). |
| **Material UI** for components | MUI throughout: `AppBar`, `Drawer`, `Card`, `Table`, `TablePagination`, `Pagination`, `TextField`, `ToggleButtonGroup`, `Dialog`, `Snackbar`, `Alert`, `Chip`, `Avatar` and `CircularProgress`. |

---

## Project setup

### Prerequisites

- **Node.js 20+** (developed with Node 24) and npm
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

### 1. Backend (API) – http://localhost:3000

```bash
cd backend
npm install
cp .env.example .env        # Windows (cmd): copy .env.example .env
# edit .env: set SESSION_SECRET to a long random string (and MONGO_URI if needed)
npm run seed                # demo admin + employee, sample users, company images and 10 jobs (safe to re-run)
npm start                   # or: npm run dev (restarts on file changes)
```

Swagger UI: http://localhost:3000/api-docs

> Users created in Assignments 8/9 have no `type`. When the server starts (and when you run the seed script) they are
> migrated to `"employee"` (`backend/src/utils/migrations.js`), so existing accounts keep working.

### 2. Frontend (React) – http://localhost:5173

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Then open **http://localhost:5173** and log in. Use `localhost`, not `127.0.0.1`: the session cookie only works when
the app and the API are on the same site.

### Environment variables

**`backend/.env`** (see `backend/.env.example`)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | API port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/assignment8` | MongoDB connection (same database as Assignments 8/9) |
| `BCRYPT_SALT_ROUNDS` | `10` | bcrypt cost factor |
| `SESSION_SECRET` | dev-only fallback (a warning is printed) | Signs the session cookie. **Required in production.** |
| `SESSION_MAX_AGE_MINUTES` | `60` | Session idle timeout |
| `CLIENT_ORIGIN` | `http://localhost:5173,http://localhost:4173` | React app origin(s) allowed by CORS |
| `NODE_ENV` | `development` | `production` makes the cookie `Secure` |

**`frontend/.env`** (optional): `VITE_API_URL` (default `http://localhost:3000`).

### Scripts

| Folder | Command | What it does |
|--------|---------|--------------|
| backend | `npm start` / `npm run dev` | Start the API |
| backend | `npm run seed` | Create the demo accounts, sample users, company images and job postings |
| backend | `npm run test:postman` | Run the whole Postman collection with newman (server must be running) |
| frontend | `npm run dev` | React dev server on port 5173 |
| frontend | `npm run build` / `npm run preview` | Production build / preview on port 4173 |

---

## Demo accounts

Created by `npm run seed`:

| Type | Email | Password | Lands on |
|------|-------|----------|----------|
| **Admin** | `admin@example.com` | `Admin@1234` | `/employees` |
| **Employee** | `demo.user@example.com` | `Demo@1234` | `/` (Home) |

You can create more accounts with the API (there is no sign-up page), for example:

```bash
curl -X POST http://localhost:3000/user/create -H "Content-Type: application/json" \
  -d '{"fullName":"Jane Admin","email":"jane.admin@example.com","password":"StrongPass123!","type":"admin"}'
```

---

## Routing and roles

| Path | Page | Who can open it |
|------|------|-----------------|
| `/login` | Login | Everyone (logged-in users are redirected to their portal) |
| `/employees` | **Employees**: all users (name, email, type) in a table | **Admin** |
| `/add-job` | **Add Job**: Company Name, Job Title, Description, Salary → `POST /create/job` | **Admin** |
| `/` | Home: welcome, stats, newest jobs | Employee (an admin is redirected to `/employees`) |
| `/about` | About | Employee |
| `/jobs` | **Jobs**: job cards from `GET /jobs`, search, pagination, details dialog | **Employee** |
| `/companies` | Company Showcase (images from `GET /user/images`) | Employee |
| `/contact` | Contact form | Employee |
| `*` | 404 | Any logged-in user |

How it works (`frontend/src/App/App.jsx`):

```jsx
<Route path="/login" element={<Login />} />
<Route element={<RequireAuth />}>                       {/* login required for everything below */}
  <Route element={<Layout />}>                          {/* navbar shows only the user's own links */}
    <Route element={<RequireRole role="employee" />}>   {/* /, /about, /jobs, /companies, /contact */}
    <Route element={<RequireRole role="admin" />}>      {/* /employees, /add-job */}
    <Route path="*" element={<NotFound />} />
```

- **`RequireAuth`** waits for the session check (spinner), then renders the page or redirects to `/login`, remembering
  the requested page.
- **`RequireRole`** compares `state.auth.user.type` from Redux with the route's role. On a mismatch it shows the
  **Access denied** page, with a button back to the user's own portal.
- **Login redirect**: admin → `/employees`, employee → `/`. A page requested before login is reopened only if that
  role may access it, so an employee who opened `/add-job` is not sent there after logging in.
- **The API enforces the same roles**, so typing a URL or calling the API directly does not bypass them:

| Endpoint | No session | Employee | Admin |
|----------|-----------|----------|-------|
| `GET /users`, `GET /user/getAll` | 401 | 403 | ✅ |
| `POST /create/job`, `DELETE /jobs/:id` | 401 | 403 | ✅ |
| `GET /jobs`, `GET /user/images` | 401 | ✅ | 403 |

`requireRole()` reads the account type **from MongoDB** on each request, not just from the session, so a deleted
account loses access immediately (this is covered by a Postman test).

---

## Redux state management

The Assignment 9 React Context was replaced by a Redux Toolkit store. **All** state lives in it; components contain
no `useState`, `useReducer` or `useContext`.

```
frontend/src/store/
├── index.js              configureStore({ auth, jobs, users, companies, forms, ui })
└── slices/
    ├── authSlice.js      user { fullName, email, type }, session check, login / logout, notices
    ├── jobsSlice.js      Jobs page (items, page, totalPages, search), Home featured jobs, Add Job request, details dialog
    ├── usersSlice.js     Employees page: users, search, type filter, table page / rows per page (+ memoized selectors)
    ├── companiesSlice.js Company Showcase: companies, enlarged company, images that failed to load
    ├── formsSlice.js     values + errors of the Login, Add Job and Contact forms (used via hooks/useForm.js)
    └── uiSlice.js        mobile drawer, password visibility, toast messages
```

| Slice | Async thunks (API calls) | Example actions |
|-------|-------------------------|-----------------|
| `auth` | `checkSession` (GET /user/session), `login` (POST /user/login), `logout` (POST /user/logout) | `sessionExpired`, `noticeCleared` |
| `jobs` | `fetchJobs` (GET /jobs), `fetchFeaturedJobs`, `createJob` (POST /create/job) | `pageChanged`, `searchChanged`, `jobSelected` |
| `users` | `fetchUsers` (GET /users) | `userSearchChanged`, `typeFilterChanged`, `usersPageChanged` |
| `companies` | `fetchCompanies` (GET /user/images) | `companySelected`, `companyImageFailed` |
| `forms` | – | `fieldChanged`, `formErrorsSet`, `formReset` |
| `ui` | – | `navDrawerOpened`, `snackbarShown` |

Design notes:

- **Request lifecycle**: every thunk's `pending / fulfilled / rejected` sets a `status` (`idle | loading | succeeded |
  failed`) that drives the spinners and error messages. Each slice stores the latest `requestId`, so a slow, outdated
  response can never overwrite a newer one. Thunks are aborted (`promise.abort()`) when a page unmounts.
- **Session expiry**: the Axios response interceptor dispatches `sessionExpired()` on any 401
  (`store/index.js` → `services/apiClient.js`). The user is sent to the login page with a message.
- **Logout clears everything**: the `sessionEnded` matcher (`logout.fulfilled` or `sessionExpired`) resets the jobs,
  users, companies, forms and UI slices, so the next user never sees the previous user's data.
- **Passwords never stay in the store**: the login form's password is cleared after every login attempt.
- **Cross-slice reactions** use `extraReducers`. For example, `createJob.fulfilled` resets the Add Job form
  (`forms`) and shows a toast (`ui`).
- Redux DevTools work automatically in development (`configureStore`).

---

## API reference

All endpoints are documented in Swagger UI at **http://localhost:3000/api-docs** (`backend/swagger/openapi.yaml`).

| Method | Endpoint | Description | Access | Added in |
|--------|----------|-------------|--------|----------|
| POST | `/user/create` | Create a user: `fullName`, `email`, `password`, **`type`** (`admin`/`employee`) | – | A8, **type in A10** |
| POST | `/user/login` | Verify credentials, start a session. Returns `{ user: { fullName, email, type } }` | – | A8/A9, **type in A10** |
| POST | `/user/logout` | End the session | – | A9 |
| GET | `/user/session` | `{ authenticated, user: { fullName, email, type }, expiresAt }` | – | A9, **type in A10** |
| GET | **`/users`** | All user details **except passwords** | **Admin** | **A10** |
| GET | `/user/getAll` | Older path of `GET /users` (same response, no passwords) | **Admin** | A8, **secured in A10** |
| POST | **`/create/job`** | Create a job: `companyName`, `title`, `description`, `salary` | **Admin** | **A10** |
| GET | **`/jobs`** | Jobs, newest first. Query: `page` (1), `limit` (6, max 50), `search` | **Employee** | **A10** |
| DELETE | `/jobs/:id` | Delete a job (used by the Postman tests to clean up) | **Admin** | **A10** |
| PUT | `/user/edit` | Update `fullName` and/or `password` | – | A8 |
| DELETE | `/user/delete` | Delete a user by `email` | – | A8 |
| POST | `/user/uploadImage` | Upload one image per user | – | A8 |
| GET | `/user/images` | Company Showcase images | **Employee** | A9 |

**Validation (Assignment 10)**

| Field | Rule |
|-------|------|
| `type` | Required. Exactly `admin` or `employee`. |
| `companyName`, `title` | Required, 2–100 characters (trimmed, repeated spaces collapsed). |
| `description` | Required, 20–2,000 characters. |
| `salary` | Required. Annual salary in USD as a whole number from 1,000 to 10,000,000. `85000`, `"85000"` and `"85,000"` are accepted. |

Example responses:

```jsonc
// GET /users  (admin session)
{ "users": [ { "id": "6b0e…", "fullName": "Admin User", "email": "admin@example.com", "type": "admin",
               "imagePath": null, "createdAt": "…", "updatedAt": "…" } ] }

// GET /jobs?page=1&limit=6  (employee session)
{ "jobs": [ { "id": "6b0e…", "companyName": "Bluepeak Systems", "title": "Cloud Infrastructure Engineer",
              "description": "…", "salary": 135000, "createdAt": "…", "updatedAt": "…" } ],
  "pagination": { "page": 1, "limit": 6, "total": 10, "totalPages": 2 } }

// GET /jobs with an admin session
{ "error": "Access denied. This action is only available to employee accounts." }   // 403
```

---

## Folder structure

```
assignment10_web/
├── README.md
├── docs/screenshots/
│
├── backend/
│   ├── server.js                      # loads .env, connects MongoDB, migrates old users, starts Express
│   ├── scripts/seed.js                # demo admin/employee, sample users, company images, 10 jobs
│   ├── swagger/openapi.yaml           # API docs (v1.2.0)
│   ├── postman/                       # Assignment10 collection (92 requests, 273 assertions) + test files
│   └── src/
│       ├── app.js                     # CORS, JSON, sessions, routes: /user, /users, /create/job, /jobs
│       ├── models/
│       │   ├── User.js                # + type: enum ['admin', 'employee'], required          (A10)
│       │   └── Job.js                 # companyName, title, description, salary, postedBy     (A10)
│       ├── controllers/
│       │   ├── user.controller.js     # create (type), login/session (type), getAllUsers (no passwords)
│       │   └── job.controller.js      # createJob, getJobs (pagination + search), deleteJob   (A10)
│       ├── routes/
│       │   ├── user.routes.js         # /user/*
│       │   ├── users.routes.js        # GET /users (admin)                                     (A10)
│       │   └── job.routes.js          # POST /create/job (admin), GET /jobs (employee)         (A10)
│       ├── middleware/requireAuth.js  # requireAuth + requireRole(...types) -> 401 / 403       (A10)
│       ├── validators/                # user (incl. type), job (body + query), common helpers
│       └── utils/migrations.js        # users without a type -> "employee"                    (A10)
│
└── frontend/src/
    ├── main.jsx                       # <Provider store> + MUI theme + router
    ├── App/App.jsx                    # route table with RequireAuth / RequireRole
    ├── store/                         # Redux store + 6 slices                                 (A10)
    ├── hooks/useForm.js               # connects a form to the forms slice                    (A10)
    ├── constants/navigation.js        # ROLES, PATHS, ADMIN_LINKS, EMPLOYEE_LINKS, getHomePath, canAccessPath
    ├── services/                      # Axios: apiClient, authService, jobService, userService, companyService
    ├── components/
    │   ├── RequireAuth/  RequireRole/ # route guards                                           (A10)
    │   ├── Navbar/  Footer/  Layout/  # role-aware navigation
    │   ├── JobCard/  JobDetailsDialog/  CompanyCard/  PageHeader/
    │   └── LoadingSpinner/  LoadingScreen/  StatusMessage/  AppSnackbar/
    └── pages/
        ├── Employees/  AddJob/        # admin portal                                           (A10)
        ├── Home/  About/  Jobs/  CompanyShowcase/  Contact/   # employee portal
        └── Login/  AccessDenied/  NotFound/
```

Each component and page has its own folder with `Name.jsx` and an `index.js`.

---

## Testing

### Postman / newman (API)

`backend/postman/Assignment10.postman_collection.json`: **92 requests, 273 assertions, all passing**. It contains the
Assignment 8/9 suite (updated for `type`), plus:

- **Create User**: missing type, `"manager"`, `"Admin"` (wrong case) and `true` are rejected with 400. Admin creation succeeds.
- **Login / Session**: responses include `type` (`employee` / `admin`).
- **GET /users**: no user has a `password` field, no bcrypt hash appears anywhere in the response, and every user has
  exactly `id, fullName, email, type, imagePath, createdAt, updatedAt`. The same is checked for `/user/getAll`.
- **Roles & Jobs – Assignment 10**: 401 without a session for `/users`, `/create/job` and `/jobs`. 403 for an employee
  on admin endpoints and for an admin on employee endpoints. Job validation (missing fields, short text, non-numeric,
  out-of-range, negative and decimal salaries). Job created (normalized, `"95,000"` → `95000`). `GET /jobs` is newest
  first with the new job on top; pagination (`page=2&limit=1`), search, empty search, invalid page/limit (400). Clean-up.
- **Delete User**: the deleted admin's session stops working immediately (401).

```bash
cd backend
npm start              # terminal 1
npm run test:postman   # terminal 2
```

Each run uses unique emails and job titles and removes what it creates, so it can be repeated.

### Manual check (browser)

1. Open http://localhost:5173/add-job while logged out. You are redirected to `/login`.
2. Log in as **admin@example.com**. You land on `/add-job` (the page you asked for). The navbar only shows
   *Employees* and *Add Job*.
3. Submit the empty form to see the validation errors, then post a job. You get a success alert and a toast, and the
   form resets.
4. Open **Employees**: every user with name, email and type. Try the search and the Admins / Employees filter.
5. Open http://localhost:5173/jobs. You get **Access denied**, because it's an employee page. Then log out.
6. Log in as **demo.user@example.com**. You land on Home, and the navbar shows the five employee pages.
7. Open **Jobs**. The job you just posted is first. Use the pagination and search, and open *View details*.
8. Open http://localhost:5173/add-job. You get **Access denied**.

---

## Screenshots

| Login | Admin – Add Job (with live preview) |
|-------|-------------------------------------|
| ![Login](docs/screenshots/login.png) | ![Add Job](docs/screenshots/admin-add-job.png) |

| Employee – Home | Employee – Job details |
|-----------------|------------------------|
| ![Home](docs/screenshots/employee-home.png) | ![Job details](docs/screenshots/employee-job-details.png) |

| Access denied (employee opening /add-job) | Mobile navigation |
|-------------------------------------------|-------------------|
| ![Access denied](docs/screenshots/access-denied.png) | ![Mobile](docs/screenshots/mobile.png) |
