import { useState, type FormEvent } from "react";
import { Modal } from "@roozban/planner-ui";
import { taskTitleLimit, taskDetailsLimit } from "../../constants/tasks";
import { taskDraftSchema } from "../../schemas/task-schema";
import type { Task, TaskDraft } from "../../types/task";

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
    const result = taskDraftSchema.safeParse({
      title: form.get("title"),
      details: form.get("details"),
      priority: form.get("priority"),
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "اطلاعات معتبر نیست.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await save(result.data, item?.id);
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
            maxLength={taskTitleLimit}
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
            maxLength={taskDetailsLimit}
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
