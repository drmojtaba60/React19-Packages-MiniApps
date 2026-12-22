import { useState } from "react";
import { ConfirmDelete, StorageError } from "@roozban/planner-ui";
import type { AppointmentStore } from "../../stores/appointment-store";
import { useAppointments } from "../../hooks/use-appointments";
import { AppointmentsView } from "../views/appointments-view";
import { today } from "@roozban/persian-calendar";
import type { Appointment } from "../../types/appointment";
import { useCalendar } from "../../hooks/use-calendar";
import { AgendaPanel } from "../components/agenda-panel";
import { AppointmentEditor } from "../components/appointment-editor";
import { CalendarPanel } from "../components/calendar-panel";

type Dialog =
  | { kind: "create"; date: string }
  | { kind: "edit" | "delete"; item: Appointment };

export function AppointmentsContainer({
  store,
  initialDate,
}: {
  store: AppointmentStore;
  initialDate?: string;
}) {
  const { items, status, load, save, remove } = useAppointments(store);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const calendar = useCalendar(today(), items, initialDate);
  const create = () => setDialog({ kind: "create", date: calendar.selected });
  const close = () => setDialog(null);
  return (
    <AppointmentsView
      monthCount={calendar.monthCount}
      todayCount={calendar.todayCount}
      futureCount={calendar.futureCount}
    >
      {status === "error" && <StorageError retry={() => void load()} />}
      <section className="workspace-grid" aria-label="تقویم و برنامه روز">
        <CalendarPanel
          calendar={calendar}
          ready={status === "ready"}
          onCreate={create}
        />
        <AgendaPanel
          key={calendar.selected}
          date={calendar.selected}
          isToday={calendar.selected === calendar.now}
          status={status}
          items={calendar.selectedItems}
          onCreate={create}
          onEdit={(item) => setDialog({ kind: "edit", item })}
          onRemove={(item) => setDialog({ kind: "delete", item })}
        />
      </section>
      {dialog?.kind === "delete" && (
        <ConfirmDelete
          title="حذف قرار"
          label={dialog.item.title}
          onClose={close}
          onConfirm={() => remove(dialog.item.id)}
        />
      )}
      {dialog && dialog.kind !== "delete" && (
        <AppointmentEditor
          initial={
            dialog.kind === "create" ? { date: dialog.date } : dialog.item
          }
          close={close}
          save={async (draft, id) => {
            const item = await save(draft, id);
            calendar.selectDate(item.date);
            close();
          }}
        />
      )}
    </AppointmentsView>
  );
}
