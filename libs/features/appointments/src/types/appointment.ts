import type { categoryIds } from "../constants/appointments";

export type Category = (typeof categoryIds)[number];
export type Appointment = Readonly<{
  id: string;
  title: string;
  date: string;
  time: string;
  category: Category;
  message: string;
  details: string;
}>;
export type AppointmentDraft = Omit<Appointment, "id">;
