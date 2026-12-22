# روزبان — برنامه‌ریز شخصی

مونوریپوی Nx با React 19.3، TypeScript، Zustand و Tailwind CSS 4.3. شامل تقویم ماهانهٔ جلالی و مدیریت تسک‌های شخصی با رابط فارسی و راست‌به‌چپ.

## اجرا و بررسی

به Node.js نسخهٔ 20.19+ در شاخهٔ 20 یا 22.12+ نیاز است.

```bash
npm ci
npm run dev
npm run check                       # lint، TypeScript، آزمون و build
npx nx test @roozban/tasks           # آزمون یک فیچر
npx nx lint @roozban/appointments    # lint یک فیچر
```

خروجی `npm run build` در `apps/planner/dist` است. گردش‌کار CI برای Pull Request و `main` همین بررسی‌ها را اجرا می‌کند.

## ساختار Feature-Based

```text
apps/planner/                     # پوسته و ثبت مسیرهای مینی‌اپ‌ها
libs/
  features/
    tasks/src/
      api/                        # رابط محلی IndexedDB
      stores/                     # وضعیت Zustand
      services/                   # عملیات و قواعد فیچر
      mappers/                    # تبدیل رکوردهای ذخیره‌شده
      hooks/                      # اتصال React به داده و وضعیت
      router/                     # تعریف مسیر و بارگذاری تنبل
      guards/                     # بررسی ورودی مسیر
      constants/
      types/
      schemas/                    # اعتبارسنجی فرم و داده با Zod
      ui/
        components/
        containers/
        views/
      tests/
      index.ts                    # API عمومی فیچر
    appointments/src/             # همان ساختار برای قرارها
  browser-storage/                # ارتباط و تراکنش‌های IndexedDB
  persian-calendar/                # تاریخ جلالی و قالب‌بندی فارسی
  planner-ui/                     # اجزای مشترک رابط
```

برای افزودن مینی‌اپ جدید، یک workspace با برچسب `type:feature` در `libs/features/` بساز و ثبت مسیرش را از API عمومی همان پکیج به رجیستری اپ اضافه کن. فیچرها مستقیماً به یکدیگر وابسته نیستند. مسیرهای نمونه: `#tasks?filter=done` برای تسک‌های انجام‌شده و `#appointments?date=2026-12-22` برای یک روز مشخص. تاریخ در URL به‌صورت ISO است و در رابط به شمسی نمایش داده می‌شود. [جزئیات تصمیم معماری](docs/adr/0002-frontend-feature-pattern.md).

## داده‌های محلی

**TanStack Query و پوشهٔ `queries` در پروژه وجود ندارند.** داده‌های فعلی IndexedDB بدون مهاجرت خوانده می‌شوند. این نسخه حساب کاربری، پشتیبان ابری، ارسال پیام یا همگام‌سازی ندارد. فیلد «پیام» یادداشتِ همراه قرار است. قرارهای نمونهٔ اولین اجرا قابل حذف‌اند و پس از حذف، خودکار برنمی‌گردند.
