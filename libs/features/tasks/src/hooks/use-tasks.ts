import { useEffect } from "react";
import { useStore } from "zustand";
import type { TaskStore } from "../stores/task-store";

export function useTasks(store: TaskStore) {
  const snapshot = useStore(store);
  const { load } = snapshot;
  useEffect(() => {
    void load();
  }, [load]);
  return snapshot;
}
