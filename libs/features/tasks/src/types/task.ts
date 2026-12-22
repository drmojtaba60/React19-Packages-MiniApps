import type { taskFilters, taskPriorities } from "../constants/tasks";

export type TaskPriority = (typeof taskPriorities)[number];
export type TaskFilter = keyof typeof taskFilters;
export type Task = Readonly<{
  id: string;
  title: string;
  details: string;
  done: boolean;
  priority: TaskPriority;
  createdAt: number;
}>;
export type TaskDraft = Pick<Task, "title" | "details" | "priority">;
