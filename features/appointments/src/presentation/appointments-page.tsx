import { useEffect, useState } from "react";
import { useStore } from "zustand";
import { CalendarCheck, CalendarDays, Clock3, Sparkles } from "lucide-react";
import { fa, today } from "@roozban/persian-calendar";
import {
  ConfirmDelete,
  HeroArt,
  Stat,
  StorageError,
} from "@roozban/planner-ui";
import type { Appointment } from "../domain/appointment";
import type { AppointmentStore } from "../application/appointment-store";
import { AgendaPanel } from "./agenda-panel";
import { AppointmentEditor } from "./appointment-editor";
import { CalendarPanel } from "./calendar-panel";
import { useCalendar } from "./use-calendar";

type Dialog =
  | { kind: "create"; date: string }
  | { kind: "edit" | "delete"; item: Appointment };

export function Appointments({ store }: { store: AppointmentStore }) {
  const items = useStore(store, (state) => state.items);
  const status = useStore(store, (state) => state.status);
  const { load, save, remove } = store.getState();
  useEffect(() => {
    void load();
  }, [load]);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const calendar = useCalendar(today(), items);
  const create = () => setDialog({ kind: "create", date: calendar.selected });
  const close = () => setDialog(null);
  return (
    <>
      {status === "error" && <StorageError retry={() => void load()} />}
      <section className="hero">
        <HeroArt />
        <div className="hero-copy">
          <span className="hero-kicker">
            <Sparkles size={14} /> برنامه‌ریزی شخصی
          </span>
          <h1>قرارهای ملاقات</h1>
          <p>زمانت رو بهتر مدیریت کن و هیچ قراری رو از دست نده.</p>
        </div>
      </section>
      <div className="stats">
        <Stat
          tone="purple"
          icon={<CalendarDays size={22} />}
          label="قرارهای این ماه"
          value={fa(calendar.monthCount)}
          note="قرار ثبت‌شده"
        />
        <Stat
          tone="mint"
          icon={<CalendarCheck size={22} />}
          label="قرارهای امروز"
          value={fa(calendar.todayCount)}
          note="قرار برای امروز"
        />
        <Stat
          tone="peach"
          icon={<Clock3 size={22} />}
          label="قرارهای پیش‌ رو"
          value={fa(calendar.futureCount)}
          note="قرار در روزهای آینده"
        />
      </div>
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
    </>
  );
}
