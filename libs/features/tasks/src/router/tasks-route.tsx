import { ListTodo } from "lucide-react";
import { readTaskFilter } from "../guards/task-route-guard";
import type { TaskStore } from "../stores/task-store";
import { lazy } from "react";

const TasksContainer = lazy(async () => ({
  default: (await import("../ui/containers/tasks-container")).TasksContainer,
}));

export function createTasksRoute(store: TaskStore) {
  return {
    id: "tasks",
    label: "تسک‌های شخصی",
    icon: ListTodo,
    getStatus: () => store.getState().status,
    subscribe: store.subscribe,
    Page({ params }: { params: URLSearchParams }) {
      const filter = readTaskFilter(params);
      return (
        <TasksContainer key={filter} store={store} initialFilter={filter} />
      );
    },
  };
}
