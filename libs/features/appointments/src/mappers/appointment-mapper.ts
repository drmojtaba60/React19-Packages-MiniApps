import { appointmentRecordSchema } from "../schemas/appointment-schema";
import type { Appointment } from "../types/appointment";

export const appointmentFromRecord = (row: unknown): Appointment =>
  appointmentRecordSchema.parse(row);
export const appointmentToRecord = (appointment: Appointment) =>
  appointmentRecordSchema.parse(appointment);
