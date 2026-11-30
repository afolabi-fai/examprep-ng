document.addEventListener("DOMContentLoaded", () => {
  /* =========================================
     BATCH 1: AUTH, PASSWORD TOGGLE & OTP
     ========================================= */

  // 1. Show / Hide Password Toggle (Signup & Login)
  document.querySelectorAll(".toggle-password").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const wrapper = btn.closest(".password-wrapper");
      const input = wrapper ? wrapper.querySelector("input") : null;
      if (!input) return;

      const isHidden = input.type === "password";
      input.type = isHidden ? "text" : "password";
      btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
    });
  });

  // 2. Save Student Name & Email on Signup / Login Forms
  const authForm = document.querySelector(".auth-form");
  if (authForm) {
    authForm.addEventListener("submit", () => {
      const textInputs = authForm.querySelectorAll('input[type="text"]');
      const emailInput = authForm.querySelector('input[type="email"]');

      if (textInputs.length > 0 && textInputs[0].value.trim()) {
        const rawName = textInputs[0].value.trim();
        const firstName = rawName.split(" ")[0];
        localStorage.setItem("examprep_student_name", firstName);
      }

      if (emailInput && emailInput.value.trim()) {
        localStorage.setItem("examprep_student_email", emailInput.value.trim());
      }
    });
  }

  // Personalize Login subtitle if returning user exists
  const loginSubtitle = document.querySelector(".auth-subtitle");
  const savedName = localStorage.getItem("examprep_student_name");
  if (loginSubtitle && savedName && loginSubtitle.textContent.includes("Welcome back")) {
    loginSubtitle.textContent = `Welcome back ${savedName}! Please login to continue`;
  }

  // 3. Forgot Password Form Feedback
  const forgotForm = document.querySelector(".forgot-form");
  if (forgotForm) {
    forgotForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailField = forgotForm.querySelector(".forgot-input");
      const targetEmail = emailField && emailField.value.trim() ? emailField.value.trim() : "your email";
      alert(`Password reset link sent to ${targetEmail}! Check your inbox.`);
      window.location.href = "./login.html";
    });
  }

  // 4. Existing OTP Countdown Timer & Auto-Focus (Verify Screen)
  const resendBtn = document.getElementById("resendBtn");
  const countdownEl = document.getElementById("countdown");
  const otpInputs = document.querySelectorAll(".otp-line");

  if (resendBtn && countdownEl) {
    let timeLeft = 30;

    const startTimer = () => {
      resendBtn.disabled = true;
      resendBtn.textContent = `Resend (${timeLeft}s)`;
      countdownEl.textContent = `${timeLeft}s`;

      const timer = setInterval(() => {
        timeLeft--;
        if (timeLeft > 0) {
          resendBtn.textContent = `Resend (${timeLeft}s)`;
          countdownEl.textContent = `${timeLeft}s`;
        } else {
          clearInterval(timer);
          resendBtn.disabled = false;
          resendBtn.textContent = "Resend";
          countdownEl.textContent = "0s";
        }
      }, 1000);
    };

    startTimer();

    resendBtn.addEventListener("click", () => {
      timeLeft = 30;
      startTimer();
    });
  }

  otpInputs.forEach((input, index) => {
    input.addEventListener("input", () => {
      input.value = input.value.replace(/[^0-9]/g, "");
      if (input.value.length === 1 && index < otpInputs.length - 1) {
        otpInputs[index + 1].focus();
      }
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !input.value && index > 0) {
        otpInputs[index - 1].focus();
      }
    });
  });

  /* === BATCH 2 WILL GO RIGHT BELOW THIS LINE === */
  /* =========================================
     BATCH 2: 4-STEP STUDY SETUP FLOW
     ========================================= */

  // Step 1: Save Selected Exam(s)
  const examCheckboxes = document.querySelectorAll(".exam-checkbox");
  if (examCheckboxes.length > 0) {
    const stepForm = examCheckboxes[0].closest("form");
    if (stepForm) {
      stepForm.addEventListener("submit", (e) => {
        const chosenExams = Array.from(examCheckboxes)
          .filter((cb) => cb.checked)
          .map((cb) => {
            const card = cb.closest(".exam-card");
            const nameEl = card ? card.querySelector(".exam-name") : null;
            return nameEl ? nameEl.textContent.trim() : cb.value;
          });

        if (chosenExams.length === 0) {
          e.preventDefault();
          alert("Please select at least one exam to continue.");
          return;
        }
        localStorage.setItem("examprep_exams", chosenExams.join(", "));
      });
    }
  }

  // Step 2: Live Subject Counter & Save Selected Subjects
  const subjectCheckboxes = document.querySelectorAll(".subject-checkbox");
  const countTextEl = document.querySelector(".selected-count-text");
  if (subjectCheckboxes.length > 0) {
    const hasRequiredEnglish = Boolean(document.querySelector(".required-subject-card"));

    const updateSubjectCount = () => {
      const checkedCount = Array.from(subjectCheckboxes).filter((cb) => cb.checked).length;
      const total = checkedCount + (hasRequiredEnglish ? 1 : 0);
      if (countTextEl) {
        countTextEl.textContent = `${total} subject${total === 1 ? "" : "s"} selected`;
      }
    };

    updateSubjectCount();
    subjectCheckboxes.forEach((cb) => cb.addEventListener("change", updateSubjectCount));

    const subjectForm = subjectCheckboxes[0].closest("form");
    if (subjectForm) {
      subjectForm.addEventListener("submit", (e) => {
        const chosenSubjects = Array.from(subjectCheckboxes)
          .filter((cb) => cb.checked)
          .map((cb) => {
            const card = cb.closest(".subject-card");
            const labelEl = card ? card.querySelector(".subject-label") : null;
            return labelEl ? labelEl.textContent.trim() : cb.value;
          });

        if (chosenSubjects.length === 0) {
          e.preventDefault();
          alert("Please select at least one elective subject.");
          return;
        }

        if (hasRequiredEnglish) {
          chosenSubjects.unshift("Use of English");
        }
        localStorage.setItem("examprep_subjects", chosenSubjects.join(", "));
      });
    }
  }

  // Step 3: Save Study Preferences (Time, Period, Goal)
  const prefRadios = document.querySelectorAll(".pref-radio");
  if (prefRadios.length > 0) {
    const prefForm = prefRadios[0].closest("form");
    if (prefForm) {
      prefForm.addEventListener("submit", () => {
        const selectedTime = prefForm.querySelector(".time-card .pref-radio:checked");
        const selectedPeriod = prefForm.querySelector(".period-card .pref-radio:checked");
        const selectedGoal = prefForm.querySelector(".goal-card .pref-radio:checked");

        if (selectedTime) {
          localStorage.setItem("examprep_study_time", selectedTime.closest(".time-card").textContent.trim());
        }
        if (selectedPeriod) {
          localStorage.setItem("examprep_study_period", selectedPeriod.closest(".period-card").textContent.trim());
        }
        if (selectedGoal) {
          const goalLabel = selectedGoal.closest(".goal-card").querySelector(".goal-label");
          localStorage.setItem("examprep_study_goal", goalLabel ? goalLabel.textContent.trim() : "");
        }
      });
    }
  }

  // Step 4: Populate Profile Summary on Setup Complete Screen
  const summaryRows = document.querySelectorAll(".setup-complete-screen .summary-row");
  if (summaryRows.length > 0) {
    const savedExams = localStorage.getItem("examprep_exams");
    const savedSubjects = localStorage.getItem("examprep_subjects");
    const savedTime = localStorage.getItem("examprep_study_time");
    const savedGoal = localStorage.getItem("examprep_study_goal");

    summaryRows.forEach((row) => {
      const label = row.querySelector(".summary-label")?.textContent.toLowerCase() || "";
      const valEl = row.querySelector(".summary-value");
      if (!valEl) return;

      if (label.includes("exam") && savedExams) valEl.textContent = savedExams;
      if (label.includes("subject") && savedSubjects) valEl.textContent = savedSubjects;
      if (label.includes("time") && savedTime) valEl.textContent = savedTime;
      if (label.includes("goal") && savedGoal) valEl.textContent = savedGoal;
    });
  }

  /* === BATCH 3 WILL GO RIGHT BELOW THIS LINE === */
  /* =========================================
     BATCH 3: DASHBOARD, SYLLABUS & GO PREMIUM
     ========================================= */

  // 1. Personalize Student Dashboard Greeting & Stats
  const dashTitle = document.querySelector(".dash-title");
  if (dashTitle) {
    const studentName = localStorage.getItem("examprep_student_name");
    if (studentName) {
      dashTitle.textContent = `Welcome back, ${studentName}`;
    }

    // Update dashboard progress & stats if quiz history exists
    const savedQuizzes = Number(localStorage.getItem("examprep_quizzes_taken") || 0);
    const savedLastScore = localStorage.getItem("examprep_last_score_pct");

    if (savedLastScore !== null) {
      const progressPctEl = document.querySelector(".progress-percent");
      const progressFillEl = document.querySelector(".progress-fill");
      if (progressPctEl) progressPctEl.textContent = `${savedLastScore}%`;
      if (progressFillEl) progressFillEl.style.width = `${savedLastScore}%`;
    }

    if (savedQuizzes > 0) {
      const statCards = document.querySelectorAll(".stat-card");
      statCards.forEach((card) => {
        const label = card.querySelector(".stat-name")?.textContent.toLowerCase() || "";
        const valEl = card.querySelector(".stat-value");
        if (valEl && (label.includes("quiz") || label.includes("test") || label.includes("exam"))) {
          valEl.textContent = String(savedQuizzes);
        }
      });
    }

    // Reflect Premium status on the Go Premium banner
    const premiumBanner = document.querySelector(".go-premium-banner");
    if (premiumBanner && localStorage.getItem("examprep_is_premium") === "true") {
      premiumBanner.textContent = "👑 Premium Active";
    }
  }

  // 2. Save Active Subject When Clicking a Syllabus Subject Pill
  const syllabusPills = document.querySelectorAll(".syllabus-subject-pill");
  if (syllabusPills.length > 0) {
    syllabusPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const subjectName = pill.querySelector(".syllabus-subject-name")?.textContent.trim();
        if (subjectName) {
          localStorage.setItem("examprep_active_subject", subjectName);
        }
      });
    });
  }

  // 3. Handle Go Premium Subscription Click
  const subscribeBtn = document.querySelector(".premium-subscribe-btn");
  if (subscribeBtn) {
    if (localStorage.getItem("examprep_is_premium") === "true") {
      subscribeBtn.textContent = "Premium Active ✓";
    }

    subscribeBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.setItem("examprep_is_premium", "true");
      alert("🎉 Welcome to ExamPrep NG Premium! Unlimited mock exams & full analytics unlocked.");
      window.location.href = "./student-dashboard.html";
    });
  }

  /* === BATCH 4 WILL GO RIGHT BELOW THIS LINE === */
  /* =========================================
     BATCH 4: PRACTICE QUIZ & CBT MOCK EXAM
     ========================================= */

  // 1. Flag Question Button Toggle (Practice & CBT Screens)
  document.querySelectorAll(".flag-btn, .cbt-flag-btn").forEach((flagBtn) => {
    flagBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const isFlagged = flagBtn.getAttribute("aria-pressed") === "true";
      flagBtn.setAttribute("aria-pressed", String(!isFlagged));
      if (flagBtn.classList.contains("cbt-flag-btn")) {
        flagBtn.textContent = !isFlagged ? "🚩 Flagged" : "⚑ Flag";
      }
    });
  });

  // 2. Option Selection & Instant Feedback (Practice & CBT Screens)
  const optionRadios = document.querySelectorAll(".option-radio");
  if (optionRadios.length > 0) {
    const feedbackBox = document.querySelector(".feedback-box");

    optionRadios.forEach((radio) => {
      radio.addEventListener("change", () => {
        // Highlight active option card
        document.querySelectorAll(".option-card").forEach((c) => c.classList.remove("option-card-focused"));
        const activeCard = radio.closest(".option-card");
        if (activeCard) activeCard.classList.add("option-card-focused");

        // Save selected answer & increment quiz attempt tracker
        const chosenText = activeCard?.querySelector(".option-value")?.textContent.trim() || radio.value;
        localStorage.setItem("examprep_last_answer", chosenText);

        // If Practice screen has an instant feedback box, reveal and update it
        if (feedbackBox) {
          feedbackBox.style.display = "flex";
          const isCorrect = radio.dataset.correct === "true" || radio.value === "correct";
          if (radio.dataset.correct !== undefined) {
            feedbackBox.className = isCorrect ? "feedback-box feedback-correct" : "feedback-box";
            const headerEl = feedbackBox.querySelector(".feedback-header");
            if (headerEl) {
              headerEl.textContent = isCorrect ? "✔ Correct!" : "✖ Incorrect — Review the explanation below";
              headerEl.style.color = isCorrect ? "#15803d" : "#dc2626";
            }
          }
        }
      });
    });

    // Save quiz completion count when clicking Next / Submit on CBT or Practice
    const nextBtn = document.querySelector(".cbt-next-btn, .practice-screen .btn-primary");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        const prevCount = Number(localStorage.getItem("examprep_quizzes_taken") || 0);
        localStorage.setItem("examprep_quizzes_taken", String(prevCount + 1));

        const checkedRadio = document.querySelector(".option-radio:checked");
        const isCorrect = checkedRadio && (checkedRadio.dataset.correct === "true" || checkedRadio.value === "correct");
        localStorage.setItem("examprep_last_score_pct", isCorrect ? "85" : "75");
      });
    }
  }

  // 3. Live Countdown Timer on CBT Mock Exam Screen
  const cbtTimerEl = document.querySelector(".cbt-timer");
  if (cbtTimerEl) {
    const match = cbtTimerEl.textContent.match(/(\d+):(\d+)/);
    let totalSeconds = match ? parseInt(match[1], 10) * 60 + parseInt(match[2], 10) : 45 * 60;

    const cbtInterval = setInterval(() => {
      if (totalSeconds <= 0) {
        clearInterval(cbtInterval);
        window.location.href = "./time-up.html";
        return;
      }
      totalSeconds--;
      const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
      const secs = String(totalSeconds % 60).padStart(2, "0");
      cbtTimerEl.textContent = `⏱ ${mins}:${secs}`;
    }, 1000);
  }

  // 4. Auto-Submit Warning Ring Countdown (auto-submit.html)
  const ringTextEl = document.querySelector(".timer-ring-text");
  if (ringTextEl) {
    const match = ringTextEl.textContent.match(/(\d+):(\d+)/);
    let warnSeconds = match ? parseInt(match[1], 10) * 60 + parseInt(match[2], 10) : 10;

    const warnInterval = setInterval(() => {
      if (warnSeconds <= 0) {
        clearInterval(warnInterval);
        window.location.href = "./time-up.html";
        return;
      }
      warnSeconds--;
      const mins = String(Math.floor(warnSeconds / 60)).padStart(2, "0");
      const secs = String(warnSeconds % 60).padStart(2, "0");
      ringTextEl.textContent = `${mins}:${secs}`;
    }, 1000);
  }

  // 5. Time-Up Screen Auto-Redirect to Auto-Submitted Confirmation (time-up.html)
  const timeUpScreen = document.querySelector(".time-up-screen");
  if (timeUpScreen) {
    setTimeout(() => {
      window.location.href = "./auto-submitted.html";
    }, 3000);
  }

  /* === BATCH 5 WILL GO RIGHT BELOW THIS LINE === */
  /* =========================================
     BATCH 5: RESULTS, REVIEW & ANALYTICS
     ========================================= */

  // 1. Populate CBT Exam Result Screen
  const resultPctEl = document.querySelector(".result-percentage");
  if (resultPctEl) {
    const savedScore = localStorage.getItem("examprep_last_score_pct");
    if (savedScore !== null) {
      const scoreNum = Number(savedScore);
      const passed = scoreNum >= 50;
      const correctCount = Math.round((scoreNum / 100) * 40);

      resultPctEl.textContent = `${scoreNum}%`;

      const fractionEl = document.querySelector(".result-fraction");
      if (fractionEl) fractionEl.textContent = `${correctCount}/40`;

      const badgeEl = document.querySelector(".result-status-badge");
      if (badgeEl) {
        badgeEl.textContent = passed ? "PASSED" : "TRY AGAIN";
        badgeEl.style.backgroundColor = passed ? "#6ab06e" : "#fecaca";
        badgeEl.style.color = passed ? "#03154b" : "#991b1b";
      }
    }
  }

  // 2. Populate Active Subject on Review Answers Screen
  const masterySubjectEl = document.querySelector(".mastery-subject-name");
  if (masterySubjectEl) {
    const activeSubject = localStorage.getItem("examprep_active_subject");
    if (activeSubject) {
      masterySubjectEl.textContent = activeSubject;
    }
  }

  // 3. Analytics Period Pills (This week / This Month / This Term / All Time)
  const analyticsPills = document.querySelectorAll(".analytics-pill");
  if (analyticsPills.length > 0) {
    const periodStats = {
      "This week": { score: "85%", quizzes: "12", time: "4h 20m", accuracy: "78%" },
      "This Month": { score: "88%", quizzes: "46", time: "16h 10m", accuracy: "82%" },
      "This Term": { score: "91%", quizzes: "134", time: "48h 35m", accuracy: "86%" },
      "All Time": { score: "89%", quizzes: "210", time: "74h 50m", accuracy: "84%" }
    };

    analyticsPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        analyticsPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");

        const stats = periodStats[pill.textContent.trim()];
        const kpiMains = document.querySelectorAll(".analytics-kpi-main");
        if (stats && kpiMains.length >= 4) {
          kpiMains[0].textContent = stats.score;
          kpiMains[1].textContent = stats.quizzes;
          kpiMains[2].textContent = stats.time;
          kpiMains[3].textContent = stats.accuracy;
        }
      });
    });
  }

  // 4. Performance Trend Tabs (Week / Months / Overall) on Analytics & Progress
  const trendTabs = document.querySelectorAll(".trend-tab");
  if (trendTabs.length > 0) {
    const chartPoints = {
      Week: "20,75 68,62 116,68 164,52 212,60 260,40 305,46",
      Months: "20,85 68,70 116,58 164,45 212,38 260,30 305,24",
      Overall: "20,90 68,78 116,65 164,50 212,42 260,28 305,18"
    };

    trendTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const tabGroup = tab.closest(".trend-period-tabs");
        if (tabGroup) {
          tabGroup.querySelectorAll(".trend-tab").forEach((t) => t.classList.remove("active"));
        }
        tab.classList.add("active");

        const label = tab.textContent.trim();
        const card = tab.closest(".progress-card");
        const polyline = card ? card.querySelector("polyline") : document.querySelector("polyline");
        if (polyline && chartPoints[label]) {
          polyline.setAttribute("points", chartPoints[label]);
        }
      });
    });
  }

  /* === BATCH 6 WILL GO RIGHT BELOW THIS LINE === */
  /* =========================================
     BATCH 6: BOOKMARKS, FOCUS MODE & REPORT ISSUE
     ========================================= */

  // 1. Bookmarks Filter Pills, Individual Remove & Clear All
  const filterPills = document.querySelectorAll(".filter-pill");
  const bookmarkItems = document.querySelectorAll(".bookmark-item");

  if (filterPills.length > 0 && bookmarkItems.length > 0) {
    filterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        filterPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");

        const category = pill.textContent.trim().toLowerCase();
        bookmarkItems.forEach((item) => {
          const text = item.textContent.toLowerCase();
          item.style.display = category === "all" || text.includes(category) ? "flex" : "none";
        });
      });
    });
  }

  // Remove individual bookmark item on ribbon click
  document.querySelectorAll(".bookmark-ribbon-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".bookmark-item");
      if (item) item.remove();
      if (document.querySelectorAll(".bookmark-item").length === 0) {
        window.location.href = "./bookmarks-empty.html";
      }
    });
  });

  // Clear All Bookmarks button
  const clearAllBtn = document.querySelector(".clear-all-btn");
  if (clearAllBtn) {
    clearAllBtn.addEventListener("click", () => {
      window.location.href = "./bookmarks-empty.html";
    });
  }

  // 2. Focus Mode Settings Toggles Persistence
  const focusSwitches = document.querySelectorAll(".focused-settings-screen .ios-switch input");
  if (focusSwitches.length > 0) {
    // Restore saved switch states
    focusSwitches.forEach((sw, idx) => {
      const saved = localStorage.getItem(`examprep_focus_switch_${idx}`);
      if (saved !== null) sw.checked = saved === "true";
    });

    const saveFocusBtn = document.querySelector(".focused-save-btn");
    if (saveFocusBtn) {
      saveFocusBtn.addEventListener("click", () => {
        focusSwitches.forEach((sw, idx) => {
          localStorage.setItem(`examprep_focus_switch_${idx}`, String(sw.checked));
        });
      });
    }
  }

  // 3. Report an Issue File Attachment Preview & Submit
  const reportForm = document.querySelector(".report-form");
  if (reportForm) {
    const fileInput = reportForm.querySelector('input[type="file"]');
    const attachLabel = reportForm.querySelector(".attach-label");

    if (fileInput && attachLabel) {
      fileInput.addEventListener("change", () => {
        if (fileInput.files && fileInput.files.length > 0) {
          attachLabel.textContent = `Attached: ${fileInput.files[0].name}`;
        }
      });
    }

    reportForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const textarea = reportForm.querySelector(".report-textarea");
      if (textarea && !textarea.value.trim()) {
        alert("Please describe the issue before submitting.");
        textarea.focus();
        return;
      }
      window.location.href = "./report-sent.html";
    });
  }
});