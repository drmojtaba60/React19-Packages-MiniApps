import { appointments, tasks } from "./runtime";

export const miniApps = [appointments, tasks] as const;
export const defaultMiniApp = appointments;
export function findMiniApp(hash: string) {
  const [id, query] = hash.replace(/^#/, "").split("?", 2);
  const route = miniApps.find((app) => app.id === id) ?? defaultMiniApp;
  return { route, params: new URLSearchParams(query) };
}
