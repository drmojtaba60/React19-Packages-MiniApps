import "fake-indexeddb/auto";
import { deleteDB, openDB } from "idb";
import { expect, it } from "vitest";
import { createBrowserStorage } from "@roozban/browser-storage";
import { createTasksApi } from "../api/tasks-api";
import { readTaskFilter } from "../guards/task-route-guard";
import type { Task } from "../types/task";

it("reads a v1 task, updates it and reloads the same data", async () => {
  const name = "roozban-tasks-v1-test";
  const task: Task = {
    id: "old",
    title: "تسک",
    details: "",
    done: true,
    priority: "normal",
    createdAt: 123,
  };
  const storage = createBrowserStorage(name);
  try {
    const old = await openDB(name, 1, {
      upgrade(db) {
        db.createObjectStore("appointments", { keyPath: "id" });
        db.createObjectStore("tasks", { keyPath: "id" });
        db.createObjectStore("meta");
      },
    });
    await old.put("tasks", task);
    old.close();
    const api = createTasksApi(storage);
    expect(await api.list()).toEqual([task]);
    await api.save({ ...task, done: false });
    await storage.close();
    expect(await api.list()).toEqual([{ ...task, done: false }]);
  } finally {
    await storage.close();
    await deleteDB(name);
  }
});
it("falls back to the default filter for invalid route input", () => {
  expect(readTaskFilter(new URLSearchParams("filter=done"))).toBe("done");
  expect(readTaskFilter(new URLSearchParams("filter=toString"))).toBe("all");
  expect(readTaskFilter(new URLSearchParams())).toBe("all");
});
