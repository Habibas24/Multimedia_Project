/* ============================================
   CarePath AI — Dashboard page (With Demo Data)
   ============================================ */

const dashboardContent = document.getElementById("dashboardContent");
const demoBanner = document.getElementById("demoBanner");

if (dashboardContent) dashboardContent.hidden = true;
if (demoBanner) demoBanner.hidden = true;

const sleepStat = document.getElementById("sleepStat");
const activityStat = document.getElementById("activityStat");
const stressStat = document.getElementById("stressStat");

const sleepStatus = document.getElementById("sleepStatus");
const activityStatus = document.getElementById("activityStatus");
const stressStatus = document.getElementById("stressStatus");

const wellnessScoreEl = document.getElementById("wellnessScore");
const wellnessLabelEl = document.getElementById("wellnessLabel");
const wellnessBarEl = document.getElementById("wellnessBar");

const clusterBadge = document.getElementById("clusterBadge");
const clusterDesc = document.getElementById("clusterDesc");

const dashboardTitle = document.getElementById("dashboardTitle");
const dashboardSummary = document.getElementById("dashboardSummary");
const recommendationsList = document.getElementById("recommendationsList");

const CLUSTER_PROFILES_FALLBACK = {
  0: { sleep_hours: 6.387, activity_met_min_week: 3495.106, stress_score: 4.968 },
  1: { sleep_hours: 6.339, activity_met_min_week: 1159.891, stress_score: 3.766 }
};

const CATEGORY_ICONS = { sleep: "🌙", activity: "🏃", stress: "🧘" };
const PRIORITY_LABELS = {
  high: { en: "High", ar: "عالي" },
  medium: { en: "Medium", ar: "متوسط" },
  low: { en: "Low", ar: "منخفض" }
};
const STATUS_LABELS = {
  sleep: {
    insufficient: { en: "Below recommended", ar: "أقل من الموصى به", kind: "warn" },
    recommended: { en: "On track", ar: "في النطاق", kind: "good" },
    above_typical_range: { en: "Above typical", ar: "أعلى من المعتاد", kind: "warn" }
  },
  activity: {
    low: { en: "Low activity", ar: "نشاط منخفض", kind: "bad" },
    sufficient_volume: { en: "Good volume", ar: "حجم كويس", kind: "good" }
  },
  stress: {
    normal: { en: "Normal", ar: "طبيعي", kind: "good" },
    mild: { en: "Mild", ar: "خفيف", kind: "warn" },
    moderate: { en: "Moderate", ar: "متوسط", kind: "warn" },
    severe: { en: "Severe", ar: "شديد", kind: "bad" },
    extremely_severe: { en: "Very high", ar: "مرتفع جدًا", kind: "bad" }
  }
};

let parsedData = null;
let isDemo = false;

const DEMO_DATA = {
  input_features: {
    sleep_hours: 6.5,
    activity_met_min_week: 1200,
    stress_score: 12
  },
  cluster: 1,
  analysis: {
    sleep: { status: "insufficient", message: "Your sleep duration is below the recommended range." },
    activity: { status: "sufficient_volume", message: "Your activity volume reaches the minimum weekly volume proxy." },
    stress: { status: "moderate", message: "Your stress assessment falls in the moderate range." }
  },
  recommendations: [
    {
      category: "sleep",
      priority: "high",
      title: "Improve Sleep Duration",
      action: "Try to maintain a consistent sleep schedule and aim for 7-9 hours of sleep.",
      reason: "Your reported sleep duration is below the recommended range."
    },
    {
      category: "stress",
      priority: "medium",
      title: "Practice Stress Management",
      action: "Try daily breathing exercises, relaxation, or activities that help you unwind.",
      reason: "Your stress score indicates room for improvement."
    }
  ]
};

function loadAssessment() {
  const saved = localStorage.getItem("carepathAssessment");
  if (!saved) return null;
  try { return JSON.parse(saved); } catch (error) { return null; }
}

function computeWellnessScore(features) {
  const sleep = Number(features.sleep_hours) || 0;
  const activity = Number(features.activity_met_min_week) || 0;
  const stress = Number(features.stress_score) || 0;
  let sleepScore = 100;
  if (sleep < 7) sleepScore = Math.max(0, (sleep / 7) * 100);
  else if (sleep > 9) sleepScore = Math.max(40, 100 - (sleep - 9) * 15);
  const activityScore = Math.min(100, (activity / 3000) * 100);
  const stressScore = Math.max(0, 100 - (stress / 21) * 100);
  return Math.round((sleepScore * 0.35) + (activityScore * 0.35) + (stressScore * 0.30));
}

function getWellnessLabel(score, lang) {
  if (score >= 75) return lang === "ar" ? "توازن ممتاز" : "Great balance";
  if (score >= 55) return lang === "ar" ? "توازن كويس" : "Good balance";
  if (score >= 35) return lang === "ar" ? "فيه فرصة للتحسين" : "Room to improve";
  return lang === "ar" ? "محتاج اهتمام" : "Needs attention";
}

function getStatusInfo(category, status, lang) {
  const info = STATUS_LABELS[category]?.[status];
  if (!info) return { label: status || "—", kind: "" };
  return { label: info[lang] || info.en, kind: info.kind || "" };
}

