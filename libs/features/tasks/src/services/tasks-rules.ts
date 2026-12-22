import type { Task, TaskFilter } from "../types/task";

export function selectTasks(
  tasks: readonly Task[],
  filter: TaskFilter,
): Task[] {
  return tasks
    .filter((task) => filter === "all" || task.done === (filter === "done"))
    .sort((a, b) => b.createdAt - a.createdAt || a.id.localeCompare(b.id));
}
