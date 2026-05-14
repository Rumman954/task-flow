import { all, get, run } from "../db/database.js";

function nowIso() {
  return new Date().toISOString();
}

function mapRow(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    title: row.title,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listTasks() {
  const rows = all(
    `SELECT id, title, description, status, created_at, updated_at
     FROM tasks
     ORDER BY datetime(created_at) DESC`
  );
  return rows.map(mapRow);
}

export function getTaskById(id) {
  const row = get(
    `SELECT id, title, description, status, created_at, updated_at
     FROM tasks WHERE id = ?`,
    [id]
  );
  return mapRow(row);
}

export function createTask({ title, description }) {
  const ts = nowIso();
  run(
    `INSERT INTO tasks (title, description, status, created_at, updated_at)
     VALUES (?, ?, 'pending', ?, ?)`,
    [title, description ?? null, ts, ts]
  );
  const idRow = get("SELECT last_insert_rowid() AS id", []);
  return getTaskById(Number(idRow.id));
}

export function updateTask(id, { title, description, status }) {
  const existing = getTaskById(id);
  if (!existing) return null;

  const next = {
    title: title !== undefined ? title : existing.title,
    description:
      description !== undefined ? description : existing.description,
    status: status !== undefined ? status : existing.status,
    updatedAt: nowIso(),
  };

  run(
    `UPDATE tasks
     SET title = ?, description = ?, status = ?, updated_at = ?
     WHERE id = ?`,
    [next.title, next.description, next.status, next.updatedAt, id]
  );

  return getTaskById(id);
}

export function toggleTaskStatus(id) {
  const existing = getTaskById(id);
  if (!existing) return null;

  const nextStatus =
    existing.status === "completed" ? "pending" : "completed";
  return updateTask(id, { status: nextStatus });
}

export function deleteTask(id) {
  const { changes } = run(`DELETE FROM tasks WHERE id = ?`, [id]);
  return changes > 0;
}
