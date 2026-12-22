import type { BrowserStorage } from "@roozban/browser-storage";
import type { TaskRepository } from "../application/task-repository";
import { isPriority, type Task } from "../domain/task";

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.title === "string" &&
    typeof row.details === "string" &&
    typeof row.done === "boolean" &&
    isPriority(row.priority) &&
    typeof row.createdAt === "number" &&
    Number.isFinite(row.createdAt)
  );
}

export function createIndexedDbTaskRepository(
  storage: BrowserStorage,
): TaskRepository {
  return {
    async list() {
      const records = await storage.list("tasks");
      if (!records.every(isTask))
        throw new Error("Unexpected task record in IndexedDB");
      return records;
    },
    save: (task) => storage.put("tasks", task),
    remove: (id) => storage.remove("tasks", id),
  };
}
