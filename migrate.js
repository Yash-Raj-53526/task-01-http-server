const fs = require("fs");
const path = require("path");
const db = require("./db");

// Remembers which migration files have already run
db.exec(`
  CREATE TABLE IF NOT EXISTS schema_migrations (
    name       TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

const dir = path.join(__dirname, "migrations");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();

const applied = new Set(
  db.prepare("SELECT name FROM schema_migrations").all().map((row) => row.name)
);

for (const file of files) {
  if (applied.has(file)) continue;

  const sql = fs.readFileSync(path.join(dir, file), "utf8");
  db.exec("BEGIN");
  try {
    db.exec(sql);
    db.prepare("INSERT INTO schema_migrations (name) VALUES (?)").run(file);
    db.exec("COMMIT");
    console.log(`Applied ${file}`);
  } catch (err) {
    db.exec("ROLLBACK");
    console.error(`Migration ${file} failed: ${err.message}`);
    process.exit(1);
  }
}

console.log("Migrations up to date");