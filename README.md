# Commonplace Library

A full-stack library management app built with React, Vite, Express, JWT authentication, bcrypt password hashing, and a local SQLite database. No separately installed database server is required.

## Requirements

- Node.js 24 or newer (the server uses Node's built-in `node:sqlite` module)
- npm

## Setup

Open two terminals in the project folder.

### 1. Configure and seed the server

```powershell
cd server
Copy-Item .env.example .env
npm install
npm run seed
```

The seed command creates the local database at `server/data/library.db`, adds an administrator, and inserts 15 sample books. It is safe to run again: existing admin/books are not duplicated.

Default administrator:

- Email: `admin@library.local`
- Password: `Admin123!`

Change the local JWT secret and default administrator password before exposing a deployment to other users. The seeded account is for local development.

### 2. Start the API

In the server terminal:

```powershell
npm run dev
```

The API listens at `http://localhost:4000`. Check `http://localhost:4000/api/health` for a health response.

### 3. Start the web app

In a second terminal:

```powershell
cd client
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). Vite proxies `/api` requests to the local API. Register a member account from the sign-in page to try borrowing.

To create a production frontend bundle, run `npm run build` in `client`.

## Configuration

Copy `server/.env.example` to `server/.env`. The settings are:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `4000` | Express API port |
| `CLIENT_URL` | `http://localhost:5173` | Allowed browser origin for CORS |
| `JWT_SECRET` | Example value | Signing secret; set a unique, long random value |
| `DATABASE_FILE` | `./data/library.db` | SQLite file path, relative to the server folder |

The `.env` file and generated database are ignored by Git.

## Features

- Public member registration and sign-in; JWT-protected member/admin operations
- Book catalog search across title, author, and category with pagination
- Admin book create/edit/delete and member list/profile/deactivate/reactivate
- Borrowing for active members, 14-day due dates, overdue indicators, and returns
- Transactional inventory updates; borrowing is blocked when stock is empty or the member already has three active loans
- Admin statistics and member current-loan dashboard
- Three original, multi-chapter financial-literacy books with an in-app reader available while borrowed
- Responsive pages with loading/error states and confirmation before deleting or changing member status

## API overview

All routes are under `/api`; successful payloads use a `data` property, and errors use an `error` message (validation errors also include `details`).

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Create a member account |
| `POST` | `/auth/login` | Public | Sign in and receive a JWT |
| `GET` | `/auth/me` | Authenticated | Get the current account |
| `GET` | `/books` | Public | Search and page through books |
| `GET` | `/books/:id` | Public | Get a book |
| `POST` | `/books` | Admin | Add a book |
| `PUT` | `/books/:id` | Admin | Update a book |
| `DELETE` | `/books/:id` | Admin | Delete a book not referenced by loan history |
| `GET` | `/members` | Admin | List members |
| `GET` | `/members/:id` | Admin | Get member profile and loan history |
| `PATCH` | `/members/:id` | Admin | Activate/deactivate a member |
| `GET` | `/loans` | Authenticated | Get own loans, or all loans as admin |
| `POST` | `/loans` | Member | Borrow a book (`{ "bookId": 1 }`) |
| `GET` | `/loans/:id/read` | Borrower or admin with an active loan | Read an included digital book |
| `POST` | `/loans/:id/return` | Owner or admin | Return a loan |
| `GET` | `/dashboard` | Authenticated | Get role-specific dashboard data |
| `GET` | `/health` | Public | Health check |

## Project layout

```text
client/
  src/components/   Shared navigation, auth, and page states
  src/pages/        Dashboard, catalog, members, loans, and auth screens
server/
  src/controllers/  API handlers
  src/db/           SQLite schema initialization and seed script
  src/middleware/   Auth, validation, and error handling
  src/routes/       REST route definitions
```

## Notes

- Logout removes the browser's JWT; tokens are stateless and expire after seven days.
- Deactivating a member prevents future sign-in and borrowing; an admin can still process the member's existing returns.
- Deleting a book with loan history is rejected by the foreign key so historical loan records remain intact.
