import type { TasksApi } from "../api/tasks-api";
import { taskDraftSchema } from "../schemas/task-schema";
import type { Task, TaskDraft } from "../types/task";

export function createTasksService(
  api: TasksApi,
  system: { newId(): string; now(): number },
) {
  async function persist(task: Task) {
    await api.save(task);
    return task;
  }
  return {
    list: api.list,
    remove: api.remove,
    async save(draft: TaskDraft, existing?: Task) {
      const parsed = taskDraftSchema.parse(draft);
      const base = existing ?? {
        id: system.newId(),
        done: false,
        createdAt: system.now(),
      };
      return persist({ ...base, ...parsed });
    },
    toggle: (task: Task) => persist({ ...task, done: !task.done }),
  };
}
export type TasksService = ReturnType<typeof createTasksService>;
