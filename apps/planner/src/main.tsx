import {
  StrictMode,
  Suspense,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { createRoot } from "react-dom/client";
import {
  CalendarRange,
  ChevronLeft,
  Database,
  Calendar,
  LayoutGrid,
  Menu,
  X,
} from "lucide-react";
import { dateLabel, today } from "@roozban/persian-calendar";
import { defaultMiniApp, findMiniApp, miniApps } from "./app/mini-apps";
import "@fontsource-variable/vazirmatn";
import "./styles.css";
const getPage = () => findMiniApp(window.location.hash);
function App() {
  const [{ route: page, params }, setPage] = useState(getPage);
  const [mobile, setMobile] = useState(false);
  const status = useSyncExternalStore(page.subscribe, page.getStatus);
  const Page = page.Page;
  useEffect(() => {
    const sync = () => {
      setPage(getPage());
      setMobile(false);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  return (
    <div className="app-shell">
      {mobile && (
        <button
          className="mobile-overlay"
          aria-label="بستن منو"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <a
          className="brand"
          href={`#${defaultMiniApp.id}`}
          onClick={() => setMobile(false)}
        >
          <span className="brand-mark">
            <CalendarRange size={24} strokeWidth={2.1} />
          </span>
          <div>
            <strong>روزبان</strong>
            <small>برنامه‌ریز شخصی</small>
          </div>
        </a>
        <button
          className="icon-button mobile-close"
          aria-label="بستن منو"
          onClick={() => setMobile(false)}
        >
          <X size={20} />
        </button>
        <div className="sidebar-main">
          <p className="nav-label">فضای کاری من</p>
          <nav aria-label="مینی‌اپ‌ها">
            {miniApps.map(({ id, label, icon: Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setMobile(false)}
                className={page.id === id ? "active" : ""}
                aria-current={page.id === id ? "page" : undefined}
              >
                <Icon size={20} />
                <span>{label}</span>
                <ChevronLeft size={16} className="nav-arrow" />
              </a>
            ))}
          </nav>
        </div>
        <div className="sidebar-bottom">
          <div className="storage">
            <span className="storage-icon">
              <Database size={17} />
            </span>
            <div>
              <strong>ذخیره‌سازی محلی</strong>
              <small>
                {status === "error"
                  ? "در دسترس نیست"
                  : status === "ready"
                    ? "روی همین مرورگر"
                    : "در حال آماده‌سازی"}
              </small>
            </div>
            <i className={status === "ready" ? "online" : ""} />
          </div>
        </div>
      </aside>
      <div className="surface">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="icon-button mobile-menu"
              aria-label="باز کردن منو"
              aria-expanded={mobile}
              onClick={() => setMobile(!mobile)}
            >
              <Menu size={21} />
            </button>
            <LayoutGrid size={17} className="breadcrumb-icon" />
            <span className="crumb-base">فضای کاری</span>
            <ChevronLeft size={14} className="crumb-base" />
            <strong>{page.label}</strong>
          </div>
          <div className="top-date">
            <Calendar size={16} />
            <span>{dateLabel(today(), true)}</span>
          </div>
        </header>
        <main className="main-content">
          <Suspense
            fallback={
              <p className="empty-note" role="status">
                در حال باز کردن مینی‌اپ…
              </p>
            }
          >
            <Page params={params} />
          </Suspense>
          <footer>
            روزبان <span>·</span> برنامه‌ریزی به وقت تو
          </footer>
        </main>
      </div>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
