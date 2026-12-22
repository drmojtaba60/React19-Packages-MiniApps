import { useState } from "react";
import {
  fromKey,
  jalali,
  jalaaliMonthLength,
  shiftDay,
  toKey,
} from "@roozban/persian-calendar";
import { byTime } from "../services/appointments-rules";
import type { Appointment } from "../types/appointment";

export function getMonthGrid(year: number, month: number) {
  const first = toKey(year, month, 1);
  const length = jalaaliMonthLength(year, month);
  const last = shiftDay(first, length - 1);
  const lead = (fromKey(first).getDay() + 1) % 7;
  const count = Math.max(35, Math.ceil((lead + length) / 7) * 7);
  return {
    first,
    last,
    dates: Array.from({ length: count }, (_, i) => shiftDay(first, i - lead)),
  };
}

export function useCalendar(
  now: string,
  appointments: readonly Appointment[],
  initialDate = now,
) {
  const [selected, setSelected] = useState(initialDate);
  const [view, setView] = useState(() => jalali(initialDate));
  const month = getMonthGrid(view.jy, view.jm);
  const byDate = new Map<string, Appointment[]>();
  for (const appointment of appointments) {
    const day = byDate.get(appointment.date) ?? [];
    day.push(appointment);
    byDate.set(appointment.date, day);
  }
  function selectDate(date: string) {
    setSelected(date);
    setView(jalali(date));
  }
  function moveMonth(offset: number) {
    setView((previous) => {
      const index = previous.jy * 12 + previous.jm - 1 + offset;
      const jy = Math.floor(index / 12);
      const jm = index - jy * 12 + 1;
      return jy < 1 || jy > 3177 ? previous : { jy, jm, jd: 1 };
    });
  }
  return {
    now,
    selected,
    view,
    month,
    byDate,
    selectDate,
    moveMonth,
    selectedItems: [...(byDate.get(selected) ?? [])].sort(byTime),
    todayCount: byDate.get(now)?.length ?? 0,
    monthCount: appointments.filter(
      (a) => a.date >= month.first && a.date <= month.last,
    ).length,
    futureCount: appointments.filter((a) => a.date > now).length,
  };
}
export type CalendarView = ReturnType<typeof useCalendar>;
