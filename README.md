# جشنواره شروع آنلاین آذران کد — صفحه فرود مستقل

یک صفحه فرود (Landing Page) فارسی و راست‌به‌چپ (RTL) کاملاً مستقل، پیاده‌سازی‌شده با **HTML5، CSS3 و Vanilla JavaScript (ES6+)** بدون استفاده از هیچ فریم‌ورک یا کتابخانه سنگین رابط کاربری.

## ساختار پروژه

```text
azaran-festival/
├── index.html
├── favicon.svg
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── config.js          # تنظیمات مرکزی تماس، تاریخ پایان و API فرم
│   │   ├── utils.js           # توابع خالص اعتبارسنجی، اعداد فارسی و شمارش معکوس
│   │   └── app.js             # منطق تعاملات صفحه، تب‌ها، آکاردئون و فرم
│   └── images/
│       ├── hero.webp
│       ├── store-fashion.webp
│       ├── store-cosmetics.webp
│       └── store-electronics.webp
├── tests/
│   └── utils.test.ts
└── README.md
```

## اجرای محلی

از آنجا که فایل `index.html` از ES Modules استفاده می‌کند، برای اجرا باید از یک سرور محلی استفاده شود:

- **با Vite:** `npm run dev` (روی پورت `3000`)
- **با Python:** `python3 -m http.server 8000`
- **با افزونه Live Server در VS Code:** باز کردن `index.html`

## اطلاعات قابل ویرایش کمپین

برای به‌روزرسانی اطلاعات تماس، لینک‌های پیام‌رسان، تاریخ پایان جشنواره و اتصال فرم به سرور، تنها فایل **`assets/js/config.js`** را ویرایش کنید:

```js
export const SITE_CONFIG = {
  phone: "09XXXXXXXXX",
  telephoneLink: "tel:09XXXXXXXXX",
  telegramUrl: "https://t.me/YOUR_TELEGRAM",
  eitaaUrl: "https://eitaa.com/YOUR_EITAA",
  websiteUrl: "https://azaran-code.ir",
  websiteLabel: "azaran-code.ir",
  campaignEndDate: null, // مثال: "2027-01-25T23:59:59+03:30"
  formEndpoint: null,    // مثال: "https://api.azaran-code.ir/festival-leads"
};
```

### فعال‌سازی شمارش معکوس جشنواره
تا زمانی که `campaignEndDate` برابر `null` باشد، هیچ شمارش معکوس جعلی نمایش داده نمی‌شود. با قرار دادن تاریخ واقعی به فرمت ISO 8601، باکس شمارش معکوس به‌طور خودکار در بخش ظرفیت جشنواره نمایش داده خواهد شد.

### اتصال فرم به API واقعی
در حالت پیش‌فرض (`formEndpoint: null`)، فرم تنها در حالت آزمایشی (Prototype) اجرا می‌شود و پیام شفاف نمایش می‌دهد. با قرار دادن آدرس Endpoint واقعی، فرم درخواست `POST` با هدر `application/json` و فیلدهای `fullName`, `mobile`, `businessType`, `packageType`, `productCount`, `notes`, `submittedAt`, `campaign` ارسال می‌کند.

## مواردی که پیش از انتشار نهایی باید بررسی شوند

1. **شماره تماس و لینک‌های پیام‌رسان** در `assets/js/config.js`.
2. **شرایط داخل کروشه `[...]` در بخش سوالات متداول (`index.html`)** شامل هزینه دقیق هاست، مدت تحویل اولیه، مدت لایسنس و مدت پشتیبانی.
3. **جایگزینی تصاویر پیشنهادی با اسکرین‌شات واقعی:**
   - `assets/images/hero.webp` (تصویر اصلی بخش هیرو)
   - `assets/images/store-fashion.webp` (دسته پوشاک و مد)
   - `assets/images/store-cosmetics.webp` (دسته آرایشی و بهداشتی)
   - `assets/images/store-electronics.webp` (دسته لوازم دیجیتال)
   - پیش‌نمایش پنل مدیریت در بخش «تجربه مدیریت فروشگاه» به‌صورت کاملاً نمایشی با HTML/CSS ساخته شده و می‌توانید آن را با اسکرین‌شات واقعی پنل آذران کد جایگزین کنید.

## تصمیمات فنی و طراحی

- راست‌به‌چپ کامل (`lang="fa" dir="rtl"`) با فونت `Vazirmatn` و اعداد هم‌عرض (`tabular-nums`).
- استفاده از `IntersectionObserver` برای انیمیشن‌های اسکرول و پشتیبانی کامل از `prefers-reduced-motion`.
- انیمیشن‌ها محدود به `transform` و `opacity` برای عملکرد روان روی موبایل.
- اعتبارسنجی دقیق شماره موبایل ایران با نرمال‌سازی خودکار ارقام فارسی، عربی و پیش‌شماره‌های `+98` و `0098`.
- نوار پایین ثابت فقط در نمایشگرهای موبایل با ارتفاع فشرده برای دسترسی سریع به پکیج‌ها و مشاوره.
