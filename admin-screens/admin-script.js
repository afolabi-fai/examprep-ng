document.addEventListener("DOMContentLoaded", () => {
  // Password visibility toggle on Admin Login
  const eyeBtn = document.getElementById("adminTogglePass");
  const passInput = document.getElementById("adminPassword");
  if (eyeBtn && passInput) {
    eyeBtn.addEventListener("click", () => {
      passInput.type = passInput.type === "password" ? "text" : "password";
    });
  }

  // Live search filter for Manage Students & Manage Teachers
  const searchInput = document.getElementById("adminSearchInput");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.toLowerCase().trim();
      document.querySelectorAll("[data-search-item]").forEach((card) => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(q) ? "" : "none";
      });
    });
  }

  // Status filter pills on Manage Students
  const statusPills = document.querySelectorAll(".admin-status-pill");
  if (statusPills.length) {
    statusPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        statusPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        const filter = pill.dataset.filter;
        document.querySelectorAll("[data-status]").forEach((card) => {
          card.style.display =
            filter === "all" || card.dataset.status === filter ? "" : "none";
        });
      });
    });
  }

  // Performance Trend tabs toggle
  const trendTabs = document.querySelectorAll(".admin-trend-tab");
  trendTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      trendTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
    });
  });
});