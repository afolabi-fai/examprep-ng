const API_BASE = "https://examprep-ng-api.onrender.com/api/v1";

// Reusable helper for all Swagger API calls
async function apiRequest(endpoint, method = "GET", body = null) {
  const token = localStorage.getItem("examprep_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null
  });

  const json = await res.json();
  if (!res.ok) {
    const err = new Error(json.error?.message || "Something went wrong");
    err.code = json.error?.code;
    throw err;
  }
  return json;
}

// Route user based on backend role
function redirectByRole(role) {
  if (role === "admin") window.location.href = "./admin-dashboard.html";
  else if (role === "teacher") window.location.href = "./teacher-dashboard.html";
  else window.location.href = "./dashboard.html";
}

document.addEventListener("DOMContentLoaded", () => {
  // 1. SIGN UP -> POST /auth/register
  const signupForm = document.getElementById("signup-form");
  if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = signupForm.querySelector("button[type='submit']");
      const full_name = (signupForm.full_name?.value || signupForm.username?.value || "").trim();
      const email = signupForm.email?.value.trim();
      const password = signupForm.password?.value;
      const phone = signupForm.phone?.value.trim();
      const role = signupForm.role?.value || "student";

      const payload = { full_name, email, password, role };
      if (phone) payload.phone = phone;

      try {
        if (btn) { btn.disabled = true; btn.textContent = "Creating account..."; }
        await apiRequest("/auth/register", "POST", payload);

        localStorage.setItem("examprep_pending_email", email);
        localStorage.setItem("examprep_user", full_name);
        window.location.href = "./verify-email.html";
      } catch (err) {
        alert(err.message);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = "Create Account"; }
      }
    });
  }

  // 2. OTP AUTO-ADVANCE + VERIFY -> POST /auth/verify-otp + RESEND -> POST /auth/resend-otp
  const otpInputs = document.querySelectorAll(".otp-row input");
  otpInputs.forEach((input, idx) => {
    input.addEventListener("input", () => {
      if (input.value && otpInputs[idx + 1]) otpInputs[idx + 1].focus();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !input.value && otpInputs[idx - 1]) {
        otpInputs[idx - 1].focus();
      }
    });
  });

  const otpForm = document.getElementById("otp-form");
  if (otpForm) {
    otpForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = otpForm.querySelector("button[type='submit']");
      const email = localStorage.getItem("examprep_pending_email");
      const code = Array.from(otpInputs).map((i) => i.value.trim()).join("");

      if (!email) return alert("Missing email session. Please sign up or log in again.");
      if (code.length !== 6) return alert("Please enter all 6 digits of your verification code.");

      try {
        if (btn) { btn.disabled = true; btn.textContent = "Verifying..."; }
        const res = await apiRequest("/auth/verify-otp", "POST", { email, code });

        localStorage.setItem("examprep_token", res.data.token);
        localStorage.setItem("examprep_user_data", JSON.stringify(res.data.user));
        localStorage.setItem("examprep_user", res.data.user.full_name);
        localStorage.removeItem("examprep_pending_email");

        window.location.href = "./email-verified.html";
      } catch (err) {
        alert(err.message);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = "Verify"; }
      }
    });
  }

  const resendBtn = document.getElementById("resend-otp-btn");
  if (resendBtn) {
    resendBtn.addEventListener("click", async () => {
      const email = localStorage.getItem("examprep_pending_email");
      if (!email) return alert("No pending email found. Please sign up again.");
      try {
        resendBtn.disabled = true;
        const res = await apiRequest("/auth/resend-otp", "POST", { email });
        alert(res.message || "A new verification code has been sent.");
      } catch (err) {
        alert(err.message);
      } finally {
        setTimeout(() => (resendBtn.disabled = false), 5000);
      }
    });
  }

  // 3. LOGIN -> POST /auth/login
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = loginForm.querySelector("button[type='submit']");
      const email = loginForm.email?.value.trim();
      const password = loginForm.password?.value;

      try {
        if (btn) { btn.disabled = true; btn.textContent = "Logging in..."; }
        const res = await apiRequest("/auth/login", "POST", { email, password });

        localStorage.setItem("examprep_token", res.data.token);
        localStorage.setItem("examprep_user_data", JSON.stringify(res.data.user));
        localStorage.setItem("examprep_user", res.data.user.full_name);

        redirectByRole(res.data.user.role);
      } catch (err) {
        if (err.code === "ACCOUNT_NOT_VERIFIED") {
          localStorage.setItem("examprep_pending_email", email);
          alert(err.message);
          window.location.href = "./verify-email.html";
          return;
        }
        alert(err.message);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = "Log in"; }
      }
    });
  }

  // 4. Personalize dashboard greeting
  const welcomeText = document.getElementById("welcome-text");
  const savedUser = localStorage.getItem("examprep_user");
  if (welcomeText && savedUser) {
    welcomeText.textContent = `Track your learning journey, ${savedUser}.`;
  }

  // 5. Subject search filter
  const subjectSearch = document.getElementById("subject-search");
  if (subjectSearch) {
    subjectSearch.addEventListener("input", () => {
      const q = subjectSearch.value.toLowerCase();
      document.querySelectorAll(".subject-tile").forEach((tile) => {
        tile.style.display = tile.textContent.toLowerCase().includes(q) ? "" : "none";
      });
    });
  }

  // 6. Practice quiz option check & timer pause
  const quizOpts = document.querySelectorAll(".quiz-opt");
  const feedbackPanel = document.getElementById("feedback-panel");
  const feedbackTitle = document.getElementById("feedback-title");

  quizOpts.forEach((btn) => {
    btn.addEventListener("click", () => {
      quizOpts.forEach((b) => (b.style.background = "#fff"));
      const ok = btn.dataset.correct === "true";
      btn.style.background = ok ? "#dcfce7" : "#dbeafe";

      if (feedbackPanel && feedbackTitle) {
        feedbackPanel.style.background = ok ? "#dcfce7" : "#fee2e2";
        feedbackPanel.style.borderColor = ok ? "#86efac" : "#fecaca";
        feedbackTitle.style.color = ok ? "#16a34a" : "#dc2626";
        feedbackTitle.textContent = ok ? "✔ Correct!" : "✖ Incorrect!";
      }
    });
  });

  const pauseBtn = document.getElementById("pause-btn");
  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      const paused = pauseBtn.textContent === "Resume";
      pauseBtn.textContent = paused ? "Pause" : "Resume";
    });
  }

  // 7. Analytics trend range pills
  const chartPresets = {
    week: "20,82 68,66 116,72 164,56 212,64 260,44 305,48",
    months: "20,95 68,80 116,68 164,52 212,42 260,32 305,24",
    overall: "20,100 68,85 116,70 164,54 212,38 260,26 305,18"
  };

  document.querySelectorAll(".trend-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".trend-pill").forEach((p) => {
        p.style.background = "transparent";
        p.style.color = "#03154b";
      });
      pill.style.background = "#0066eb";
      pill.style.color = "#fff";

      const line = document.getElementById("analytics-line");
      if (line && chartPresets[pill.dataset.range]) {
        line.setAttribute("points", chartPresets[pill.dataset.range]);
      }
    });
  });

  // 8. Clear all bookmarks
  const clearBookmarks = document.getElementById("clear-bookmarks");
  const bookmarkList = document.getElementById("bookmark-list");
  if (clearBookmarks && bookmarkList) {
    clearBookmarks.addEventListener("click", () => {
      bookmarkList.innerHTML = `<p style="color:#64748b;font-weight:600;">No bookmarks saved yet.</p>`;
    });
  }

  // 9. Focus mode 25:00 countdown
  const startFocusBtn = document.getElementById("start-focus-btn");
  const focusClock = document.getElementById("focus-clock");
  if (startFocusBtn && focusClock) {
    let seconds = 25 * 60;
    let timerId = null;
    startFocusBtn.addEventListener("click", () => {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
        startFocusBtn.textContent = "▶ Start Focus";
        return;
      }
      startFocusBtn.textContent = "⏸ Pause Focus";
      timerId = setInterval(() => {
        if (seconds <= 0) return clearInterval(timerId);
        seconds--;
        const m = String(Math.floor(seconds / 60)).padStart(2, "0");
        const s = String(seconds % 60).padStart(2, "0");
        focusClock.textContent = `${m}:${s}`;
      }, 1000);
    });
  }

  // 10. Auto-advance Payment Processing -> Payment Successful & Cancel Sub prompt
  if (window.location.pathname.endsWith("payment-processing.html")) {
    setTimeout(() => {
      window.location.href = "./payment-success.html";
    }, 2500);
  }

  const cancelSubBtn = document.getElementById("cancel-sub-btn");
  if (cancelSubBtn) {
    cancelSubBtn.addEventListener("click", () => {
      if (confirm("Are you sure you want to cancel your Premium subscription?")) {
        alert("Your subscription has been scheduled for cancellation.");
      }
    });
  }
});