import type { BrowserStorage } from "@roozban/browser-storage";
import { createAppointmentsApi } from "./api/appointments-api";
import { createAppointmentsRoute } from "./router/appointments-route";
import { createAppointmentsService } from "./services/appointments-service";
import { createAppointmentStore } from "./stores/appointment-store";
import { createDemoAppointments } from "./services/demo-appointments";

export type { Appointment } from "./types/appointment";
export function createAppointmentsFeature(options: {
  storage: BrowserStorage;
  newId: () => string;
  demo?: boolean;
}) {
  const api = createAppointmentsApi(
    options.storage,
    options.demo ? createDemoAppointments : undefined,
  );
  const service = createAppointmentsService(api, options.newId);
  return createAppointmentsRoute(createAppointmentStore(service));
}
