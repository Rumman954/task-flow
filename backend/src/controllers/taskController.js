import {
  listTasks,
  getTaskById,
  createTask,
  updateTask,
  toggleTaskStatus,
  deleteTask,
} from "../models/taskModel.js";

function badRequest(res, message) {
  return res.status(400).json({ error: message });
}

function taskNotFound(res, id) {
  return res.status(404).json({
    error:
      `No task with id ${id}. ` +
      "Call GET /api/tasks to see which ids exist, or POST /api/tasks to create a task first.",
  });
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function getTasks(_req, res) {
  try {
    const tasks = listTasks();
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load tasks" });
  }
}

export function postTask(req, res) {
  try {
    const { title, description } = req.body ?? {};
    if (!isNonEmptyString(title)) {
      return badRequest(
        res,
        "Title is required and cannot be empty. " +
          "In Postman open the Body tab (not Params), choose raw and JSON, " +
          'then send e.g. {"title":"Buy milk","description":"optional"}.'
      );
    }
    const normalizedDescription =
      description === undefined || description === null
        ? null
        : String(description).trim() || null;

    const task = createTask({
      title: title.trim(),
      description: normalizedDescription,
    });
    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create task" });
  }
}

export function putTask(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return badRequest(res, "Invalid task id");
    }

    const existing = getTaskById(id);
    if (!existing) {
      return taskNotFound(res, id);
    }

    const { title, description, status } = req.body ?? {};
    const hasAny =
      title !== undefined ||
      description !== undefined ||
      status !== undefined;

    if (!hasAny) {
      return badRequest(res, "Provide at least one of title, description, status");
    }

    if (title !== undefined && !isNonEmptyString(title)) {
      return badRequest(res, "Title cannot be empty");
    }

    if (
      status !== undefined &&
      status !== "pending" &&
      status !== "completed"
    ) {
      return badRequest(res, "Status must be pending or completed");
    }

    const task = updateTask(id, {
      title: title !== undefined ? title.trim() : undefined,
      description:
        description !== undefined
          ? description === null
            ? null
            : String(description)
          : undefined,
      status,
    });

    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update task" });
  }
}

export function patchToggleTask(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return badRequest(res, "Invalid task id");
    }

    const task = toggleTaskStatus(id);
    if (!task) {
      return taskNotFound(res, id);
    }
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to toggle task" });
  }
}

export function deleteTaskById(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return badRequest(res, "Invalid task id");
    }

    const existing = getTaskById(id);
    if (!existing) {
      return taskNotFound(res, id);
    }

    deleteTask(id);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete task" });
  }
}
