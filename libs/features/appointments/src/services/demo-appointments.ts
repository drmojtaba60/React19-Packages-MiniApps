import { shiftDay, today } from "@roozban/persian-calendar";
import type { Appointment } from "../types/appointment";

import { demoRows } from "../constants/demo-appointments";

export const createDemoAppointments = (): Appointment[] => {
  const currentDate = today();
  return demoRows.map(([title, offset, time, category, message], i) => ({
    id: `demo-${i}`,
    title,
    date: shiftDay(currentDate, offset),
    time,
    category,
    message,
    details: "",
  }));
};
