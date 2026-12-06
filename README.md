# StoreRate: Store Rating Platform

A web app where users rate stores from 1 to 5. One login serves three roles (System Administrator, Normal User, Store Owner), and each role sees different screens.

**Stack:** Express 5 (Node.js) · PostgreSQL · React 19 (Vite) · JWT auth · Zod validation

**UI:** sidebar dashboard layout, light and dark themes (toggle in the sidebar, remembered per browser), self-hosted fonts (Plus Jakarta Sans, JetBrains Mono for numbers, Fraunces for the brand). All colours are CSS variables at the top of `frontend/src/index.css`, so the whole palette can be changed in one place.

---

## 1. Running it

**You need:** Node.js 18+ and PostgreSQL 13+ running locally.

```bash
# 1. Create the database
createdb store_ratings          # or in psql: CREATE DATABASE store_ratings;

# 2. Backend
cd backend
cp .env.example .env            # then edit DATABASE_URL and JWT_SECRET
npm install
npm run db:init                 # creates tables + the first admin
npm run db:seed                 # optional: sample stores, owners, users, ratings
npm run dev                     # API on http://localhost:5000

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev                     # app on http://localhost:5173
```

**Logins**

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | Admin@123 |
| Store owner (after seeding) | meera.owner@example.com | Demo@1234 |
| Normal user (after seeding) | priya@example.com | Demo@1234 |

To check the whole API at once, run `npm run test:api` in `backend/` while the server is running. It runs 51 checks covering validation, role permissions, ratings, sorting and filtering.

Note: login and signup allow 50 attempts per 15 minutes per IP. Restart the server to reset the limit if you run the test script many times.

---

## 2. How it fits together

Think of a restaurant. The **React app** is the dining room, where customers see the menu and place orders. The **Express API** is the kitchen pass: it checks each order is valid and that the customer is allowed to order it. **PostgreSQL** is the pantry, where everything is stored.

```
Browser (React)  ──HTTP + JWT──▶  Express API  ──SQL──▶  PostgreSQL
   pages, forms                 routes → middleware          users
   client-side checks             → controller → service     stores
                                                             ratings
```

### What happens on a request

Example: a normal user submits 4 stars for store 7.

1. React calls `PUT /api/stores/7/rating` with `{ "rating": 4 }` and the header `Authorization: Bearer <token>`.
2. **`authenticate`** verifies the JWT and sets `req.user = { id, role }`.
3. **`authorize('USER')`** rejects anyone who isn't a normal user (403).
4. **`validate(ratingSchema)`** checks that the rating is a whole number from 1 to 5 (400 if not).
5. The **controller** calls the **service**, which runs one SQL statement:
   `INSERT ... ON CONFLICT (user_id, store_id) DO UPDATE`.
   That single query covers both "submit" and "modify".
6. The response carries the new average, and React updates that one table row.

### Folder map

```
backend/src
├── config/        env vars, database pool
├── db/            schema.sql, init.js (tables + admin), seed-demo.js
├── middleware/    authenticate/authorize, validate, error handler
├── validators/    all Zod schemas (the form rules live here)
├── routes/        URL → middleware chain → controller
├── controllers/   read request, call service, send response
├── services/      SQL and business rules
└── utils/         safe filter/sort builder, HttpError

frontend/src
├── api/client.js       fetch wrapper (token, errors, auto-logout on 401)
├── context/            logged-in user state
├── hooks/              useForm, useList (fetch + filter + sort), useDebounce, useTheme
├── components/         SortableTable, FormField, Stars, Layout (sidebar), AuthShell,
│                       ThemeToggle, Icons (inline SVG), route guards
├── pages/              admin/, user/, owner/, Login, Signup, ChangePassword
└── utils/validators.js same rules as the backend, for instant feedback
```

---

## 3. Database design

```
users ──< ratings >── stores
  │                     │
  └──── owner_id ───────┘   (a store owner is a user with role OWNER)
```

| Table | Key points |
|---|---|
| `users` | `role` is a Postgres ENUM (`ADMIN`, `USER`, `OWNER`). Unique index on `LOWER(email)`, so `A@x.com` and `a@x.com` can't both register. A CHECK constraint enforces name length 20–60. |
| `stores` | `owner_id` → `users.id`, UNIQUE (one store per owner), `ON DELETE SET NULL`. |
| `ratings` | `UNIQUE(user_id, store_id)`: one rating per user per store. `CHECK (rating BETWEEN 1 AND 5)`. Cascades on delete. Indexed on `store_id` for fast averages. |

