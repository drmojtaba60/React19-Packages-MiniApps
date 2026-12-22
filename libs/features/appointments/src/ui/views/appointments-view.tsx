import type { ReactNode } from "react";
import { CalendarCheck, CalendarDays, Clock3, Sparkles } from "lucide-react";
import { fa } from "@roozban/persian-calendar";
import { HeroArt, Stat } from "@roozban/planner-ui";

export function AppointmentsView({
  monthCount,
  todayCount,
  futureCount,
  children,
}: {
  monthCount: number;
  todayCount: number;
  futureCount: number;
  children: ReactNode;
}) {
  return (
    <>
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
          value={fa(monthCount)}
          note="قرار ثبت‌شده"
        />
        <Stat
          tone="mint"
          icon={<CalendarCheck size={22} />}
          label="قرارهای امروز"
          value={fa(todayCount)}
          note="قرار برای امروز"
        />
        <Stat
          tone="peach"
          icon={<Clock3 size={22} />}
          label="قرارهای پیش‌ رو"
          value={fa(futureCount)}
          note="قرار در روزهای آینده"
        />
      </div>
      {children}
    </>
  );
}
