import type { Appointment } from "../domain/appointment";

export interface AppointmentRepository {
  list(): Promise<readonly Appointment[]>;
  save(appointment: Appointment): Promise<void>;
  remove(id: string): Promise<void>;
}
