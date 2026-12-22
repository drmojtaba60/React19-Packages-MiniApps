import type { ReactNode } from "react";
import { CircleCheck, Clock3, ListTodo, Sparkles } from "lucide-react";
import { fa } from "@roozban/persian-calendar";
import { HeroArt, Stat } from "@roozban/planner-ui";

export function TasksView({
  total,
  done,
  children,
}: {
  total: number;
  done: number;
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
          <h1>تسک‌های شخصی</h1>
          <p>کارهایت را یک‌جا بنویس و به ترتیب اولویت پیش برو.</p>
        </div>
      </section>
      <div className="stats">
        <Stat
          tone="purple"
          icon={<ListTodo size={22} />}
          label="همه تسک‌ها"
          value={fa(total)}
          note="تسک ثبت‌شده"
        />
        <Stat
          tone="mint"
          icon={<CircleCheck size={22} />}
          label="انجام‌شده"
          value={fa(done)}
          note="تسک تکمیل‌شده"
        />
        <Stat
          tone="peach"
          icon={<Clock3 size={22} />}
          label="در انتظار"
          value={fa(total - done)}
          note="تسک باقی‌مانده"
        />
      </div>
      {children}
    </>
  );
}
