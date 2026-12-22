import { useState } from "react";
import {
  Bookmark,
  BriefcaseBusiness,
  CalendarCheck,
  CalendarDays,
  Clock3,
  Coffee,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { dateLabel, fa } from "@roozban/persian-calendar";
import { categories } from "../../constants/appointments";
import type { Appointment } from "../../types/appointment";

const icons = { work: BriefcaseBusiness, personal: Coffee, other: Bookmark };

export function AgendaPanel({
  date,
  isToday,
  status,
  items,
  onCreate,
  onEdit,
  onRemove,
}: {
  date: string;
  isToday: boolean;
  status: "idle" | "loading" | "ready" | "error";
  items: readonly Appointment[];
  onCreate: () => void;
  onEdit: (appointment: Appointment) => void;
  onRemove: (appointment: Appointment) => void;
}) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  return (
    <aside className="panel agenda-panel">
      <div className="panel-heading">
        <div className="panel-title">
          <span className="panel-icon purple">
            <CalendarCheck size={20} />
          </span>
          <div>
            <h2>برنامه روز</h2>
            <p>{dateLabel(date, true)}</p>
          </div>
        </div>
        {isToday && <span className="today-chip">امروز</span>}
      </div>
      <div className="agenda-content">
        <div className="agenda-caption">
          <span>قرارهای این روز</span>
          <span>{fa(items.length)} قرار</span>
        </div>
        {status === "error" ? null : status !== "ready" ? (
          <p className="empty-note">در حال خواندن قرارها…</p>
        ) : items.length ? (
          items.map((appointment) => {
            const Icon = icons[appointment.category];
            return (
              <article
                key={appointment.id}
                className={`appointment-card ${appointment.category}`}
              >
                <div className="appointment-top">
                  <span className={`appointment-icon ${appointment.category}`}>
                    <Icon size={17} />
                  </span>
                  <div className="appointment-title">
                    <h3>{appointment.title}</h3>
                    <span>
                      <Clock3 size={13} />
                      <b dir="ltr">{fa(appointment.time)}</b>
                    </span>
                  </div>
                  <div
                    className="appointment-menu"
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setOpenMenu(null);
                    }}
                  >
                    <button
                      className="icon-button dots-button"
                      aria-label={`گزینه‌های ${appointment.title}`}
                      aria-expanded={openMenu === appointment.id}
                      onClick={() =>
                        setOpenMenu(
                          openMenu === appointment.id ? null : appointment.id,
                        )
                      }
                    >
                      <MoreHorizontal size={19} />
                    </button>
                    {openMenu === appointment.id && (
                      <div className="popover">
                        <button
                          onClick={() => {
                            setOpenMenu(null);
                            onEdit(appointment);
                          }}
                        >
                          <Pencil size={15} /> ویرایش
                        </button>
                        <button
                          className="danger-text"
                          onClick={() => {
                            setOpenMenu(null);
                            onRemove(appointment);
                          }}
                        >
                          <Trash2 size={15} /> حذف
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                {appointment.message && <p>{appointment.message}</p>}
                {appointment.details && (
                  <p className="appt-details">{appointment.details}</p>
                )}
                <span className={`category-pill ${appointment.category}`}>
                  <i className={`category-dot ${appointment.category}`} />
                  {categories[appointment.category]}
                </span>
              </article>
            );
          })
        ) : (
          <div className="agenda-empty">
            <CalendarDays size={26} />
            <p>برای این روز قراری ثبت نشده است.</p>
          </div>
        )}
        <button
          className="add-outline"
          disabled={status !== "ready"}
          onClick={onCreate}
        >
          <Plus size={17} /> افزودن قرار به این روز
        </button>
      </div>
    </aside>
  );
}
