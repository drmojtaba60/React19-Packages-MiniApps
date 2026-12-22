import type { AppointmentsApi } from "../api/appointments-api";
import { appointmentDraftSchema } from "../schemas/appointment-schema";
import type { AppointmentDraft } from "../types/appointment";

export function createAppointmentsService(
  api: AppointmentsApi,
  newId: () => string,
) {
  return {
    list: api.list,
    remove: api.remove,
    async save(draft: AppointmentDraft, id?: string) {
      const parsed = appointmentDraftSchema.parse(draft);
      const appointment = { id: id ?? newId(), ...parsed };
      await api.save(appointment);
      return appointment;
    },
  };
}
export type AppointmentsService = ReturnType<typeof createAppointmentsService>;
