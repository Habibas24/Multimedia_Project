/* ============================================
   CarePath AI — Roadmap page
   - Checkbox progress tracking
   - Animated progress bar
   - Confetti when all steps are done
   ============================================ */

const roadmapChecks = [...document.querySelectorAll(".roadmap-item input")];
const roadmapProgress = document.getElementById("roadmapProgress");
const roadmapBar = document.getElementById("roadmapBar");

function updateRoadmapProgress() {
  if (!roadmapChecks.length) return;

  const completed = roadmapChecks.filter((checkbox) => checkbox.checked).length;
  const total = roadmapChecks.length;
  const lang = window.CarePath?.getLanguage() || "en";

  if (roadmapProgress) {
    roadmapProgress.textContent = lang === "ar"
      ? `${completed} من ${total} خطوات تمت`
      : `${completed} of ${total} steps completed`;
    roadmapProgress.className = completed === total && total > 0
      ? "form-message success"
      : "form-message";
  }

  if (roadmapBar) {
    roadmapBar.style.width = `${(completed / total) * 100}%`;
  }

  // Confetti when all done
  if (completed === total && total > 0 && !roadmapBar?.dataset.celebrated) {
    celebrate();
    if (roadmapBar) roadmapBar.dataset.celebrated = "true";
  }
  if (completed < total && roadmapBar) {
    delete roadmapBar.dataset.celebrated;
  }
}

function celebrate() {
  const colors = ["#4f7466", "#7c6aa3", "#c47a52", "#f7dcb1", "#3f8e86"];
  const total = 60;

  for (let i = 0; i < total; i++) {
    const piece = document.createElement("span");
    piece.style.position = "fixed";
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.top = `-10px`;
    piece.style.width = "9px";
    piece.style.height = "14px";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.borderRadius = "2px";
    piece.style.opacity = "0.9";
    piece.style.pointerEvents = "none";
    piece.style.zIndex = "9999";
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(piece);

    const duration = 1800 + Math.random() * 1200;
    const drift = (Math.random() - 0.5) * 200;

    piece.animate(
      [
        { transform: `translateY(0) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${drift}px, ${window.innerHeight + 40}px) rotate(${Math.random() * 720}deg)`, opacity: 0.2 }
      ],
      { duration, easing: "cubic-bezier(.2,.7,.3,1)" }
    ).onfinish = () => piece.remove();
  }
}

roadmapChecks.forEach((checkbox) => {
  checkbox.addEventListener("change", updateRoadmapProgress);
});

/* Re-render text when language changes */
window.rerenderDynamicText = function () {
  updateRoadmapProgress();
};

updateRoadmapProgress();
