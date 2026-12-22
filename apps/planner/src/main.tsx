import {StrictMode,useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {CalendarDays,CalendarRange,ListTodo,ChevronLeft,Database,Calendar,LayoutGrid,Menu,X} from 'lucide-react';
import {Appointments} from '@roozban/appointments';
import {Tasks} from '@roozban/tasks';
import {dateLabel,today,usePlanner} from '@roozban/planner-data';
import '@fontsource-variable/vazirmatn';
import './styles.css';
const getPage=()=>location.hash==='#tasks'?'tasks':'appointments';
function App(){const [page,SP]=useState(getPage);const [mobile,SM]=useState(false);const {init,status,error}=usePlanner();useEffect(()=>{void init();const sync=()=>{SP(getPage());SM(false);};window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync);},[init]);const tasks=page==='tasks';return <div className="app-shell">
 {mobile&&<button className="mobile-overlay" aria-label="بستن منو" onClick={()=>SM(false)}/>}
 <aside className={`sidebar ${mobile?'open':''}`}><a className="brand" href="#appointments" onClick={()=>SM(false)}><span className="brand-mark"><CalendarRange size={24} strokeWidth={2.1}/></span><div><strong>روزبان<span>‌</span></strong><small>برنامه‌ریز شخصی</small></div></a><button className="icon-button mobile-close" aria-label="بستن منو" onClick={()=>SM(false)}><X size={20}/></button>
 <div className="sidebar-main"><p className="nav-label">فضای کاری من</p><nav aria-label="مینی‌اپ‌ها"><a href="#appointments" onClick={()=>SM(false)} className={!tasks?'active':''} aria-current={!tasks?'page':undefined}><CalendarDays size={20}/><span>قرارهای ملاقات</span><ChevronLeft size={16} className="nav-arrow"/></a><a href="#tasks" onClick={()=>SM(false)} className={tasks?'active':''} aria-current={tasks?'page':undefined}><ListTodo size={20}/><span>تسک‌های شخصی</span><ChevronLeft size={16} className="nav-arrow"/></a></nav></div>
 <div className="sidebar-bottom"><div className="storage"><span className="storage-icon"><Database size={17}/></span><div><strong>ذخیره‌سازی محلی</strong><small>{status==='error'?'در دسترس نیست':status==='ready'?'روی همین مرورگر':'در حال آماده‌سازی'}</small></div><i className={status==='ready'?'online':''}/></div></div></aside>
 <div className="surface"><header className="topbar"><div className="breadcrumbs"><button className="icon-button mobile-menu" aria-label="باز کردن منو" aria-expanded={mobile} onClick={()=>SM(!mobile)}><Menu size={21}/></button><LayoutGrid size={17} className="breadcrumb-icon"/><span className="crumb-base">فضای کاری</span><ChevronLeft size={14} className="crumb-base"/><strong>{tasks?'تسک‌های شخصی':'قرارهای ملاقات'}</strong></div><div className="top-date"><Calendar size={16}/><span>{dateLabel(today(),true)}</span></div></header>
 <main className="main-content">{status==='error'&&<div role="alert" className="data-error"><span>{error}</span><button className="btn secondary" onClick={()=>init()}>تلاش دوباره</button></div>}{tasks?<Tasks/>:<Appointments/>}<footer>روزبان <span>·</span> برنامه‌ریزی به وقت تو</footer></main></div></div>;}
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);
