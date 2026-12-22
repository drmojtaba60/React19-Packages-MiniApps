import { CalendarDays } from "lucide-react";
import { readAppointmentDate } from "../guards/appointment-route-guard";
import type { AppointmentStore } from "../stores/appointment-store";
import { lazy } from "react";

const AppointmentsContainer = lazy(async () => ({
  default: (await import("../ui/containers/appointments-container"))
    .AppointmentsContainer,
}));

export function createAppointmentsRoute(store: AppointmentStore) {
  return {
    id: "appointments",
    label: "قرارهای ملاقات",
    icon: CalendarDays,
    getStatus: () => store.getState().status,
    subscribe: store.subscribe,
    Page({ params }: { params: URLSearchParams }) {
      const date = readAppointmentDate(params);
      return (
        <AppointmentsContainer
          key={date ?? "today"}
          store={store}
          initialDate={date}
        />
      );
    },
  };
}