function formatActivity(met) {
  const n = Number(met);
  if (!Number.isFinite(n)) return "—";
  return Math.round(n).toLocaleString();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[character]));
}

function renderDashboard(data, lang = "en") {
  const t = (en, ar) => (lang === "ar" ? ar : en);
  const result = data.result || data;
  const features = result.features || result.input_features || result.extracted_features || {};
  const analysis = result.analysis || {};
  const recommendations = result.recommendations || [];
  const clusterId = result.cluster;

  const wellness = computeWellnessScore(features);
  if (wellnessScoreEl) wellnessScoreEl.textContent = `${wellness}`;
  if (wellnessLabelEl) wellnessLabelEl.textContent = getWellnessLabel(wellness, lang);
  if (wellnessBarEl) wellnessBarEl.style.width = `${wellness}%`;

  if (clusterBadge) clusterBadge.textContent = clusterId != null ? `${t("Cluster", "المجموعة")} ${clusterId}` : t("Unknown", "غير معروف");
  if (clusterDesc) clusterDesc.textContent = clusterId != null ? t("This pattern reflects people with similar habits to yours.", "النمط ده بيشبه أشخاص عندهم عادات مشابهة لعاداتك.") : "—";

  if (sleepStat) sleepStat.textContent = features.sleep_hours != null ? `${features.sleep_hours} h` : "—";
  if (activityStat) activityStat.textContent = features.activity_met_min_week != null ? `${formatActivity(features.activity_met_min_week)} MET` : "—";
  if (stressStat) stressStat.textContent = features.stress_score != null ? `${features.stress_score} / 21` : "—";

  const sleepInfo = getStatusInfo("sleep", analysis.sleep?.status, lang);
  const activityInfo = getStatusInfo("activity", analysis.activity?.status, lang);
  const stressInfo = getStatusInfo("stress", analysis.stress?.status, lang);

  if (sleepStatus) { sleepStatus.textContent = sleepInfo.label; sleepStatus.className = `stat-status is-${sleepInfo.kind || "good"}`; }
  if (activityStatus) { activityStatus.textContent = activityInfo.label; activityStatus.className = `stat-status is-${activityInfo.kind || "good"}`; }
  if (stressStatus) { stressStatus.textContent = stressInfo.label; stressStatus.className = `stat-status is-${stressInfo.kind || "good"}`; }

  if (dashboardTitle) dashboardTitle.textContent = isDemo ? t("Sample Assessment", "تقييم تجريبي") : t("Your latest assessment", "آخر تقييم ليك");
  if (dashboardSummary) {
    dashboardSummary.innerHTML = `
      <p>${isDemo 
        ? t("This is a preview using sample data. Complete your own assessment to see your personalized results here.", "دي معاينة ببيانات تجريبية. اعمل تقييمك عشان تشوف نتايجك الحقيقية هنا.")
        : t("Your latest check-in has been saved in this browser.", "آخر تقييم ليك محفوظ في المتصفح ده.")}</p>
      <a class="button button-primary" href="${isDemo ? 'assessment.html' : 'roadmap.html'}">
        ${isDemo ? t("Start my assessment", "ابدأ التقييم") : t("Open your roadmap", "افتح خطة الأسبوع")}
        <span class="button-arrow">↗</span>
      </a>
    `;
  }

  if (recommendationsList) {
    if (recommendations.length === 0) {
      recommendationsList.innerHTML = `<p>${t("No specific recommendations — keep it up!", "مفيش توصيات محددة — كمّل كده!")}</p>`;
    } else {
      recommendationsList.innerHTML = recommendations.map((r) => `
        <div class="rec-item">
          <span class="rec-icon">${CATEGORY_ICONS[r.category] || "💡"}</span>
          <div class="rec-body">
            <div class="rec-head">
              <strong>${escapeHTML(r.title || "")}</strong>
              <span class="priority-badge priority-${escapeHTML(r.priority || "low")}">${escapeHTML(PRIORITY_LABELS[r.priority]?.[lang] || r.priority || "")}</span>
            </div>
            <p>${escapeHTML(r.action || "")}</p>
            ${r.reason ? `<p class="rec-reason">${escapeHTML(r.reason)}</p>` : ""}
          </div>
        </div>
      `).join("");
    }
  }

  // تعديل الرسم البياني: بنستنى 150ms بعد إظهار العناصر عشان نرسم
  setTimeout(() => {
    if (typeof window.renderDashboardCharts === "function") {
      window.renderDashboardCharts({
        features,
        analysis,
        clusterId,
        clusterProfiles: CLUSTER_PROFILES_FALLBACK
      }, window.CarePath?.getTheme() || "light", lang);
    }
  }, 150);
}

function init() {
  let data = loadAssessment();

  if (!data) {
    data = DEMO_DATA;
    isDemo = true;
    if (demoBanner) demoBanner.hidden = false;
  } else {
    isDemo = false;
    if (demoBanner) demoBanner.hidden = true;
  }

  parsedData = data;
  if (dashboardContent) dashboardContent.hidden = false;
  
  // بنستنى الـ DOM ياخد مكانه على الشاشة قبل الرسم
  requestAnimationFrame(() => {
    renderDashboard(data, window.CarePath?.getLanguage() || "en");
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

window.rerenderDynamicText = function (lang) {
  if (parsedData) renderDashboard(parsedData, lang);
};
