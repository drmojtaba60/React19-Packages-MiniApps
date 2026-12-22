import { createStore } from "zustand/vanilla";
import {
  makeAppointment,
  type Appointment,
  type AppointmentDraft,
} from "../domain/appointment";
import type { AppointmentRepository } from "./appointment-repository";

type Status = "idle" | "loading" | "ready" | "error";
interface AppointmentState {
  items: readonly Appointment[];
  status: Status;
  load(): Promise<void>;
  save(draft: AppointmentDraft, id?: string): Promise<Appointment>;
  remove(id: string): Promise<void>;
}

export function createAppointmentStore(
  repository: AppointmentRepository,
  newId: () => string,
) {
  let inFlight: Promise<void> | undefined;
  return createStore<AppointmentState>()((set, get) => {
    function requireReady() {
      if (get().status !== "ready")
        throw new Error("فهرست قرارها هنوز آماده نیست.");
    }
    return {
      items: [],
      status: "idle",
      load() {
        if (get().status === "ready") return Promise.resolve();
        return (inFlight ??= Promise.resolve().then(async () => {
          set({ status: "loading" });
          try {
            set({ items: await repository.list(), status: "ready" });
          } catch {
            set({ status: "error" });
          } finally {
            inFlight = undefined;
          }
        }));
      },
      async save(draft, id) {
        requireReady();
        if (id && !get().items.some((item) => item.id === id))
          throw new Error("قرار مورد نظر پیدا نشد.");
        const item = makeAppointment(id ?? newId(), draft);
        await repository.save(item);
        set((state) => ({
          items: [...state.items.filter((row) => row.id !== item.id), item],
        }));
        return item;
      },
      async remove(id) {
        requireReady();
        await repository.remove(id);
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },
    };
  });
}
export type AppointmentStore = ReturnType<typeof createAppointmentStore>;
