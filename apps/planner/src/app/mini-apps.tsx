import type { ComponentType } from "react";
import { CalendarDays, ListTodo, type LucideIcon } from "lucide-react";
import { Appointments } from "@roozban/appointments";
import { Tasks } from "@roozban/tasks";
import { appointmentStore, taskStore } from "./runtime";

type StorageStatus = "idle" | "loading" | "ready" | "error";
interface MiniApp {
  readonly id: string;
  readonly label: string;
  readonly icon: LucideIcon;
  readonly Page: ComponentType;
  readonly getStatus: () => StorageStatus;
  readonly subscribe: (listener: () => void) => () => void;
}

const appointments: MiniApp = {
  id: "appointments",
  label: "قرارهای ملاقات",
  icon: CalendarDays,
  Page: () => <Appointments store={appointmentStore} />,
  getStatus: () => appointmentStore.getState().status,
  subscribe: appointmentStore.subscribe,
};
const tasks: MiniApp = {
  id: "tasks",
  label: "تسک‌های شخصی",
  icon: ListTodo,
  Page: () => <Tasks store={taskStore} />,
  getStatus: () => taskStore.getState().status,
  subscribe: taskStore.subscribe,
};

export const miniApps: readonly MiniApp[] = [appointments, tasks];
export const defaultMiniApp = appointments;
export function findMiniApp(hash: string) {
  return miniApps.find((app) => `#${app.id}` === hash) ?? defaultMiniApp;
}
