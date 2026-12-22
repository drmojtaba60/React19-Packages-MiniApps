import { useState, type FormEvent } from "react";
import {
  fa,
  jalali,
  jalaaliMonthLength,
  months,
  toKey,
  today,
} from "@roozban/persian-calendar";
import { Modal } from "@roozban/planner-ui";
import {
  categories,
  isCategory,
  makeAppointment,
  type Appointment,
  type AppointmentDraft,
} from "../domain/appointment";

export function AppointmentEditor({
  initial,
  close,
  save,
}: {
  initial: Partial<Appointment>;
  close: () => void;
  save: (data: AppointmentDraft, id?: string) => Promise<void>;
}) {
  const initialDate = jalali(initial.date ?? today());
  const [year, setYear] = useState(initialDate.jy);
  const [month, setMonth] = useState(initialDate.jm);
  const [day, setDay] = useState(initialDate.jd);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const thisYear = jalali(today()).jy;
  const minYear = Math.min(initialDate.jy, thisYear - 20);
  const maxYear = Math.max(initialDate.jy, thisYear + 20);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const category = fields.get("category");
    if (!isCategory(category)) return;
    const draft = {
      title: String(fields.get("title")),
      time: String(fields.get("time")),
      category,
      date: toKey(year, month, day),
      message: String(fields.get("message")),
      details: String(fields.get("details")),
    };
    try {
      makeAppointment(initial.id ?? "", draft);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "اطلاعات قرار معتبر نیست.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      await save(draft, initial.id);
    } catch {
      setError("ذخیره قرار ناموفق بود. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={initial.id ? "ویرایش قرار" : "ثبت قرار جدید"}
      onClose={() => {
        if (!busy) close();
      }}
    >
      <form className="editor" onSubmit={submit}>
        <label>
          عنوان قرار
          <input
            name="title"
            defaultValue={initial.title}
            placeholder="مثلاً جلسه هماهنگی پروژه"
            maxLength={100}
            required
            autoFocus
          />
        </label>
        <fieldset>
          <legend>تاریخ ملاقات (شمسی)</legend>
          <div className="date-fields">
            <select
              aria-label="روز"
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
            >
              {Array.from(
                { length: jalaaliMonthLength(year, month) },
                (_, i) => (
                  <option key={i} value={i + 1}>
                    {fa(i + 1)}
                  </option>
                ),
              )}
            </select>
            <select
              aria-label="ماه"
              value={month}
              onChange={(e) => {
                const next = Number(e.target.value);
                setMonth(next);
                setDay(Math.min(day, jalaaliMonthLength(year, next)));
              }}
            >
              {months.map((label, i) => (
                <option key={label} value={i + 1}>
                  {label}
                </option>
              ))}
            </select>
            <select
              aria-label="سال"
              value={year}
              onChange={(e) => {
                const next = Number(e.target.value);
                setYear(next);
                setDay(Math.min(day, jalaaliMonthLength(next, month)));
              }}
            >
              {Array.from({ length: maxYear - minYear + 1 }, (_, i) => (
                <option key={i} value={minYear + i}>
                  {fa(minYear + i)}
                </option>
              ))}
            </select>
          </div>
        </fieldset>
        <div className="field-row">
          <label>
            ساعت
            <input
              name="time"
              type="time"
              defaultValue={initial.time ?? "09:00"}
              required
            />
          </label>
          <label>
            دسته‌بندی
            <select name="category" defaultValue={initial.category ?? "work"}>
              {Object.entries(categories).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          پیام
          <input
            name="message"
            defaultValue={initial.message}
            maxLength={240}
            placeholder="یادداشت کوتاه برای این قرار"
          />
        </label>
        <label>
          توضیحات
          <textarea
            name="details"
            defaultValue={initial.details}
            maxLength={1200}
            rows={2}
            placeholder="جزئیات بیشتر (اختیاری)"
          />
        </label>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button
            type="button"
            className="btn secondary"
            disabled={busy}
            onClick={close}
          >
            انصراف
          </button>
          <button className="btn primary" disabled={busy}>
            {busy ? "در حال ذخیره…" : "ذخیره قرار"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
