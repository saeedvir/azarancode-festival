/**
 * جشنواره شروع آنلاین آذران کد — کنترلر اصلی جاوااسکریپت (Vanilla ES6+)
 * بدون وابستگی به هیچ فریم‌ورکی
 */
import { SITE_CONFIG, PACKAGE_LABELS, PRODUCT_COUNT_LABELS } from "./config.js";
import {
  toPersianDigits,
  validateLeadForm,
  computeCountdown,
} from "./utils.js";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * همگام‌سازی خودکار لینک‌ها و متن‌های تماس از SITE_CONFIG
 */
function hydrateSiteConfig() {
  document.querySelectorAll("[data-config-href]").forEach((el) => {
    const key = el.getAttribute("data-config-href");
    if (key && SITE_CONFIG[key]) {
      el.setAttribute("href", SITE_CONFIG[key]);
    }
  });

  document.querySelectorAll("[data-config-text]").forEach((el) => {
    const key = el.getAttribute("data-config-text");
    if (key && SITE_CONFIG[key]) {
      el.textContent = SITE_CONFIG[key];
    }
  });

  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    try {
      const persianYear = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        year: "numeric",
      }).format(new Date());
      yearEl.textContent = persianYear;
    } catch {
      yearEl.textContent = toPersianDigits(new Date().getFullYear());
    }
  }
}

/**
 * نوار پیشرفت اسکرول و حالت هدر
 */
function initScrollEffects() {
  const header = document.getElementById("siteHeader");
  const progressBar = document.getElementById("scrollProgressBar");
  const parallaxTarget = document.querySelector("[data-parallax]");
  const parallaxSpeed = parallaxTarget
    ? Number(parallaxTarget.getAttribute("data-parallax") || "0")
    : 0;

  let ticking = false;

  const update = () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 18);
    }

    if (parallaxTarget && !prefersReducedMotion && window.innerWidth >= 1024) {
      const offset = Math.min(28, scrollY * parallaxSpeed);
      parallaxTarget.style.transform = `translate3d(0, ${offset}px, 0)`;
    } else if (parallaxTarget) {
      parallaxTarget.style.transform = "";
    }

    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );

  update();
}

/**
 * انیمیشن ورود المان‌ها هنگام اسکرول با IntersectionObserver
 */
function initScrollReveal() {
  const items = document.querySelectorAll(".reveal-item");
  if (!items.length) return;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  items.forEach((item) => {
    if (!item.classList.contains("is-visible")) {
      observer.observe(item);
    }
  });
}

/**
 * منوی موبایل
 */
function initMobileMenu() {
  const toggleBtn = document.getElementById("mobileMenuToggle");
  const drawer = document.getElementById("mobileNavDrawer");
  if (!toggleBtn || !drawer) return;

  const setOpen = (isOpen) => {
    drawer.hidden = !isOpen;
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    toggleBtn.setAttribute("aria-label", isOpen ? "بستن منو" : "باز کردن منو");
  };

  toggleBtn.addEventListener("click", () => {
    const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
    setOpen(!isExpanded);
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !drawer.hidden) {
      setOpen(false);
      toggleBtn.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 900 && !drawer.hidden) {
      setOpen(false);
    }
  });
}

/**
 * پیش‌انتخاب خودکار پکیج هنگام کلیک روی دکمه‌های CTA
 */
function initPackageSelectionLinks() {
  const selectEl = document.getElementById("packageType");
  const formEl = document.getElementById("leadForm");
  const successEl = document.getElementById("formSuccessState");

  document.querySelectorAll("[data-select-package]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const value = trigger.getAttribute("data-select-package");
      if (!value || !selectEl) return;

      if (formEl && formEl.hidden && successEl) {
        successEl.hidden = true;
        formEl.hidden = false;
      }

      selectEl.value = value;
      clearFieldError("packageType");
    });
  });
}

/**
 * تب‌های تعاملی بخش پیش‌نمایش پنل مدیریت
 */
