const express = require("express");
const { z } = require("zod");
const db = require("./db");

const app = express();
app.use(express.json());

// An error that carries an HTTP status code
class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Schema: what a valid new user looks like
const createUserSchema = z.object({
  name: z.string().min(2, "name must be at least 2 characters"),
  age: z.number().int().min(1).max(120),
});

// Middleware that checks req.body against a schema
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({
      field: i.path.join("."),
      message: i.message,
    }));
    return next(new HttpError(400, "Validation failed", details));
  }
  req.body = result.data;
  next();
};

// Routes
app.get("/", (req, res) => res.json({ message: "API is running" }));
app.get("/health", (req, res) => res.json({ status: "ok" }));

app.get("/users", (req, res) => {
  const users = db.prepare("SELECT id, name, age FROM users ORDER BY id").all();
  res.json(users);
});

app.get("/users/:id", (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return next(new HttpError(400, "id must be a whole number"));
  }
  const user = db.prepare("SELECT id, name, age FROM users WHERE id = ?").get(id);
  if (!user) return next(new HttpError(404, "User not found"));
  res.json(user);
});

app.post("/users", validate(createUserSchema), (req, res) => {
  const { name, age } = req.body;
  const result = db
    .prepare("INSERT INTO users (name, age) VALUES (?, ?)")
    .run(name, age);
  res.status(201).json({ id: Number(result.lastInsertRowid), name, age });
});

// Test route: always fails, to prove 500 errors hide the stack trace
app.get("/crash", () => {
  throw new Error("Something broke");
});

// 404 handler: passes unknown routes to the error handler
app.use((req, res, next) => next(new HttpError(404, "Route not found")));

// ONE central error handler: must be last and must have 4 parameters
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }
  const status = err.status || 500;
  if (status === 500) console.error(err); // full error stays in the terminal only
  const body = {
    error: status === 500 ? "Internal server error" : err.message,
  };
  if (err.details) body.details = err.details;
  res.status(status).json(body);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Listening on ${PORT}`));