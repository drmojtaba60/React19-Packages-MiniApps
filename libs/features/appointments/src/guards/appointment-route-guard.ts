import { appointmentDateSchema } from "../schemas/appointment-schema";

export function readAppointmentDate(
  params: URLSearchParams,
): string | undefined {
  const result = appointmentDateSchema.safeParse(params.get("date"));
  if (!result.success) return undefined;
  // Keep external deep links within the supported calendar-navigation window.
  const year = Number(result.data.slice(0, 4));
  return year >= 1800 && year <= 2300 ? result.data : undefined;
}
