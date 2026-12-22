import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import {
  dateLabel,
  fa,
  jalali,
  months,
  weekdays,
} from "@roozban/persian-calendar";
import { categories, type Category } from "../domain/appointment";
import type { CalendarView } from "./use-calendar";

const categoryNames = Object.keys(categories) as Category[];

export function CalendarPanel({
  calendar,
  ready,
  onCreate,
}: {
  calendar: CalendarView;
  ready: boolean;
  onCreate: () => void;
}) {
  const { now, selected, view, month, byDate, moveMonth, selectDate } =
    calendar;
  return (
    <div className="panel calendar-panel">
      <div className="panel-heading calendar-heading">
        <div className="panel-title">
          <span className="panel-icon purple">
            <CalendarDays size={20} />
          </span>
          <div>
            <h2>تقویم ملاقات‌ها</h2>
            <p>نمای ماهانه · تقویم شمسی</p>
          </div>
        </div>
        <button className="btn primary" disabled={!ready} onClick={onCreate}>
          <Plus size={18} /> قرار جدید
        </button>
      </div>
      <div className="calendar-nav">
        <div className="month-controls">
          <button
            className="icon-button bordered"
            aria-label="ماه قبل"
            title="ماه قبل"
            onClick={() => moveMonth(-1)}
          >
            <ChevronRight size={18} />
          </button>
          <h3>
            {months[view.jm - 1]} {fa(view.jy)}
          </h3>
          <button
            className="icon-button bordered"
            aria-label="ماه بعد"
            title="ماه بعد"
            onClick={() => moveMonth(1)}
          >
            <ChevronLeft size={18} />
          </button>
        </div>
        <button
          className="btn subtle today-button"
          onClick={() => selectDate(now)}
        >
          برو به امروز
        </button>
      </div>
      <div className="calendar-scroll">
        <div className="calendar-grid">
          <div className="week-heads">
            {weekdays.map((day, i) => (
              <div key={day} className={i === 6 ? "friday" : ""}>
                {day}
              </div>
            ))}
          </div>
          <div className="dates-grid">
            {month.dates.map((date, i) => {
              const outside = date < month.first || date > month.last;
              const entries = byDate.get(date) ?? [];
              const types = categoryNames.filter((type) =>
                entries.some((entry) => entry.category === type),
              );
              const className = [
                "day",
                outside && "outside",
                i % 7 === 6 && "friday",
                date === now && "current",
                date === selected && "selected",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <button
                  key={date}
                  className={className}
                  onClick={() => selectDate(date)}
                  aria-label={`${dateLabel(date, true)}${entries.length ? "، دارای قرار" : ""}`}
                  aria-current={date === now ? "date" : undefined}
                  aria-pressed={date === selected}
                >
                  <span className="day-number">{fa(jalali(date).jd)}</span>
                  <span className="day-dots">
                    {types.map((type) => (
                      <i className={`category-dot ${type}`} key={type} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="calendar-legend">
        {categoryNames.map((c) => (
          <span key={c}>
            <i className={`category-dot ${c}`} />
            {categories[c]}
          </span>
        ))}
      </div>
    </div>
  );
}
