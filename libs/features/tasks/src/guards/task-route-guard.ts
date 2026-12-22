import { taskFilters } from "../constants/tasks";
import type { TaskFilter } from "../types/task";

export function readTaskFilter(params: URLSearchParams): TaskFilter {
  const filter = params.get("filter");
  return filter && Object.hasOwn(taskFilters, filter)
    ? (filter as TaskFilter)
    : "all";
}
