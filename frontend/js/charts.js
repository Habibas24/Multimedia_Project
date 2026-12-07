(function () {
  const chartInstances = {};

  function palette(theme) {
    const isDark = theme === "dark";
    return {
      text: isDark ? "#e9efe9" : "#24312b",
      muted: isDark ? "#96a09a" : "#78817b",
      grid: isDark ? "rgba(233,239,233,.08)" : "rgba(36,49,43,.08)",
      user: "#4f7466",
      cluster: "#7c6aa3",
      accent1: "#c47a52",
      accent2: "#3f8e86"
    };
  }

  function destroy(id) {
    if (chartInstances[id]) {
      chartInstances[id].destroy();
      delete chartInstances[id];
    }
  }

  function labelsFor(lang) {
    return lang === "ar" ? { sleep: "النوم", activity: "النشاط", stress: "التوتر" } : { sleep: "Sleep", activity: "Activity", stress: "Stress" };
  }

  function clampPercent(v) {
    if (!Number.isFinite(v)) return 0;
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  function buildComparisonBar(canvasId, data, theme, lang) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === "undefined") return;
    
    // حماية: لو الـ canvas مخفي أو ملهوش طول، منرسمش
    if (canvas.offsetWidth === 0 || canvas.offsetHeight === 0) return;
    
    destroy(canvasId);
    const p = palette(theme);
    const l = labelsFor(lang);
    const features = data.features || {};
    const profile = data.clusterProfiles?.[data.clusterId] || { sleep_hours: 7, activity_met_min_week: 2000, stress_score: 6 };

    const sleepUser = clampPercent((Number(features.sleep_hours) || 0) / 12 * 100);
    const activityUser = clampPercent((Number(features.activity_met_min_week) || 0) / 4000 * 100);
    const stressUser = clampPercent(100 - ((Number(features.stress_score) || 0) / 21 * 100));

    const sleepCluster = clampPercent((Number(profile.sleep_hours) || 0) / 12 * 100);
    const activityCluster = clampPercent((Number(profile.activity_met_min_week) || 0) / 4000 * 100);
    const stressCluster = clampPercent(100 - ((Number(profile.stress_score) || 0) / 21 * 100));

    chartInstances[canvasId] = new Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: [l.sleep, l.activity, l.stress],
        datasets: [
          {
            label: lang === "ar" ? "أنت" : "You",
            data: [sleepUser, activityUser, stressUser],
            backgroundColor: p.user,
            borderRadius: 6,
            barThickness: 14
          },
          {
            label: lang === "ar" ? "متوسط المجموعة" : "Cluster avg.",
            data: [sleepCluster, activityCluster, stressCluster],
            backgroundColor: p.cluster,
            borderRadius: 6,
            barThickness: 14
          }
        ]
      },
      options: {
        indexAxis: 'y', responsive: true, maintainAspectRatio: false,
        plugins: { 
          legend: { labels: { color: p.text, boxWidth: 12, padding: 14, font: { size: 12 } } }, 
          tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${ctx.raw}%` } } 
        },
        scales: { 
          x: { beginAtZero: true, max: 100, ticks: { color: p.muted, font: { size: 11 }, callback: (val) => val + '%' }, grid: { color: p.grid } }, 
          y: { ticks: { color: p.text, font: { size: 12, weight: "600" } }, grid: { display: false } } 
        }
      }
    });
  }

  function buildHorizontalBar(canvasId, features, theme, lang) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === "undefined") return;
    
    // حماية: لو الـ canvas مخفي أو ملهوش طول، منرسمش
    if (canvas.offsetWidth === 0 || canvas.offsetHeight === 0) return;
    
    destroy(canvasId);
    const p = palette(theme);
    const l = labelsFor(lang);
    const sleep = Number(features.sleep_hours) || 0;
    const activity = Number(features.activity_met_min_week) || 0;
    const stress = Number(features.stress_score) || 0;

    chartInstances[canvasId] = new Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: [l.sleep, l.activity, l.stress],
        datasets: [{ 
          label: lang === "ar" ? "قيمتك" : "Your value", 
          data: [sleep, activity, stress], 
          backgroundColor: [p.user, p.accent2, p.accent1], 
          borderRadius: 6, barThickness: 22 
        }]
      },
      options: {
        indexAxis: 'y', responsive: true, maintainAspectRatio: false,
        plugins: { 
          legend: { display: false }, 
          tooltip: { callbacks: { label: (ctx) => `${ctx.raw}${ctx.dataIndex === 0 ? " h" : ctx.dataIndex === 1 ? " MET" : " / 21"}` } } 
        },
        scales: { 
          x: { beginAtZero: true, ticks: { color: p.muted, font: { size: 11 } }, grid: { color: p.grid } }, 
          y: { ticks: { color: p.text, font: { size: 12, weight: "600" } }, grid: { display: false } } 
        }
      }
    });
  }

  window.renderDashboardCharts = function (payload, theme, lang) {
    buildComparisonBar("dashboardRadar", payload, theme, lang);
    buildHorizontalBar("dashboardSnapshot", payload.features || {}, theme, lang);
  };

  window.renderAssessmentCharts = function (data, theme, lang) {
    // نفس الفكرة لو هتستخدم الرسومات في التقييم
    buildComparisonBar("assessmentRadar", {
      features: data.input_features || {},
      clusterId: data.cluster,
      clusterProfiles: window.CarePathAssessment?.CLUSTER_PROFILES_FALLBACK || {
        0: { sleep_hours: 6.387, activity_met_min_week: 3495.106, stress_score: 4.968 },
        1: { sleep_hours: 6.339, activity_met_min_week: 1159.891, stress_score: 3.766 }
      }
    }, theme, lang);
    buildHorizontalBar("assessmentBar", data.input_features || {}, theme, lang);
  };

})();
