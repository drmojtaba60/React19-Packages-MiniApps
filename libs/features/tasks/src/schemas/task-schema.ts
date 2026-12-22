import * as z from "zod/mini";
import {
  taskDetailsLimit,
  taskPriorities,
  taskTitleLimit,
} from "../constants/tasks";

const fields = {
  title: z.string(),
  details: z.string(),
  priority: z.enum(taskPriorities, "اولویت تسک معتبر نیست."),
};
export const taskRecordSchema = z.object({
  ...fields,
  id: z.string(),
  done: z.boolean(),
  createdAt: z.number(),
});
export const taskDraftSchema = z.object({
  ...fields,
  title: fields.title.check(
    z.trim(),
    z.minLength(1, "عنوان تسک را وارد کنید."),
    z.maxLength(taskTitleLimit, "عنوان تسک بیش از حد طولانی است."),
  ),
  details: fields.details.check(
    z.trim(),
    z.maxLength(taskDetailsLimit, "توضیحات تسک بیش از حد طولانی است."),
  ),
});
