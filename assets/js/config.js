/**
 * تنظیمات قابل ویرایش جشنواره شروع آنلاین آذران کد
 * تمامی اطلاعات تماس، آدرس‌ها، تاریخ پایان جشنواره و آدرس API فرم
 * فقط از همین فایل مدیریت می‌شوند.
 */
export const SITE_CONFIG = {
  phone: "09XXXXXXXXX",
  telephoneLink: "tel:09XXXXXXXXX",

  telegramUrl: "https://t.me/YOUR_TELEGRAM",
  eitaaUrl: "https://eitaa.com/YOUR_EITAA",

  websiteUrl: "https://azaran-code.ir",
  websiteLabel: "azaran-code.ir",

  /**
   * تاریخ پایان جشنواره (ISO 8601).
   * تا زمانی که مقدار null است، هیچ شمارش معکوسی نمایش داده نمی‌شود.
   * مثال برای فعال‌سازی شمارش معکوس واقعی:
   * campaignEndDate: "2027-01-25T23:59:59+03:30"
   */
  campaignEndDate: null,

  /**
   * آدرس API برای دریافت اطلاعات فرم مشاوره و سفارش.
   * وقتی null باشد، فرم در حالت نمایشی (Prototype) اجرا می‌شود
   * و پیام شفاف ثبت آزمایشی نمایش می‌دهد.
   * مثال: "https://api.azaran-code.ir/festival-leads"
   */
  formEndpoint: null,
};

export const PACKAGE_LABELS = {
  standard: "فروشگاه اینترنتی معمولی (۲۱,۹۰۰,۰۰۰ تومان)",
  professional: "فروشگاه اینترنتی حرفه‌ای (۴۹,۹۰۰,۰۰۰ تومان)",
  consultation: "نیاز به مشاوره دارم",
};

export const PRODUCT_COUNT_LABELS = {
  "under-50": "کمتر از ۵۰ محصول",
  "50-200": "بین ۵۰ تا ۲۰۰ محصول",
  "200-1000": "بین ۲۰۰ تا ۱۰۰۰ محصول",
  "over-1000": "بیشتر از ۱۰۰۰ محصول",
};
