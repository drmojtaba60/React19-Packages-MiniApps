export const categories = {
  work: "کاری",
  personal: "شخصی",
  other: "سایر",
} as const;
export type Category = keyof typeof categories;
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

export function isCategory(value: unknown): value is Category {
  return value === "work" || value === "personal" || value === "other";
}
export function isAppointmentDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const candidate = new Date(`${date}T00:00:00Z`);
  return (
    Number.isFinite(candidate.getTime()) &&
    candidate.toISOString().slice(0, 10) === date
  );
}
export function isAppointmentTime(time: string): boolean {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time);
}
export function makeAppointment(
  id: string,
  draft: AppointmentDraft,
): Appointment {
  const title = draft.title.trim(),
    message = draft.message.trim(),
    details = draft.details.trim();
  if (!title || title.length > 100)
    throw new Error("عنوان قرار باید بین ۱ تا ۱۰۰ نویسه باشد.");
  if (!isAppointmentDate(draft.date) || !isAppointmentTime(draft.time))
    throw new Error("تاریخ یا ساعت قرار معتبر نیست.");
  if (!isCategory(draft.category))
    throw new Error("دسته‌بندی قرار معتبر نیست.");
  if (message.length > 240 || details.length > 1200)
    throw new Error("پیام یا توضیحات قرار بیش از حد طولانی است.");
  return {
    id,
    title,
    date: draft.date,
    time: draft.time,
    category: draft.category,
    message,
    details,
  };
}
export const byTime = (a: Appointment, b: Appointment) =>
  a.time.localeCompare(b.time) || a.id.localeCompare(b.id);
