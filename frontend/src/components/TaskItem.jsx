import { useState } from "react";

function formatDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function TaskItem({ task, onToggle, onDelete, onSaveEdit }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [localError, setLocalError] = useState("");

  const isCompleted = task.status === "completed";

  function openEdit() {
    setTitle(task.title);
    setDescription(task.description || "");
    setLocalError("");
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
    setLocalError("");
  }

  async function saveEdit(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setLocalError("Title cannot be empty.");
      return;
    }
    setLocalError("");
    try {
      await onSaveEdit(task.id, {
        title: trimmed,
        description: description.trim() || null,
      });
      setEditing(false);
    } catch (err) {
      setLocalError(err.message || "Could not save changes.");
    }
  }

  return (
    <article
      className={`task-card ${isCompleted ? "task-card--completed" : ""}`}
    >
      {editing ? (
        <form className="task-edit" onSubmit={saveEdit}>
          <label className="field">
            <span className="field__label">Title</span>
            <input
              className="field__input"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (localError) setLocalError("");
              }}
            />
          </label>
          <label className="field">
            <span className="field__label">Description</span>
            <textarea
              className="field__input field__input--multiline"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </label>
          {localError ? (
            <p className="form-error" role="alert">
              {localError}
            </p>
          ) : null}
          <div className="task-edit__actions">
            <button type="submit" className="btn btn--primary btn--small">
              Save
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--small"
              onClick={cancelEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <header className="task-card__header">
            <label className="task-card__toggle">
              <input
                type="checkbox"
                checked={isCompleted}
                onChange={() => onToggle(task.id)}
                aria-label={
                  isCompleted ? "Mark as pending" : "Mark as completed"
                }
              />
              <span className="task-card__title">{task.title}</span>
            </label>
            <span
              className={`badge ${isCompleted ? "badge--done" : "badge--open"}`}
            >
              {isCompleted ? "Completed" : "Pending"}
            </span>
          </header>
          {task.description ? (
            <p className="task-card__description">{task.description}</p>
          ) : (
            <p className="task-card__description task-card__description--muted">
              No description
            </p>
          )}
          <p className="task-card__meta">
            <span>Created</span> {formatDate(task.createdAt)}
          </p>
          <div className="task-card__actions">
            <button
              type="button"
              className="btn btn--ghost btn--small"
              onClick={openEdit}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn--danger btn--small"
              onClick={() => onDelete(task)}
            >
              Delete
            </button>
          </div>
        </>
      )}
    </article>
  );
}
