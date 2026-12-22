import { createStore } from "zustand/vanilla";
import { reviseTask, type Task, type TaskDraft } from "../domain/task";
import type { TaskRepository } from "./task-repository";

type Status = "idle" | "loading" | "ready" | "error";
interface TaskState {
  items: readonly Task[];
  status: Status;
  load(): Promise<void>;
  save(draft: TaskDraft, id?: string): Promise<Task>;
  toggle(id: string): Promise<void>;
  remove(id: string): Promise<void>;
}

export function createTaskStore(
  repository: TaskRepository,
  system: { newId(): string; now(): number },
) {
  let inFlight: Promise<void> | undefined;
  return createStore<TaskState>()((set, get) => {
    function requireReady() {
      if (get().status !== "ready")
        throw new Error("فهرست تسک‌ها هنوز آماده نیست.");
    }
    function find(id: string) {
      const item = get().items.find((task) => task.id === id);
      if (!item) throw new Error("تسک مورد نظر پیدا نشد.");
      return item;
    }
    async function persist(task: Task) {
      await repository.save(task);
      set((state) => ({
        items: [...state.items.filter((item) => item.id !== task.id), task],
      }));
    }
    return {
      items: [],
      status: "idle",
      load() {
        if (get().status === "ready") return Promise.resolve();
        return (inFlight ??= Promise.resolve().then(async () => {
          set({ status: "loading" });
          try {
            set({ status: "ready", items: await repository.list() });
          } catch {
            set({ status: "error" });
          } finally {
            inFlight = undefined;
          }
        }));
      },
      async save(draft, id) {
        requireReady();
        const task = reviseTask(
          id
            ? find(id)
            : { id: system.newId(), done: false, createdAt: system.now() },
          draft,
        );
        await persist(task);
        return task;
      },
      async toggle(id) {
        requireReady();
        const task = find(id);
        await persist({ ...task, done: !task.done });
      },
      async remove(id) {
        requireReady();
        await repository.remove(id);
        set((state) => ({
          items: state.items.filter((task) => task.id !== id),
        }));
      },
    };
  });
}
export type TaskStore = ReturnType<typeof createTaskStore>;
