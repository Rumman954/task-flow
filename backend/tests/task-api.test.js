import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

process.env.NODE_ENV = "test";
process.env.DATABASE_PATH = ":memory:";

const { default: app } = await import("../src/app.js");
const { getDb } = await import("../src/db/database.js");

function resetTasks() {
  getDb().exec("DELETE FROM tasks");
}

describe("POST /api/tasks", () => {
  beforeEach(() => {
    resetTasks();
  });

  it("returns 400 when title is missing", async () => {
    const res = await request(app).post("/api/tasks").send({});
    assert.equal(res.status, 400);
    assert.ok(typeof res.body.error === "string");
  });

  it("returns 400 when title is only whitespace", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "   " });
    assert.equal(res.status, 400);
  });

  it("returns 201 and creates a task with pending status", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send({ title: "Write README", description: "Clear steps" });
    assert.equal(res.status, 201);
    assert.equal(res.body.title, "Write README");
    assert.equal(res.body.description, "Clear steps");
    assert.equal(res.body.status, "pending");
    assert.ok(res.body.createdAt);
  });
});
