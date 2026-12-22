import type { BrowserStorage } from "@roozban/browser-storage";
import type { AppointmentRepository } from "../application/appointment-repository";
import {
  isAppointmentDate,
  isAppointmentTime,
  isCategory,
  type Appointment,
} from "../domain/appointment";

function isAppointment(value: unknown): value is Appointment {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.title === "string" &&
    typeof row.date === "string" &&
    isAppointmentDate(row.date) &&
    typeof row.time === "string" &&
    isAppointmentTime(row.time) &&
    isCategory(row.category) &&
    typeof row.message === "string" &&
    typeof row.details === "string"
  );
}

export function createIndexedDbAppointmentRepository(
  storage: BrowserStorage,
  initialFixtures?: () => readonly Appointment[],
): AppointmentRepository {
  return {
    async list() {
      if (initialFixtures)
        await storage.seedOnce(
          "appointments",
          "initialized",
          initialFixtures(),
        );
      const records = await storage.list("appointments");
      if (!records.every(isAppointment))
        throw new Error("Unexpected appointment record in IndexedDB");
      return records;
    },
    save: (appointment) => storage.put("appointments", appointment),
    remove: (id) => storage.remove("appointments", id),
  };
}
