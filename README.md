# Backend Task: Database Layer with Migrations

An Express API backed by a SQLite database. The schema is built from migration files, and the whole database can be rebuilt from scratch with one command.

Requires Node.js 22.13 or newer. SQLite is built into Node, so there is no database server to install.

## How to run

```
npm install
npm run reset
npm start
```

The server runs at http://localhost:3000

`npm run reset` deletes any old database, applies all migrations and loads sample data.

## Database commands

| Command | What it does |
|---|---|
| `npm run migrate` | Applies any migration files that have not run yet |
| `npm run seed` | Adds sample users (skipped if users already exist) |
| `npm run reset` | Deletes the database, then migrates and seeds from scratch |

## Migrations

SQL files in `migrations/` run in filename order. Each applied file is recorded in a `schema_migrations` table, so it only runs once, and each runs inside a transaction. To change the schema, add a new numbered file instead of editing an old one.

- `001_create_users.sql` creates the `users` table
- `002_add_users_name_index.sql` adds an index on `name`

## Parameterised queries

Every query uses `?` placeholders with values passed separately, for example `db.prepare("SELECT ... WHERE id = ?").get(id)`. User input is never joined into a SQL string, so SQL injection is not possible.

## Routes

| Route | Returns |
|---|---|
| `GET /` | `{ "message": "API is running" }` |
| `GET /health` | `{ "status": "ok" }` |
| `GET /users` | List of users from the database |
| `GET /users/:id` | One user, 404 if missing, 400 if the id is not a number |
| `POST /users` | Creates a user. Body: `{ "name": "Meera", "age": 28 }` |
| `GET /crash` | Test route that triggers a 500 error |

## Validation and errors

`POST /users` is validated with a zod schema, and all errors go through one central handler. Bad input returns 400 with clear details, and 500 errors never expose a stack trace.

## Decisions

- SQLite through Node's built-in `node:sqlite`: a real SQL database with nothing extra to install.
- A small custom migration runner: short enough to read in one sitting, and it shows exactly how migrations are tracked.
- The database file lives in `data/` and is git-ignored. It is rebuilt with `npm run reset`, not committed.