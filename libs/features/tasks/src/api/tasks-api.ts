import type { BrowserStorage } from "@roozban/browser-storage";
import { taskFromRecord, taskToRecord } from "../mappers/task-mapper";
import type { Task } from "../types/task";

export function createTasksApi(storage: BrowserStorage) {
  return {
    async list() {
      return (await storage.list("tasks")).map(taskFromRecord);
    },
    save: (task: Task) => storage.put("tasks", taskToRecord(task)),
    remove: (id: string) => storage.remove("tasks", id),
  };
}
export type TasksApi = ReturnType<typeof createTasksApi>;
