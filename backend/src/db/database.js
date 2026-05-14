import initSqlJs from "sql.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.join(__dirname, "../..");

const wasmDir = path.join(backendRoot, "node_modules/sql.js/dist");
const SQL = await initSqlJs({
  locateFile: (file) => path.join(wasmDir, file),
});

const configuredPath = process.env.DATABASE_PATH;
const defaultFilePath = path.join(backendRoot, "data/tasks.db");
const useMemory = configuredPath === ":memory:";

const persistPath = useMemory ? null : configuredPath || defaultFilePath;

let rawDb;

if (useMemory) {
  rawDb = new SQL.Database();
} else {
  const dir = path.dirname(persistPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (fs.existsSync(persistPath)) {
    const fileBuffer = fs.readFileSync(persistPath);
    rawDb = new SQL.Database(fileBuffer);
  } else {
    rawDb = new SQL.Database();
  }
}

rawDb.run(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

function persist() {
  if (!persistPath) return;
  const data = rawDb.export();
  fs.mkdirSync(path.dirname(persistPath), { recursive: true });
  fs.writeFileSync(persistPath, Buffer.from(data));
}

persist();

function bindIfNeeded(stmt, params) {
  if (params && params.length > 0) {
    stmt.bind(params);
  }
}

/**
 * Run a statement with positional placeholders (?).
 * @returns {{ changes: number }}
 */
export function run(sql, params = []) {
  const stmt = rawDb.prepare(sql);
  bindIfNeeded(stmt, params);
  stmt.step();
  const changes = rawDb.getRowsModified();
  stmt.free();
  persist();
  return { changes };
}

export function get(sql, params = []) {
  const stmt = rawDb.prepare(sql);
  bindIfNeeded(stmt, params);
  let row = null;
  if (stmt.step()) {
    row = stmt.getAsObject();
  }
  stmt.free();
  return row;
}

export function all(sql, params = []) {
  const stmt = rawDb.prepare(sql);
  bindIfNeeded(stmt, params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export function exec(sql) {
  rawDb.exec(sql);
  persist();
}

/** Test / legacy helper: mimic better-sqlite3 surface used in tests */
export function getDb() {
  return {
    exec(sql) {
      exec(sql);
    },
  };
}

export function closeDb() {
  // Compatibility only: sql.js keeps one DB handle for the process.
}
