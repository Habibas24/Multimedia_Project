/* ============================================
   CarePath AI — Shared App Logic
   - Language toggle (EN/AR)
   - Theme toggle (light/dark)
   - Mobile menu toggle
   ============================================ */

const languageToggle = document.getElementById("languageToggle");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const themeToggle = document.getElementById("themeToggle");

/* ---------- Language ---------- */
let currentLanguage = localStorage.getItem("carepathLanguage") || "en";

function updateLanguage(language) {
  currentLanguage = language;

  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.body.dir = language === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-en][data-ar]").forEach((element) => {
    element.innerHTML = element.dataset[language];
  });

  if (languageToggle) {
    languageToggle.textContent = language === "en" ? "العربية" : "English";
    languageToggle.setAttribute(
      "aria-label",
      language === "en" ? "Switch to Arabic" : "Switch to English"
    );
  }

  localStorage.setItem("carepathLanguage", language);

  // Re-render dynamic content if a page exposes a renderer
  if (typeof window.rerenderDynamicText === "function") {
    window.rerenderDynamicText(language);
  }

  // Refresh charts labels if present
  if (typeof window.refreshChartLabels === "function") {
    window.refreshChartLabels(language);
  }
}

if (languageToggle) {
  languageToggle.addEventListener("click", () => {
    updateLanguage(currentLanguage === "en" ? "ar" : "en");
  });
}

/* ---------- Theme ---------- */
let currentTheme = localStorage.getItem("carepathTheme") || "light";

function applyTheme(theme) {
  currentTheme = theme;
  document.body.setAttribute("data-theme", theme);
  if (themeToggle) {
    themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
    themeToggle.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );
  }
  localStorage.setItem("carepathTheme", theme);

  if (typeof window.refreshChartTheme === "function") {
    window.refreshChartTheme(theme);
  }
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });
}

/* ---------- Mobile menu ---------- */
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const opened = navLinks.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(opened));
    menuToggle.setAttribute("aria-label", opened ? "Close navigation" : "Open navigation");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---------- Init ---------- */
applyTheme(currentTheme);
updateLanguage(currentLanguage);

/* Helpers exposed globally for other scripts */
window.CarePath = {
  getLanguage: () => currentLanguage,
  getTheme: () => currentTheme,
  applyTheme,
  updateLanguage
};
