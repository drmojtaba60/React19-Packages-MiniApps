import { createAppointmentsFeature } from "@roozban/appointments";
import { createTasksFeature } from "@roozban/tasks";
import { createBrowserStorage } from "@roozban/browser-storage";

const newId = () => crypto.randomUUID();
const storage = createBrowserStorage();
export const tasks = createTasksFeature({ storage, newId, now: Date.now });
export const appointments = createAppointmentsFeature({
  storage,
  newId,
  demo: true,
});
