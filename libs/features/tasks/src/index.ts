import type { BrowserStorage } from "@roozban/browser-storage";
import { createTasksApi } from "./api/tasks-api";
import { createTasksRoute } from "./router/tasks-route";
import { createTasksService } from "./services/tasks-service";
import { createTaskStore } from "./stores/task-store";

export function createTasksFeature(options: {
  storage: BrowserStorage;
  newId: () => string;
  now: () => number;
}) {
  const api = createTasksApi(options.storage);
  const service = createTasksService(api, options);
  return createTasksRoute(createTaskStore(service));
}
