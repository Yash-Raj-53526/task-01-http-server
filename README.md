# Backend Task: Validation and Error Handling

An Express API with schema validation (zod) and one central error handler.

## How to run

```
npm install
node server.js
```

Runs at http://localhost:3000

## Routes

| Route | Returns |
|---|---|
| `GET /` | `{ "message": "API is running" }` |
| `GET /health` | `{ "status": "ok" }` |
| `GET /users` | List of users |
| `GET /users/:id` | One user, or 404 |
| `POST /users` | Creates a user. Body: `{ "name": "Meera", "age": 28 }` |
| `GET /crash` | Test route that triggers a 500 error |

## Validation

`POST /users` is checked with a zod schema: `name` must be a string of at least 2 characters, and `age` must be a whole number from 1 to 120. Bad input returns 400 with a list of problems:

```json
{ "error": "Validation failed", "details": [{ "field": "name", "message": "name must be at least 2 characters" }] }
```

## Error handling

All errors go through one handler at the end of `server.js`:
- Bad JSON in the body returns 400
- Validation errors return 400
- Unknown routes and missing users return 404
- Unexpected errors return 500 with a generic message. The stack trace is logged in the server terminal only, never sent to the client.

## Decisions

- zod keeps the validation rules in one readable schema.
- Errors use a small `HttpError` class so any route can pass a status code to the central handler.
