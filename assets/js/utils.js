/**
 * توابع خالص و قابل تست برای اعتبارسنجی فرم، اعداد فارسی و شمارش معکوس جشنواره
 */

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/**
 * تبدیل ارقام فارسی و عربی به انگلیسی و حذف فاصله‌ها و خط تیره
 * @param {string} value
 * @returns {string}
 */
export function normalizeDigits(value) {
  if (typeof value !== "string") return "";
  let out = value;
  for (let i = 0; i < 10; i += 1) {
    out = out.replaceAll(PERSIAN_DIGITS[i], String(i));
    out = out.replaceAll(ARABIC_DIGITS[i], String(i));
  }
  return out.trim();
}

/**
 * تبدیل اعداد انگلیسی به فارسی برای نمایش در رابط کاربری
 * @param {number | string} value
 * @param {boolean} padTwo
 * @returns {string}
 */
export function toPersianDigits(value, padTwo = false) {
  let str = String(value);
  if (padTwo && str.length === 1) {
    str = `0${str}`;
  }
  return str.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

/**
 * نرمال‌سازی شماره موبایل ایران (پذیرش +98، 0098، 98 و ارقام فارسی)
 * @param {string} raw
 * @returns {string}
 */
export function normalizeIranMobile(raw) {
  const cleaned = normalizeDigits(raw).replace(/[\s\-()]/g, "");
  if (cleaned.startsWith("+98")) {
    return `0${cleaned.slice(3)}`;
  }
  if (cleaned.startsWith("0098")) {
    return `0${cleaned.slice(4)}`;
  }
  if (cleaned.startsWith("98") && cleaned.length === 12) {
    return `0${cleaned.slice(2)}`;
  }
  return cleaned;
}

/**
 * اعتبارسنجی شماره موبایل معتبر ایران (۱۱ رقم با شروع 09)
 * @param {string} raw
 * @returns {boolean}
 */
export function isValidIranMobile(raw) {
  const normalized = normalizeIranMobile(raw);
  return /^09\d{9}$/.test(normalized);
}

/**
 * اعتبارسنجی کامل فرم درخواست مشاوره و سفارش
 * @param {{fullName?: string, mobile?: string, businessType?: string, packageType?: string, productCount?: string, notes?: string}} data
 * @returns {{isValid: boolean, errors: Record<string, string>, normalized: {fullName: string, mobile: string, businessType: string, packageType: string, productCount: string, notes: string}}}
 */
export function validateLeadForm(data = {}) {
  const errors = {};
  const fullName = (data.fullName || "").trim();
  const mobileRaw = data.mobile || "";
  const normalizedMobile = normalizeIranMobile(mobileRaw);
  const businessType = (data.businessType || "").trim();
  const packageType = (data.packageType || "").trim();
  const productCount = (data.productCount || "").trim();
  const notes = (data.notes || "").trim();

  if (fullName.length < 2) {
    errors.fullName = "لطفاً نام و نام خانوادگی خود را کامل وارد کنید.";
  }

  if (!mobileRaw.trim()) {
    errors.mobile = "وارد کردن شماره موبایل الزامی است.";
  } else if (!isValidIranMobile(mobileRaw)) {
    errors.mobile = "شماره موبایل معتبر ایران (۱۱ رقم با شروع ۰۹) وارد کنید.";
  }

  if (businessType.length < 2) {
    errors.businessType = "لطفاً نوع کسب‌وکار خود را مشخص کنید.";
  }

  const allowedPackages = ["standard", "professional", "consultation"];
  if (!allowedPackages.includes(packageType)) {
    errors.packageType = "لطفاً یکی از گزینه‌های نوع فروشگاه را انتخاب کنید.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      fullName,
      mobile: normalizedMobile,
      businessType,
      packageType,
      productCount,
      notes,
    },
  };
}

/**
 * محاسبه زمان باقی‌مانده تا پایان جشنواره.
 * در صورت null یا نامعتبر یا سپری‌شدن تاریخ، null برمی‌گرداند.
 * @param {string | null} endDateIso
 * @param {number} [nowMs]
 * @returns {{days: number, hours: number, minutes: number, seconds: number} | null}
 */
export function computeCountdown(endDateIso, nowMs = Date.now()) {
  if (!endDateIso || typeof endDateIso !== "string") {
    return null;
  }
  const targetMs = Date.parse(endDateIso);
  if (Number.isNaN(targetMs)) {
    return null;
  }
  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return null;
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}
