# روزبان — برنامه‌ریز شخصی

مونوریپوی Nx با React 19.3، TypeScript، Zustand و Tailwind CSS 4.3. شامل تقویم ماهانهٔ جلالی و مدیریت تسک‌های شخصی با رابط فارسی و راست‌به‌چپ.

## اجرا و بررسی

Node.js نسخهٔ `20.19+` از شاخهٔ `20` یا `22.12+` لازم است.

```bash
npm ci
npm run dev       # پیش‌نمایش Vite تحت Nx
npm run check     # مرزهای معماری و lint، بررسی نوع، آزمون‌ها و ساخت production
```

خروجی `npm run build` در `apps/planner/dist` است. گردش‌کار CI همین بررسی‌ها را برای Pull Request و `main` اجرا می‌کند.

## ساختار

```text
apps/planner/src/
  app/runtime.ts        # Composition root: تزریق repository، storage و store
  app/mini-apps.tsx      # ثبت صفحه، عنوان و مسیر مینی‌اپ‌ها
features/
  appointments/src/     # مدیریت قرارها و نمای تقویم
  tasks/src/            # مدیریت تسک‌ها و فیلترها
    domain/             # مدل و قواعد دامنه
    application/        # Repository port و store vanilla مستقل
    infrastructure/     # پیاده‌سازی IndexedDB
    presentation/       # صفحه، فرم، فهرست و وضعیت رابط
    index.ts            # API عمومی پکیج
libs/
  browser-storage/      # اتصال و تراکنش IndexedDB بدون state دامنه
  persian-calendar/     # تاریخ جلالی و قالب‌بندی فارسی
  planner-ui/           # اجزای مشترک رابط
```

هر دو فیچر همان چهار لایه را دارند. برای افزودن مینی‌اپ، یک workspace در `features/` با `type:feature` بساز، مدل و قرارداد دادهٔ آن را مستقل نگه دار و وابستگی‌هایش را در runtime اپ ببند و صفحه‌اش را در registry ثبت کن. ارتباط میان workspaceها فقط از API عمومی انجام می‌شود. دلیل تصمیم و قواعد وابستگی: [ADR 0001](docs/adr/0001-feature-boundaries.md).

## داده‌های محلی

داده‌ها در IndexedDB همان مرورگر می‌مانند؛ این نسخه حساب کاربری، پشتیبان ابری، ارسال پیام یا همگام‌سازی ندارد. فیلد «پیام» یادداشت همراه قرار است. حذف دادهٔ سایت از مرورگر دادهٔ برنامه را هم پاک می‌کند. در اولین اجرا چند قرار نمونه ساخته می‌شود که قابل ویرایش و حذف‌اند و پس از حذف برنمی‌گردند. داده‌های ثبت‌شده در نسخهٔ قبلی همچنان خوانده می‌شوند.
