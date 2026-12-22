import * as z from "zod/mini";
import { appointmentLimits, categoryIds } from "../constants/appointments";

export const appointmentDateSchema = z.iso.date("تاریخ قرار معتبر نیست.");
const fields = {
  title: z.string(),
  date: appointmentDateSchema,
  time: z
    .string()
    .check(z.regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "ساعت قرار معتبر نیست.")),
  category: z.enum(categoryIds, "دسته‌بندی قرار معتبر نیست."),
  message: z.string(),
  details: z.string(),
};
export const appointmentRecordSchema = z.object({ ...fields, id: z.string() });
export const appointmentDraftSchema = z.object({
  ...fields,
  title: fields.title.check(
    z.trim(),
    z.minLength(1, "عنوان قرار را وارد کنید."),
    z.maxLength(appointmentLimits.title, "عنوان قرار بیش از حد طولانی است."),
  ),
  message: fields.message.check(
    z.trim(),
    z.maxLength(appointmentLimits.message, "پیام قرار بیش از حد طولانی است."),
  ),
  details: fields.details.check(
    z.trim(),
    z.maxLength(
      appointmentLimits.details,
      "توضیحات قرار بیش از حد طولانی است.",
    ),
  ),
});
