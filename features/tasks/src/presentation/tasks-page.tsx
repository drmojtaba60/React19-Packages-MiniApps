import { useEffect, useState } from "react";
import { useStore } from "zustand";
import {
  CircleCheck,
  Clock3,
  ListChecks,
  ListTodo,
  Plus,
  Sparkles,
} from "lucide-react";
import { fa } from "@roozban/persian-calendar";
import {
  ConfirmDelete,
  HeroArt,
  Stat,
  StorageError,
} from "@roozban/planner-ui";
import { selectTasks, type Task, type TaskFilter } from "../domain/task";
import type { TaskStore } from "../application/task-store";
import { TaskEditor } from "./task-editor";
import { TaskList } from "./task-list";

type Dialog = { kind: "create" } | { kind: "edit" | "delete"; item: Task };

export function Tasks({ store }: { store: TaskStore }) {
  const items = useStore(store, (state) => state.items);
  const status = useStore(store, (state) => state.status);
  const { load, save, toggle, remove } = store.getState();
  useEffect(() => {
    void load();
  }, [load]);
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const done = items.filter((t) => t.done).length;
  const create = () => setDialog({ kind: "create" });
  const close = () => setDialog(null);
  async function toggleTask(id: string) {
    setBusy(true);
    setError("");
    try {
      await toggle(id);
    } catch {
      setError("تغییر وضعیت تسک ناموفق بود. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {status === "error" && <StorageError retry={() => void load()} />}
      <section className="hero">
        <HeroArt />
        <div className="hero-copy">
          <span className="hero-kicker">
            <Sparkles size={14} /> برنامه‌ریزی شخصی
          </span>
          <h1>تسک‌های شخصی</h1>
          <p>کارهایت را یک‌جا بنویس و به ترتیب اولویت پیش برو.</p>
        </div>
      </section>
      <div className="stats">
        <Stat
          tone="purple"
          icon={<ListTodo size={22} />}
          label="همه تسک‌ها"
          value={fa(items.length)}
          note="تسک ثبت‌شده"
        />
        <Stat
          tone="mint"
          icon={<CircleCheck size={22} />}
          label="انجام‌شده"
          value={fa(done)}
          note="تسک تکمیل‌شده"
        />
        <Stat
          tone="peach"
          icon={<Clock3 size={22} />}
          label="در انتظار"
          value={fa(items.length - done)}
          note="تسک باقی‌مانده"
        />
      </div>
      <section className="panel task-panel">
        <div className="panel-heading">
          <div className="panel-title">
            <span className="panel-icon purple">
              <ListChecks size={20} />
            </span>
            <div>
              <h2>فهرست تسک‌ها</h2>
              <p>کارهای شخصی من</p>
            </div>
          </div>
          <button
            className="btn primary"
            disabled={status !== "ready"}
            onClick={create}
          >
            <Plus size={18} /> تسک جدید
          </button>
        </div>
        {status === "loading" && (
          <p className="task-content empty-note">در حال خواندن تسک‌ها…</p>
        )}
        <TaskList
          items={selectTasks(items, filter)}
          filter={filter}
          ready={status === "ready"}
          busy={busy}
          error={error}
          onFilter={setFilter}
          onCreate={create}
          onToggle={toggleTask}
          onEdit={(item) => setDialog({ kind: "edit", item })}
          onRemove={(item) => setDialog({ kind: "delete", item })}
        />
      </section>
      {dialog?.kind === "delete" && (
        <ConfirmDelete
          title="حذف تسک"
          label={dialog.item.title}
          onClose={close}
          onConfirm={() => remove(dialog.item.id)}
        />
      )}
      {dialog && dialog.kind !== "delete" && (
        <TaskEditor
          item={dialog.kind === "edit" ? dialog.item : undefined}
          close={close}
          save={async (draft, id) => {
            await save(draft, id);
            if (!id) setFilter("all");
            close();
          }}
        />
      )}
    </>
  );
}
