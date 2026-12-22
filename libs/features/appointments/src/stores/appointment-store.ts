import { createStore } from "zustand/vanilla";
import type { Appointment, AppointmentDraft } from "../types/appointment";
import type { AppointmentsService } from "../services/appointments-service";

type Status = "idle" | "loading" | "ready" | "error";
interface AppointmentState {
  items: readonly Appointment[];
  status: Status;
  load(): Promise<void>;
  save(draft: AppointmentDraft, id?: string): Promise<Appointment>;
  remove(id: string): Promise<void>;
}

export function createAppointmentStore(service: AppointmentsService) {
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
            set({ items: await service.list(), status: "ready" });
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
        const item = await service.save(draft, id);
        set((state) => ({
          items: [...state.items.filter((row) => row.id !== item.id), item],
        }));
        return item;
      },
      async remove(id) {
        requireReady();
        await service.remove(id);
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },
    };
  });
}
export type AppointmentStore = ReturnType<typeof createAppointmentStore>;
