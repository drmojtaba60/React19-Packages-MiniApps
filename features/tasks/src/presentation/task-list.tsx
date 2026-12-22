import { Check, ListTodo, Pencil, Plus, Trash2 } from "lucide-react";
import type { Task, TaskFilter } from "../domain/task";

const filters: Record<TaskFilter, string> = {
  all: "همه",
  open: "در انتظار",
  done: "انجام‌شده",
};

export function TaskList({
  items,
  filter,
  ready,
  busy,
  error,
  onFilter,
  onCreate,
  onToggle,
  onEdit,
  onRemove,
}: {
  items: readonly Task[];
  filter: TaskFilter;
  ready: boolean;
  busy: boolean;
  error: string;
  onFilter: (filter: TaskFilter) => void;
  onCreate: () => void;
  onToggle: (id: string) => void;
  onEdit: (item: Task) => void;
  onRemove: (item: Task) => void;
}) {
  return (
    <div className="task-content">
      <div className="task-filters">
        {(Object.keys(filters) as TaskFilter[]).map((key) => (
          <button
            className={`btn ${filter === key ? "subtle" : "secondary"}`}
            key={key}
            onClick={() => onFilter(key)}
            aria-pressed={filter === key}
          >
            {filters[key]}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      {items.length ? (
        <div className="task-list">
          {items.map((item) => (
            <article
              className={`task-row ${item.done ? "task-done" : ""}`}
              key={item.id}
            >
              <button
                className="task-check"
                role="checkbox"
                aria-checked={item.done}
                aria-label={`وضعیت ${item.title}`}
                disabled={busy}
                onClick={() => onToggle(item.id)}
              >
                {item.done && <Check size={15} />}
              </button>
              <div className="task-info">
                <h3>{item.title}</h3>
                {item.details && <p>{item.details}</p>}
              </div>
              {item.priority === "high" && (
                <span className="category-pill personal">اولویت بالا</span>
              )}
              <button
                className="icon-button"
                disabled={busy}
                aria-label={`ویرایش ${item.title}`}
                onClick={() => onEdit(item)}
              >
                <Pencil size={17} />
              </button>
              <button
                className="icon-button danger-text"
                disabled={busy}
                aria-label={`حذف ${item.title}`}
                onClick={() => onRemove(item)}
              >
                <Trash2 size={17} />
              </button>
            </article>
          ))}
        </div>
      ) : (
        ready && (
          <div className="task-empty">
            <span className="panel-icon purple">
              <ListTodo size={25} />
            </span>
            <h3>تسکی در این فهرست نیست</h3>
            <p>
              {filter === "all"
                ? "برای شروع، اولین کار شخصی‌ات را اضافه کن."
                : "برای دیدن تسک‌های دیگر، فیلتر را عوض کن."}
            </p>
            {filter === "all" && (
              <button className="btn subtle" onClick={onCreate}>
                <Plus size={17} /> افزودن تسک
              </button>
            )}
          </div>
        )
      )}
    </div>
  );
}