function initShowcaseTabs() {
  const tabs = Array.from(document.querySelectorAll("[data-showcase-tab]"));
  if (!tabs.length) return;

  const activateTab = (targetTab) => {
    const targetKey = targetTab.getAttribute("data-showcase-tab");

    tabs.forEach((tab) => {
      const isSelected = tab === targetTab;
      tab.classList.toggle("is-active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
      tab.setAttribute("tabindex", isSelected ? "0" : "-1");

      const panelId = tab.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (panel) {
        panel.hidden = !isSelected;
        panel.classList.toggle("is-active", isSelected);
      }
    });

    if (targetKey) {
      targetTab.dataset.activeKey = targetKey;
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        const next = tabs[(index + 1) % tabs.length];
        next.focus();
        activateTab(next);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        const prev = tabs[(index - 1 + tabs.length) % tabs.length];
        prev.focus();
        activateTab(prev);
      }
    });
  });
}

/**
 * آکاردئون سوالات متداول (FAQ)
 */
function initAccordion() {
  const triggers = Array.from(document.querySelectorAll(".accordion-trigger"));
  if (!triggers.length) return;

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;

      // بستن سایر آیتم‌ها برای خوانایی بهتر
      triggers.forEach((other) => {
        if (other !== trigger) {
          other.setAttribute("aria-expanded", "false");
          const otherPanelId = other.getAttribute("aria-controls");
          const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      trigger.setAttribute("aria-expanded", String(!expanded));
      if (panel) {
        panel.hidden = expanded;
      }
    });
  });
}

/**
 * شمارش معکوس اختیاری جشنواره (فقط در صورت تنظیم تاریخ واقعی)
 */
function initCountdown() {
  const wrapper = document.getElementById("campaignCountdown");
  if (!wrapper || !SITE_CONFIG.campaignEndDate) return;

  const daysEl = document.getElementById("cdDays");
  const hoursEl = document.getElementById("cdHours");
  const minutesEl = document.getElementById("cdMinutes");
  const secondsEl = document.getElementById("cdSeconds");

  let timerId = null;

  const render = () => {
    const remaining = computeCountdown(SITE_CONFIG.campaignEndDate);
    if (!remaining) {
      wrapper.hidden = true;
      if (timerId) window.clearInterval(timerId);
      return;
    }

    wrapper.hidden = false;
    if (daysEl) daysEl.textContent = toPersianDigits(remaining.days, true);
    if (hoursEl) hoursEl.textContent = toPersianDigits(remaining.hours, true);
    if (minutesEl) minutesEl.textContent = toPersianDigits(remaining.minutes, true);
    if (secondsEl) secondsEl.textContent = toPersianDigits(remaining.seconds, true);
  };

  render();
  timerId = window.setInterval(render, 1000);
}

/**
 * ابزارهای نمایش خطای فیلدهای فرم
 */
function setFieldError(fieldId, message) {
  const input = document.getElementById(fieldId);
  const errorEl = document.getElementById(`${fieldId}Error`);
  if (input) {
    input.setAttribute("aria-invalid", "true");
  }
  if (errorEl) {
    errorEl.textContent = message;
  }
}

function clearFieldError(fieldId) {
  const input = document.getElementById(fieldId);
  const errorEl = document.getElementById(`${fieldId}Error`);
  if (input) {
    input.removeAttribute("aria-invalid");
  }
  if (errorEl) {
    errorEl.textContent = "";
  }
}

/**
 * ایجاد ردیف خلاصه به‌صورت امن بدون innerHTML
 */
function createSummaryRow(label, value) {
  const row = document.createElement("div");
  const dt = document.createElement("dt");
  const dd = document.createElement("dd");
  dt.textContent = label;
  dd.textContent = value;
  row.appendChild(dt);
  row.appendChild(dd);
  return row;
}

/**
 * مدیریت اعتبارسنجی و ارسال فرم مشاوره و سفارش
 */