Choices worth knowing:

- **Averages are computed, not stored.** `AVG(rating)` is computed in the query, so it can never go out of sync. At very large scale you'd cache it in a `stores.avg_rating` column, updated by a trigger.
- **The database enforces the rules too.** Even if someone bypasses the API, Postgres rejects a rating of 6 or a duplicate email.
- **`updated_at` triggers** keep timestamps correct without relying on application code.

---

## 4. API reference

All responses are JSON. Validation errors return `400 { message, fields: { fieldName: "error" } }`.

| Method | Path | Role | Purpose |
|---|---|---|---|
| POST | `/api/auth/signup` | public | Register (always creates a normal USER) |
| POST | `/api/auth/login` | public | Returns `{ token, user }` |
| GET | `/api/auth/me` | any | Current user (restores session on page reload) |
| PATCH | `/api/auth/password` | any | `{ currentPassword, newPassword }` |
| GET | `/api/admin/dashboard` | ADMIN | Total users / stores / ratings |
| GET | `/api/admin/users` | ADMIN | Filters: `name, email, address, role` · Sort: `sortBy, order` |
| POST | `/api/admin/users` | ADMIN | Create a user with any role |
| GET | `/api/admin/users/:id` | ADMIN | Details; owners include their store's rating |
| GET | `/api/admin/stores` | ADMIN | Filters: `name, email, address` · Sort incl. `rating` |
| POST | `/api/admin/stores` | ADMIN | `{ name, email, address, ownerId? }` |
| GET | `/api/admin/owners/available` | ADMIN | Owners without a store (for the dropdown) |
| GET | `/api/stores` | USER | Search `name`, `address`; includes overall + your rating |
| PUT | `/api/stores/:id/rating` | USER | Submit or update (`201` first time, `200` on update) |
| GET | `/api/owner/dashboard` | OWNER | Store, average rating, list of raters (sortable) |

---

## 5. Best practices followed (useful for the interview)

**Security**
- Passwords hashed with bcrypt; the hash never leaves the server.
- Every SQL value is a parameter (`$1`). Sort columns come from a whitelist, because column names can't be parameters. That closes the SQL-injection route through `?sortBy=`.
- Role checks happen on the **server** for every route. The React route guards only hide screens.
- A wrong email and a wrong password get the same message and take the same time, so attackers can't find out which emails are registered.
- Rate limiting on login/signup, `helmet` security headers, CORS restricted to the frontend origin, 100 KB body limit.
- Public signup ignores any `role` field, so nobody can sign themselves up as admin.

**Code structure**
- Routes → controllers → services: HTTP handling and SQL are kept apart, so either side can change without touching the other.
- One central error handler, with consistent error shapes the frontend maps back onto form fields.
- Validation in two layers: the frontend for instant feedback, the backend (Zod) as the authority.

**Frontend**
- Sorting and filtering happen in SQL, not in the browser, so the app stays fast as data grows.
- Filter inputs are debounced (300 ms) so typing doesn't fire a request per keystroke.
- Accessible: labelled inputs, `aria-invalid`, sortable headers are real buttons with `aria-sort`, and the star picker is a radio group (works with the keyboard).
- Responsive: on phones, tables turn into stacked cards.

---

## 6. Interpretations and possible extensions

The spec leaves a few things open. These are the choices made here, so you can explain them:

- **Name rule (20–60 chars) is also applied to store names**, since the spec lists it under general form validations. Change `nameField` for stores in `validators/schemas.js` if you want shorter names allowed.
- **Store owners are created by the admin** (role "Store owner" in Add User), then linked to a store. Each owner has one store.
- **Changing a password requires the current one**, which is standard practice.
- **"List of normal and admin users"** shows all roles, with a role filter, so owners are visible too.

Easy next steps if asked "what would you add?": pagination on lists, edit/delete for users and stores, refresh tokens or httpOnly cookies instead of `localStorage`, automated tests with Jest + Supertest, Docker Compose for one-command setup.
