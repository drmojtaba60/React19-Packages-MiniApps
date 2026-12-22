import { useState } from "react";
import { ConfirmDelete, StorageError } from "@roozban/planner-ui";
import type { TaskStore } from "../../stores/task-store";
import { useTasks } from "../../hooks/use-tasks";
import { TasksView } from "../views/tasks-view";
import { ListChecks, Plus } from "lucide-react";
import type { Task, TaskFilter } from "../../types/task";
import { selectTasks } from "../../services/tasks-rules";
import { TaskEditor } from "../components/task-editor";
import { TaskList } from "../components/task-list";

type Dialog = { kind: "create" } | { kind: "edit" | "delete"; item: Task };

export function TasksContainer({
  store,
  initialFilter,
}: {
  store: TaskStore;
  initialFilter: TaskFilter;
}) {
  const { items, status, load, save, toggle, remove } = useTasks(store);
  const [filter, setFilter] = useState(initialFilter);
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
    <TasksView total={items.length} done={done}>
      {status === "error" && <StorageError retry={() => void load()} />}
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
    </TasksView>
  );
}