function initLeadForm() {
  const form = document.getElementById("leadForm");
  const successBox = document.getElementById("formSuccessState");
  const successTitle = document.getElementById("formSuccessTitle");
  const successMsg = document.getElementById("formSuccessMessage");
  const successSummary = document.getElementById("formSuccessSummary");
  const globalError = document.getElementById("formGlobalError");
  const submitBtn = document.getElementById("submitLeadBtn");
  const resetBtn = document.getElementById("resetFormBtn");

  if (!form || !successBox) return;

  const trackedFields = ["fullName", "mobile", "businessType", "packageType"];
  trackedFields.forEach((fieldId) => {
    const el = document.getElementById(fieldId);
    if (!el) return;
    el.addEventListener("input", () => clearFieldError(fieldId));
    el.addEventListener("change", () => clearFieldError(fieldId));
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      trackedFields.forEach(clearFieldError);
      if (globalError) {
        globalError.hidden = true;
        globalError.textContent = "";
      }
      successBox.hidden = true;
      form.hidden = false;
      const firstInput = document.getElementById("fullName");
      if (firstInput) firstInput.focus();
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    trackedFields.forEach(clearFieldError);
    if (globalError) {
      globalError.hidden = true;
      globalError.textContent = "";
    }

    const formData = {
      fullName: form.fullName?.value || "",
      mobile: form.mobile?.value || "",
      businessType: form.businessType?.value || "",
      packageType: form.packageType?.value || "",
      productCount: form.productCount?.value || "",
      notes: form.notes?.value || "",
    };

    const result = validateLeadForm(formData);
    if (!result.isValid) {
      Object.entries(result.errors).forEach(([field, msg]) => setFieldError(field, msg));
      const firstErrorField = Object.keys(result.errors)[0];
      const targetEl = document.getElementById(firstErrorField);
      if (targetEl) targetEl.focus();
      return;
    }

    const payload = {
      ...result.normalized,
      submittedAt: new Date().toISOString(),
      campaign: "azaran-online-start-festival",
    };

    const originalBtnText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "در حال ثبت درخواست...";
    }

    let isDemoMode = !SITE_CONFIG.formEndpoint;

    try {
      if (SITE_CONFIG.formEndpoint) {
        const response = await fetch(SITE_CONFIG.formEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
      }

      if (successTitle) {
        successTitle.textContent = isDemoMode
          ? "فرم با موفقیت در حالت نمایشی ثبت شد"
          : "درخواست شما با موفقیت ثبت شد";
      }

      if (successMsg) {
        successMsg.textContent = isDemoMode
          ? "این نسخه مستقل در حال حاضر به سرور متصل نیست و اطلاعاتی به جایی ارسال یا ذخیره نشده است. برای دریافت واقعی درخواست‌ها، آدرس API را در فایل assets/js/config.js تنظیم کنید."
          : "ممنون از ثبت درخواست شما. تیم آذران کد در اولین فرصت برای مشاوره و هماهنگی با شماره موبایل ثبت‌شده تماس می‌گیرد.";
      }

      if (successSummary) {
        successSummary.replaceChildren(
          createSummaryRow("نام و نام خانوادگی", payload.fullName),
          createSummaryRow("شماره موبایل", toPersianDigits(payload.mobile)),
          createSummaryRow("نوع کسب‌وکار", payload.businessType),
          createSummaryRow("گزینه انتخابی", PACKAGE_LABELS[payload.packageType] || payload.packageType),
          createSummaryRow(
            "تعداد تقریبی محصولات",
            PRODUCT_COUNT_LABELS[payload.productCount] || "مشخص نشده"
          )
        );
      }

      form.hidden = true;
      successBox.hidden = false;
      successBox.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
    } catch {
      if (globalError) {
        globalError.textContent =
          "در ارسال اطلاعات خطایی رخ داد. لطفاً اتصال اینترنت خود را بررسی کنید یا از طریق تماس تلفنی با ما در ارتباط باشید.";
        globalError.hidden = false;
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}

/**
 * اجرای اولیه پس از بارگذاری کامل DOM
 */
document.addEventListener("DOMContentLoaded", () => {
  hydrateSiteConfig();
  initScrollEffects();
  initScrollReveal();
  initMobileMenu();
  initPackageSelectionLinks();
  initShowcaseTabs();
  initAccordion();
  initCountdown();
  initLeadForm();
});
