const db = require("./db");

const { count } = db.prepare("SELECT COUNT(*) AS count FROM users").get();

if (count > 0) {
  console.log("Users already exist, skipping seed");
} else {
  const insert = db.prepare("INSERT INTO users (name, age) VALUES (?, ?)");
  insert.run("Asha", 25);
  insert.run("Ravi", 30);
  insert.run("Meera", 28);
  console.log("Seeded 3 users");
}