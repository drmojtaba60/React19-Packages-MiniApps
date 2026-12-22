import { taskRecordSchema } from "../schemas/task-schema";
import type { Task } from "../types/task";

export const taskFromRecord = (row: unknown): Task =>
  taskRecordSchema.parse(row);
export const taskToRecord = (task: Task) => taskRecordSchema.parse(task);
