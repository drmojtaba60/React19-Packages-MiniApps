import { createStore } from "zustand/vanilla";
import type { Task, TaskDraft } from "../types/task";
import type { TasksService } from "../services/tasks-service";

type Status = "idle" | "loading" | "ready" | "error";
interface TaskState {
  items: readonly Task[];
  status: Status;
  load(): Promise<void>;
  save(draft: TaskDraft, id?: string): Promise<Task>;
  toggle(id: string): Promise<void>;
  remove(id: string): Promise<void>;
}

export function createTaskStore(service: TasksService) {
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
    function publish(task: Task) {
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
            set({ status: "ready", items: await service.list() });
          } catch {
            set({ status: "error" });
          } finally {
            inFlight = undefined;
          }
        }));
      },
      async save(draft, id) {
        requireReady();
        const task = await service.save(draft, id ? find(id) : undefined);
        publish(task);
        return task;
      },
      async toggle(id) {
        requireReady();
        const task = find(id);
        publish(await service.toggle(task));
      },
      async remove(id) {
        requireReady();
        await service.remove(id);
        set((state) => ({
          items: state.items.filter((task) => task.id !== id),
        }));
      },
    };
  });
}
export type TaskStore = ReturnType<typeof createTaskStore>;
