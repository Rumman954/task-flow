import "dotenv/config";
import "./db/database.js";
import express from "express";
import cors from "cors";
import taskRoutes from "./routes/taskRoutes.js";

const app = express();
const port = Number(process.env.PORT) || 3100;

const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
app.use(
  cors({
    origin: frontendOrigin,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/tasks", taskRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Unexpected server error" });
});

if (process.env.NODE_ENV !== "test") {
  const server = app.listen(port, () => {
    console.log(`Task-Flow API listening on http://localhost:${port}`);
  });
  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `\nPort ${port} is already in use.\n` +
          `Fix: edit backend/.env and set PORT to a free port (e.g. 3101), ` +
          `and set the same URL in frontend/vite.config.js proxy target.\n` +
          `Or stop the other process using that port (often another Node server).\n`
      );
    } else {
      console.error(err);
    }
    process.exit(1);
  });
}

export default app;
