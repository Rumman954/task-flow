import { Router } from "express";
import {
  getTasks,
  postTask,
  putTask,
  patchToggleTask,
  deleteTaskById,
} from "../controllers/taskController.js";

const router = Router();

router.get("/", getTasks);
router.post("/", postTask);
router.put("/:id", putTask);
router.patch("/:id/toggle", patchToggleTask);
router.delete("/:id", deleteTaskById);

export default router;
