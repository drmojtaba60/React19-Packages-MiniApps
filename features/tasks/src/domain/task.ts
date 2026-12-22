export type TaskPriority = "normal" | "high";
export type Task = Readonly<{
  id: string;
  title: string;
  details: string;
  done: boolean;
  priority: TaskPriority;
  createdAt: number;
}>;
export type TaskDraft = Pick<Task, "title" | "details" | "priority">;
export type TaskFilter = "all" | "open" | "done";

export function reviseTask(
  base: Pick<Task, "id" | "done" | "createdAt">,
  draft: TaskDraft,
): Task {
  const title = draft.title.trim();
  const details = draft.details.trim();
  if (!title || title.length > 100)
    throw new Error("عنوان تسک باید بین ۱ تا ۱۰۰ نویسه باشد.");
  if (details.length > 1200)
    throw new Error("توضیحات تسک نمی‌تواند بیش از ۱۲۰۰ نویسه باشد.");
  if (!isPriority(draft.priority)) throw new Error("اولویت تسک معتبر نیست.");
  return {
    id: base.id,
    done: base.done,
    createdAt: base.createdAt,
    title,
    details,
    priority: draft.priority,
  };
}

export function selectTasks(
  tasks: readonly Task[],
  filter: TaskFilter,
): Task[] {
  return tasks
    .filter((t) => filter === "all" || t.done === (filter === "done"))
    .sort((a, b) => b.createdAt - a.createdAt || a.id.localeCompare(b.id));
}
export function isPriority(value: unknown): value is TaskPriority {
  return value === "normal" || value === "high";
}
