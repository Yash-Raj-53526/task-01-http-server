const fs = require("fs");
const path = require("path");

const dbPath = process.env.DB_PATH || path.join(__dirname, "data", "app.db");
fs.rmSync(dbPath, { force: true });
console.log("Old database deleted");

require("./migrate");
require("./seed");