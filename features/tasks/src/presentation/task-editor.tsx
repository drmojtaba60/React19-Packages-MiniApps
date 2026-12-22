import { useState, type FormEvent } from "react";
import { Modal } from "@roozban/planner-ui";
import {
  isPriority,
  reviseTask,
  type Task,
  type TaskDraft,
} from "../domain/task";

export function TaskEditor({
  item,
  close,
  save,
}: {
  item?: Task;
  close: () => void;
  save: (draft: TaskDraft, id?: string) => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const priority = form.get("priority");
    if (!isPriority(priority)) return;
    const draft = {
      title: String(form.get("title")),
      details: String(form.get("details")),
      priority,
    };
    try {
      reviseTask(item ?? { id: "", done: false, createdAt: 0 }, draft);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "اطلاعات تسک معتبر نیست.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      await save(draft, item?.id);
    } catch {
      setError("ذخیره تسک ناموفق بود. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={item ? "ویرایش تسک" : "ثبت تسک جدید"}
      onClose={() => {
        if (!busy) close();
      }}
    >
      <form className="editor" onSubmit={submit}>
        <label>
          عنوان تسک
          <input
            name="title"
            defaultValue={item?.title}
            maxLength={100}
            required
            autoFocus
          />
        </label>
        <label>
          توضیحات
          <textarea
            name="details"
            defaultValue={item?.details}
            rows={3}
            maxLength={1200}
          />
        </label>
        <label>
          اولویت
          <select name="priority" defaultValue={item?.priority ?? "normal"}>
            <option value="normal">معمولی</option>
            <option value="high">بالا</option>
          </select>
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
            ذخیره تسک
          </button>
        </div>
      </form>
    </Modal>
  );
}
