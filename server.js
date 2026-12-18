const express = require("express");
const app = express();

const users = [{ id: 1, name: "Asha" }, { id: 2, name: "Ravi" }];

app.get("/", (req, res) => res.json({ message: "API is running" }));
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.get("/users", (req, res) => res.json(users));
app.get("/users/:id", (req, res) => {
  const user = users.find((u) => u.id === Number(req.params.id));
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

// 404 handler: must come after all routes
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Listening on ${PORT}`));