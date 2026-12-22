import type { Appointment } from "../types/appointment";

export const byTime = (a: Appointment, b: Appointment) =>
  a.time.localeCompare(b.time) || a.id.localeCompare(b.id);
