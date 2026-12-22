import { useEffect } from "react";
import { useStore } from "zustand";
import type { AppointmentStore } from "../stores/appointment-store";

export function useAppointments(store: AppointmentStore) {
  const snapshot = useStore(store);
  const { load } = snapshot;
  useEffect(() => {
    void load();
  }, [load]);
  return snapshot;
}
