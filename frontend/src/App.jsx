import { useCallback, useEffect, useMemo, useState } from "react";
import { TaskForm } from "./components/TaskForm.jsx";
import { TaskItem } from "./components/TaskItem.jsx";
import { TaskFilter } from "./components/TaskFilter.jsx";
import { ThemeToggle } from "./components/ThemeToggle.jsx";
import * as api from "./services/taskApi.js";

const THEME_KEY = "task-flow-theme";

function readStoredTheme() {
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (v === "light" || v === "dark") return v;
  } catch {
    /* ignore */
  }
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getInitialTheme() {
  const t = readStoredTheme();
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = t;
  }
  return t;
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  function toggleTheme() {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }

  const loadTasks = useCallback(async () => {
    setLoadError("");
    try {
      const data = await api.fetchTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (e) {
      setLoadError(e.message || "Could not load tasks.");
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const visibleTasks = useMemo(() => {
    if (filter === "pending") {
      return tasks.filter((t) => t.status === "pending");
    }
    if (filter === "completed") {
      return tasks.filter((t) => t.status === "completed");
    }
    return tasks;
  }, [tasks, filter]);

  async function handleCreate(payload, { onSuccess } = {}) {
    setBusy(true);
    try {
      await api.createTask(payload);
      await loadTasks();
      onSuccess?.();
    } catch (e) {
      throw new Error(e.message || "Could not create task.");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggle(id) {
    try {
      await api.toggleTask(id);
      await loadTasks();
    } catch (e) {
      alert(e.message || "Could not update task.");
    }
  }

  async function handleDelete(task) {
    const ok = window.confirm(
      `Delete “${task.title}”? This cannot be undone.`
    );
    if (!ok) return;
    try {
      await api.deleteTask(task.id);
      await loadTasks();
    } catch (e) {
      alert(e.message || "Could not delete task.");
    }
  }

  async function handleSaveEdit(id, body) {
    await api.updateTask(id, body);
    await loadTasks();
  }

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__header-inner">
          <div className="app__brand">
            <span className="app__logo" aria-hidden="true" />
            <div>
              <h1 className="app__title">Task-Flow</h1>
              <p className="app__tagline">Your personal task manager</p>
            </div>
          </div>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>

      <main className="app__main">
        <div className="layout">
          <section className="layout__sidebar">
            <TaskForm
              onSubmit={handleCreate}
              submitting={busy}
              submitLabel={busy ? "Saving…" : "Add task"}
            />
          </section>
          <section className="layout__content">
            <div className="toolbar">
              <h2 className="section-title">Your tasks</h2>
              <TaskFilter value={filter} onChange={setFilter} />
            </div>
            {loadError ? (
              <p className="banner banner--error" role="alert">
                {loadError}
              </p>
            ) : null}
            {visibleTasks.length === 0 ? (
              <p className="empty-state">
                {tasks.length === 0
                  ? "No tasks yet. Add one on the left."
                  : "No tasks match this filter."}
              </p>
            ) : (
              <ul className="task-list">
                {visibleTasks.map((task) => (
                  <li key={task.id} className="task-list__item">
                    <TaskItem
                      task={task}
                      onToggle={handleToggle}
                      onDelete={handleDelete}
                      onSaveEdit={handleSaveEdit}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>

      <footer className="app__footer">
        <p>Task-Flow — data is stored in SQLite via the REST API.</p>
      </footer>
    </div>
  );
}
