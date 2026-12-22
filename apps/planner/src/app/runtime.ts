import {
  createAppointmentStore,
  createIndexedDbAppointmentRepository,
  type Appointment,
} from "@roozban/appointments";
import { createTaskStore, createIndexedDbTaskRepository } from "@roozban/tasks";
import { createBrowserStorage } from "@roozban/browser-storage";
import { shiftDay, today } from "@roozban/persian-calendar";

const demoRows = [
  ["هماهنگی پروژه", 0, "10:00", "work", "مرور برنامه و تقسیم کارهای هفته"],
  ["قرار قهوه", 0, "16:30", "personal", "دیدار دوستانه بعد از کار"],
  ["پیگیری پروژه", 2, "11:00", "work", "بررسی پیشرفت کار"],
  ["وقت مطالعه", 4, "18:00", "other", ""],
  ["دیدار خانوادگی", -4, "19:00", "personal", ""],
  ["مرور گزارش", -8, "09:30", "work", ""],
  ["قرار کتابخانه", 7, "15:00", "other", ""],
  ["صبحانه با دوستان", -13, "09:00", "personal", ""],
  ["بررسی برنامه ماه", 11, "13:00", "work", ""],
] as const;

const newId = () => crypto.randomUUID();
const storage = createBrowserStorage();
const fixtures = (): Appointment[] => {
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

export const taskStore = createTaskStore(
  createIndexedDbTaskRepository(storage),
  { newId, now: Date.now },
);
export const appointmentStore = createAppointmentStore(
  createIndexedDbAppointmentRepository(storage, fixtures),
  newId,
);
