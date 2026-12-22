import type { Task } from "../domain/task";

export interface TaskRepository {
  list(): Promise<readonly Task[]>;
  save(task: Task): Promise<void>;
  remove(id: string): Promise<void>;
}
