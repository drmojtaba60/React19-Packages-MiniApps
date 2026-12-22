import type { BrowserStorage } from "@roozban/browser-storage";
import {
  appointmentFromRecord,
  appointmentToRecord,
} from "../mappers/appointment-mapper";
import type { Appointment } from "../types/appointment";

export function createAppointmentsApi(
  storage: BrowserStorage,
  initialFixtures?: () => readonly Appointment[],
) {
  return {
    async list() {
      if (initialFixtures)
        await storage.seedOnce(
          "appointments",
          "initialized",
          initialFixtures().map(appointmentToRecord),
        );
      return (await storage.list("appointments")).map(appointmentFromRecord);
    },
    save: (appointment: Appointment) =>
      storage.put("appointments", appointmentToRecord(appointment)),
    remove: (id: string) => storage.remove("appointments", id),
  };
}
export type AppointmentsApi = ReturnType<typeof createAppointmentsApi>;
