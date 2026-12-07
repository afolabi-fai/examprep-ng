// Auto-redirect logged-in users to their role's dashboard
let userDataText = localStorage.getItem("examprep_user_data") || "{}";
let savedUser = {};
try {
  savedUser = JSON.parse(userDataText);
} catch (err) {
  console.warn("Could not read saved user profile.", err);
}
if (!savedUser || typeof savedUser !== "object") savedUser = {};

let currentPage = window.location.pathname;

if (savedUser.role === "teacher" && currentPage.includes("dashboard.html") && !currentPage.includes("teacher-dashboard.html")) {
  window.location.href = "teacher-dashboard.html";
} else if (savedUser.role === "admin" && currentPage.includes("dashboard.html") && !currentPage.includes("admin-dashboard.html")) {
  window.location.href = "admin-dashboard.html";
}

const API_BASE = "https://examprep-ng-api.onrender.com/api/v1";
const STUDENT_NAV = [
  ["Dashboard", "./dashboard.html", ["dashboard.html"]],
  ["Practice", "./subjects.html", ["practice.html", "subjects.html", "cbt-exam.html", "syllabus.html"]],
  ["My Quizzes", "./my-quizzes.html", ["my-quizzes.html", "quiz-result.html"]],
  ["Analytics", "./analytics.html", ["analytics.html"]],
  ["Study Plan", "./study-plan.html", ["study-plan.html"]],
  ["Bookmarks", "./bookmarks.html", ["bookmarks.html"]],
  ["Profile", "./profile.html", ["profile.html"]],
  ["Settings", "./settings.html", ["settings.html"]],
  ["Logout", "./login.html", []]
];
const TEACHER_NAV = [
  ["Dashboard", "./teacher-dashboard.html", ["teacher-dashboard.html"]],
  ["Submissions", "./submissions.html", ["submissions.html"]],
  ["Create Quiz", "./teacher-dashboard.html#create-class-button", []],
  ["Profile", "./profile.html", ["profile.html"]],
  ["Settings", "./settings.html", ["settings.html"]],
  ["Logout", "./login.html", []]
];
const SUBJECT_SYLLABUS = {
  "Mathematics": [
    { topic: "Number and Numeration", subtopics: ["Number bases and conversions", "Fractions, decimals and percentages", "Indices, logarithms and surds", "Approximation and significant figures"] },
    { topic: "Algebra", subtopics: ["Algebraic expressions and factorisation", "Linear equations and inequalities", "Simultaneous equations", "Quadratic equations and graphs"] },
    { topic: "Geometry and Mensuration", subtopics: ["Angles, polygons and circles", "Congruence and similarity", "Perimeter, area and volume", "Coordinate geometry"] },
    { topic: "Statistics and Probability", subtopics: ["Data presentation and averages", "Range and measures of spread", "Probability of simple events", "Frequency distributions"] }
  ],
  "English Language": [
    { topic: "Comprehension", subtopics: ["Main ideas and supporting details", "Inference and implied meaning", "Tone, mood and writer's purpose", "Vocabulary in context"] },
    { topic: "Lexis and Structure", subtopics: ["Word classes and sentence patterns", "Tenses and concord", "Clauses and phrases", "Prepositions and conjunctions"] },
    { topic: "Oral English", subtopics: ["Vowel and consonant sounds", "Syllable stress", "Word stress and intonation", "Rhymes and sound contrasts"] },
    { topic: "Summary and Continuous Writing", subtopics: ["Identifying key points", "Concise sentence construction", "Paragraph development", "Formal and informal writing"] }
  ],
  "Physics": [
    { topic: "Mechanics", subtopics: ["Scalars, vectors and motion", "Newton's laws and momentum", "Work, energy and power", "Circular motion and equilibrium"] },
    { topic: "Waves and Optics", subtopics: ["Wave properties and sound", "Reflection and refraction", "Lenses and optical instruments", "Electromagnetic waves"] },
    { topic: "Heat and Properties of Matter", subtopics: ["Temperature and thermal expansion", "Heat transfer and gas laws", "States of matter", "Pressure and fluid behavior"] },
    { topic: "Electricity and Magnetism", subtopics: ["Electric charge and fields", "Current, voltage and resistance", "Magnetic fields and induction", "Electrical energy and circuits"] }
  ],
  "Chemistry": [
    { topic: "Atomic Structure and Bonding", subtopics: ["Atoms, isotopes and electronic configuration", "Periodic table and periodicity", "Ionic and covalent bonding", "Chemical formulae and equations"] },
    { topic: "States of Matter and Separation", subtopics: ["Gas laws and kinetic theory", "Mixtures and pure substances", "Filtration, distillation and chromatography", "Solubility and crystallisation"] },
    { topic: "Acids, Bases and Salts", subtopics: ["Properties and reactions", "pH and indicators", "Neutralisation and salt preparation", "Oxides and common salts"] },
    { topic: "Organic Chemistry", subtopics: ["Hydrocarbons and homologous series", "Isomerism and nomenclature", "Alcohols, acids and esters", "Polymers and petrochemicals"] }
  ],
  "Biology": [
    { topic: "Cell Biology and Organisation", subtopics: ["Cell structures and functions", "Plant and animal cells", "Tissues, organs and systems", "Cell division and specialisation"] },
    { topic: "Nutrition and Transport", subtopics: ["Photosynthesis and plant nutrition", "Human digestion and balanced diet", "Transport in plants", "Circulatory system and blood"] },
    { topic: "Ecology", subtopics: ["Ecosystems and habitats", "Food chains and energy flow", "Population and ecological factors", "Conservation and human impact"] },
    { topic: "Genetics and Evolution", subtopics: ["Genes, chromosomes and inheritance", "Variation and adaptation", "Natural selection", "Basic principles of evolution"] }
  ],
  "Economics": [
    { topic: "Basic Economic Concepts", subtopics: ["Scarcity, choice and opportunity cost", "Scale of preference", "Production and factors of production", "Economic systems"] },
    { topic: "Demand, Supply and Price", subtopics: ["Demand schedules and curves", "Supply and market equilibrium", "Elasticity of demand and supply", "Price determination"] },
    { topic: "National Income and Money", subtopics: ["Measures of national income", "Circular flow of income", "Functions and forms of money", "Inflation and monetary policy"] },
    { topic: "Public Finance and Development", subtopics: ["Government revenue and expenditure", "Taxation and public debt", "Economic growth and development", "International trade and balance of payments"] }
  ]
};

function getLocalBookmarks() {
  try {
    const saved = JSON.parse(localStorage.getItem("examprep_bookmarks") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (err) {
    console.warn("Could not read saved bookmarks.", err);
    return [];
  }
}

function saveLocalBookmarks(bookmarks) {
  localStorage.setItem("examprep_bookmarks", JSON.stringify(bookmarks));
}

function createBookmarkRecord(question, subjectName) {
  const text = question.stem_text || question.question || question.questionText || "";
  const subject = typeof question.subject === "string"
    ? question.subject
    : (question.subject && question.subject.name) || subjectName || "General";
  const questionId = question._id || question.id ||
    (subject.toLowerCase() + ":" + text.trim().toLowerCase());
  return {
    id: String(questionId),
    question: text,
    options: Array.isArray(question.options) ? question.options : [],
    subject: subject,
    explanation: question.explanation_text || question.explanation || "",
    correctOption: question.correct_option || question.correctOption || ""
  };
}

function toggleLocalBookmark(record) {
  const bookmarks = getLocalBookmarks();
  const existingIndex = bookmarks.findIndex(function (item) { return item.id === record.id; });
  if (existingIndex >= 0) {
    bookmarks.splice(existingIndex, 1);
    saveLocalBookmarks(bookmarks);
    return false;
  }
  bookmarks.push(record);
  saveLocalBookmarks(bookmarks);
  return true;
}

function renderTopicNotes(container, subject, topic) {
  if (!container) return;
  container.replaceChildren();
  const title = document.createElement("h2");
  title.textContent = subject + " · " + topic.topic;
  const intro = document.createElement("p");
  intro.textContent = "Review these key areas, then practise questions for " + subject + ".";
  const list = document.createElement("ul");
  topic.subtopics.forEach(function (subtopic) {
    const item = document.createElement("li");
    item.textContent = subtopic;
    list.appendChild(item);
  });
  const practice = document.createElement("a");
  practice.className = "btn btn-blue";
  practice.href = "./practice.html?subject=" + encodeURIComponent(subject);
  practice.textContent = "Practise " + subject;
  container.append(title, intro, list, practice);
  container.hidden = false;
  container.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function renderNavigation() {
  const filename = window.location.pathname.split("/").pop() || "index.html";
  const isTeacherPage = filename === "teacher-dashboard.html" || filename === "submissions.html";
  const isTeacher = savedUser.role === "teacher" || isTeacherPage;
  const isAdmin = savedUser.role === "admin";
  if (isAdmin && !isTeacherPage) return;

  document.querySelectorAll(".nav-list").forEach(function (navList) {
    const items = isTeacher ? TEACHER_NAV : STUDENT_NAV;
    navList.innerHTML = items.map(function (item) {
      const active = item[2].indexOf(filename) !== -1 ? " active" : "";
      return '<a href="' + item[1] + '" class="nav-link' + active + '">' + item[0] + "</a>";
    }).join("");
  });
  const sidebar = document.querySelector(".sidebar");
  if (!isTeacher && !isAdmin && sidebar && !sidebar.querySelector(".premium-sidebar-cta")) {
    const logo = sidebar.querySelector(".logo");
    if (logo) {
      const premiumLink = document.createElement("a");
      premiumLink.className = "premium-sidebar-cta";
      premiumLink.href = "./manage-subscription.html";
      premiumLink.textContent = "Go Premium";
      logo.insertAdjacentElement("afterend", premiumLink);
    }
  }
}

// Helper function to send requests to the backend API
async function apiRequest(endpoint, method = "GET", body = null) {
  const token = localStorage.getItem("examprep_token");
  const headers = {
    "Content-Type": "application/json"
  };

  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }

  const options = {
    method: method,
    headers: headers
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(API_BASE + endpoint, options);
  const result = await response.json();

  if (!response.ok) {
    let message = "Something went wrong";
    if (result.error && result.error.message) {
      message = result.error.message;
    }
    const err = new Error(message);
    err.status = response.status;
    if (result.error && result.error.code) {
      err.code = result.error.code;
    }
    throw err;
  }

  return result;
}

// Send user to the right dashboard based on their role
function redirectByRole(role) {
  if (role === "admin") {
    window.location.href = "./admin-dashboard.html";
  } else if (role === "teacher") {
    window.location.href = "./teacher-dashboard.html";
  } else {
    window.location.href = "./dashboard.html";
  }
}

function getQuizHistory() {
  let history = [];
  try {
    history = JSON.parse(localStorage.getItem("examprep_quiz_history") || "[]");
  } catch (err) {
    console.warn("Could not read saved quiz history.", err);
  }
  if (!Array.isArray(history)) history = [];

  if (history.length === 0 && !localStorage.getItem("examprep_quiz_history")) {
    try {
      const previous = JSON.parse(localStorage.getItem("examprep_study_metrics") || "{}");
      if (Number(previous.studySeconds) > 0 || Number(previous.correctAnswers) > 0) {
        history.push({
          durationSeconds: Math.max(0, Number(previous.studySeconds) || 0),
          correctCount: Math.max(0, Number(previous.correctAnswers) || 0),
          totalQuestions: Math.max(0, Number(previous.totalQuestionsAnswered) || 0),
          subject: "",
          questionsReview: [],
          completedAt: new Date().toISOString(),
          legacyMetrics: true
        });
        localStorage.setItem("examprep_quiz_history", JSON.stringify(history));
      }
    } catch (err) {
      console.warn("Could not migrate saved study metrics.", err);
    }
  }
  return history;
}

function getLocalStudyMetrics() {
  return getQuizHistory().reduce(function (total, quiz) {
    total.studySeconds += Math.max(0, Number(quiz.durationSeconds) || 0);
    total.correctAnswers += Math.max(0, Number(quiz.correctCount) || 0);
    total.totalQuestionsAnswered += Math.max(0, Number(quiz.totalQuestions) || 0);
    return total;
  }, { studySeconds: 0, correctAnswers: 0, totalQuestionsAnswered: 0 });
}

function recordLocalStudyMetrics(durationSeconds, correctCount, totalQuestions, subject, questionsReview, mode) {
  const history = getQuizHistory();
  const entry = {
    durationSeconds: Math.max(0, Math.floor(Number(durationSeconds) || 0)),
    correctCount: Math.max(0, Math.floor(Number(correctCount) || 0)),
    totalQuestions: Math.max(0, Math.floor(Number(totalQuestions) || 0)),
    subject: subject || "",
    questionsReview: Array.isArray(questionsReview) ? questionsReview : [],
    completedAt: new Date().toISOString(),
    mode: mode || "practice"
  };
  history.push(entry);
  localStorage.setItem("examprep_quiz_history", JSON.stringify(history));
  localStorage.setItem("examprep_study_metrics", JSON.stringify(getLocalStudyMetrics()));
  return entry;
}

function renderSubjectPerformance(container, history, focusNote) {
  if (!container) return;
  const names = ["Mathematics", "English Language", "Physics", "Chemistry", "Biology", "Economics"];
  const scores = {};
  names.forEach(function (name) {
    scores[name] = { correct: 0, total: 0 };
  });
  history.forEach(function (quiz) {
    const subject = String(quiz.subject || "").toLowerCase();
    const name = names.find(function (candidate) {
      return candidate.toLowerCase() === subject ||
        (candidate === "English Language" && subject === "english");
    });
    if (name) {
      scores[name].correct += Math.max(0, Number(quiz.correctCount) || 0);
      scores[name].total += Math.max(0, Number(quiz.totalQuestions) || 0);
    }
  });

  container.replaceChildren();
  let weakestName = "";
  let weakestScore = 101;
  names.forEach(function (name) {
    const data = scores[name];
    const pct = data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0;
    if (data.total > 0 && pct < weakestScore) {
      weakestScore = pct;
      weakestName = name;
    }

    const row = document.createElement("div");
    const label = document.createElement("div");
    label.style.cssText = "display:flex;justify-content:space-between;font-size:14px;font-weight:600;margin-bottom:6px;";
    const subjectLabel = document.createElement("span");
    subjectLabel.textContent = name;
    const scoreLabel = document.createElement("span");
    scoreLabel.textContent = pct + "%";
    label.append(subjectLabel, scoreLabel);

    const track = document.createElement("div");
    track.style.cssText = "height:8px;background:#e2e8f0;border-radius:99px;";
    const fill = document.createElement("div");
    fill.style.cssText = "height:100%;border-radius:99px;background:#0066eb;width:" + pct + "%;";
    track.appendChild(fill);
    row.append(label, track);
    container.appendChild(row);
  });
  if (focusNote) {
    focusNote.textContent = weakestName
      ? weakestName + " needs the most attention."
      : "Complete a quiz to see your focus areas.";
  }
}

function getCurrentStudyStreak(history) {
  const days = {};
  history.forEach(function (quiz) {
    const date = new Date(quiz.completedAt || 0);
    if (!Number.isNaN(date.getTime())) {
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      days[date.getFullYear() + "-" + month + "-" + day] = true;
    }
  });
  const completedDays = Object.keys(days).sort().reverse();
  if (completedDays.length === 0) return 0;

  const today = new Date();
  const currentKey = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");
  const latestKey = completedDays[0];
  const currentDay = Date.parse(currentKey + "T00:00:00Z");
  const latestDay = Date.parse(latestKey + "T00:00:00Z");
  const dayGap = Math.round((currentDay - latestDay) / 86400000);
  if (dayGap > 1) return 0;

  let streak = 0;
  let expected = latestDay;
  for (let i = 0; i < completedDays.length; i++) {
    if (Date.parse(completedDays[i] + "T00:00:00Z") !== expected) break;
    streak += 1;
    expected -= 86400000;
  }
  return streak;
}

function renderPerformanceTrend(history, lineId) {
  const line = document.getElementById(lineId);
  if (!line) return;
  const svg = line.closest("svg");
  line.setAttribute("points", "");
  if (!svg) return;
  svg.querySelectorAll("circle").forEach(function (circle) { circle.remove(); });

  const completed = history.slice().sort(function (a, b) {
    return new Date(a.completedAt || 0) - new Date(b.completedAt || 0);
  }).slice(-7);
  if (completed.length === 0) return;
  const points = completed.map(function (quiz, index) {
    const total = Number(quiz.totalQuestions) || 0;
    const correct = Number(quiz.correctCount) || 0;
    const pct = total > 0 ? correct / total : 0;
    const x = completed.length === 1 ? 162 : 20 + (285 * index / (completed.length - 1));
    const y = 100 - Math.round(pct * 80);
    return { x: Math.round(x), y: y };
  });
  line.setAttribute("points", points.map(function (point) { return point.x + "," + point.y; }).join(" "));
  points.forEach(function (point) {
    const marker = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    marker.setAttribute("cx", point.x);
    marker.setAttribute("cy", point.y);
    marker.setAttribute("r", "4");
    marker.setAttribute("fill", "#0066eb");
    svg.appendChild(marker);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  const token = localStorage.getItem("examprep_token");
  renderNavigation();
  const quizHistory = getQuizHistory();
  const focusModeButtons = document.querySelectorAll("#focus-mode-toggle");
  const focusModeNote = document.querySelector(".focus-mode-note");

  function setFocusMode(enabled, requestFullscreen) {
    document.body.classList.toggle("focus-mode-active", enabled);
    focusModeButtons.forEach(function (button) {
      button.textContent = "Focus Mode: " + (enabled ? "ON" : "OFF");
      button.setAttribute("aria-pressed", enabled ? "true" : "false");
    });

    if (enabled && requestFullscreen) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function (err) {
          if (focusModeNote) {
            focusModeNote.textContent = "Web Focus Mode hides site distractions. Fullscreen was not available; it cannot lock other device apps.";
          }
          console.info("Browser fullscreen was not enabled.", err);
        });
      } else if (focusModeNote) {
        focusModeNote.textContent = "Web Focus Mode hides site distractions; fullscreen is not supported by this browser and other device apps cannot be locked.";
      }
    } else if (!enabled && document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(function (err) {
        console.info("Browser fullscreen could not be exited.", err);
      });
    }
  }

  if (window.location.pathname.endsWith("practice.html")) {
    setFocusMode(true);
  }
  focusModeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      setFocusMode(!document.body.classList.contains("focus-mode-active"), true);
    });
  });

  function renderSubjectTopics(topicContainer, notesContainer, subject) {
    if (!topicContainer) return;
    topicContainer.replaceChildren();
    const topics = SUBJECT_SYLLABUS[subject] || [];
    topics.forEach(function (topic) {
      const card = document.createElement("article");
      card.className = "study-topic-card card";
      const title = document.createElement("h3");
      title.textContent = topic.topic;
      const subtopicSummary = document.createElement("p");
      subtopicSummary.textContent = topic.subtopics.join(" · ");
      const learn = document.createElement("button");
      learn.type = "button";
      learn.className = "btn btn-blue";
      learn.textContent = "Learn";
      learn.addEventListener("click", function () {
        localStorage.setItem("examprep_selected_topic", JSON.stringify({
          subject: subject,
          topic: topic.topic
        }));
        renderTopicNotes(notesContainer, subject, topic);
      });
      card.append(title, subtopicSummary, learn);
      topicContainer.appendChild(card);
    });
  }

  function initStudyBrowser(subjectContainer, topicContainer, notesContainer) {
    if (!subjectContainer) return;
    const subjects = Object.keys(SUBJECT_SYLLABUS);
    let selectedSubject = subjects[0];
    try {
      const saved = JSON.parse(localStorage.getItem("examprep_selected_subject") || "null");
      if (saved && SUBJECT_SYLLABUS[saved.name]) selectedSubject = saved.name;
    } catch (err) {
      console.warn("Could not read the selected subject.", err);
    }

    function selectSubject(subject) {
      selectedSubject = subject;
      localStorage.setItem("examprep_selected_subject", JSON.stringify({ name: subject }));
      subjectContainer.querySelectorAll(".study-subject-button").forEach(function (button) {
        const active = button.dataset.subject === subject;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
      });
      if (notesContainer) {
        notesContainer.hidden = true;
        notesContainer.replaceChildren();
      }
      renderSubjectTopics(topicContainer, notesContainer, subject);
    }

    subjectContainer.replaceChildren();
    subjects.forEach(function (subject) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "study-subject-button";
      button.dataset.subject = subject;
      button.textContent = subject;
      button.addEventListener("click", function (event) {
        event.preventDefault();
        selectSubject(subject);
      });
      subjectContainer.appendChild(button);
    });
    selectSubject(selectedSubject);
  }

  initStudyBrowser(
    document.getElementById("study-plan-subjects"),
    document.getElementById("study-plan-topics"),
    document.getElementById("study-plan-notes")
  );
  initStudyBrowser(
    document.getElementById("syllabus-subject-list"),
    document.getElementById("syllabus-topics"),
    document.getElementById("syllabus-notes")
  );
  const syllabusSearch = document.getElementById("subject-search");
  if (syllabusSearch) {
    syllabusSearch.addEventListener("input", function () {
      const query = syllabusSearch.value.trim().toLowerCase();
      document.querySelectorAll("#syllabus-subject-list .study-subject-button").forEach(function (button) {
        button.hidden = !button.dataset.subject.toLowerCase().includes(query);
      });
    });
  }

  const localMetrics = getLocalStudyMetrics();
  const studyHours = Math.floor(localMetrics.studySeconds / 3600);
  const studyMinutes = Math.floor((localMetrics.studySeconds % 3600) / 60);
  const accuracyRate = localMetrics.totalQuestionsAnswered > 0
    ? Math.round((localMetrics.correctAnswers / localMetrics.totalQuestionsAnswered) * 100)
    : 0;
  document.querySelectorAll("[data-study-time]").forEach(function (element) {
    element.textContent = studyHours + "h " + studyMinutes + "m";
  });
  document.querySelectorAll("[data-accuracy-rate]").forEach(function (element) {
    element.textContent = accuracyRate + "%";
  });
  document.querySelectorAll("[data-subject-performance]").forEach(function (container) {
    const note = document.getElementById(container.id.indexOf("analytics") === 0
      ? "analytics-focus-note"
      : "dashboard-focus-note");
    renderSubjectPerformance(container, quizHistory, note);
  });

  const completedQuizCount = quizHistory.length;
  const totalCorrect = localMetrics.correctAnswers;
  const totalQuestions = localMetrics.totalQuestionsAnswered;
  const averageScore = totalQuestions > 0
    ? Math.round((totalCorrect / totalQuestions) * 100)
    : 0;
  const dashboardProgress = document.getElementById("dashboard-progress");
  const dashboardProgressFill = document.getElementById("dashboard-progress-fill");
  const dashboardPracticeCount = document.getElementById("dashboard-practice-count");
  const dashboardPracticeRemaining = document.getElementById("dashboard-practice-remaining");
  const dashboardAverageScore = document.getElementById("dashboard-average-score");
  const dashboardStreak = document.getElementById("dashboard-streak");
  const dashboardLatestScore = document.getElementById("dashboard-latest-score");
  const analyticsOverallScore = document.getElementById("analytics-overall-score");
  const analyticsQuizCount = document.getElementById("analytics-quizzes-taken");
  const goal = 20;
  const progress = Math.min(100, Math.round((completedQuizCount / goal) * 100));
  if (dashboardProgress) dashboardProgress.textContent = progress + "% 🏆";
  if (dashboardProgressFill) dashboardProgressFill.style.width = progress + "%";
  if (dashboardPracticeCount) dashboardPracticeCount.textContent = completedQuizCount + "/" + goal;
  if (dashboardPracticeRemaining) {
    dashboardPracticeRemaining.textContent = Math.max(0, goal - completedQuizCount) + " practices to go";
  }
  if (dashboardAverageScore) dashboardAverageScore.textContent = averageScore + "%";
  if (dashboardStreak) dashboardStreak.textContent = String(getCurrentStudyStreak(quizHistory));
  if (dashboardLatestScore) {
    const latest = quizHistory[quizHistory.length - 1];
    const latestScore = latest && Number(latest.totalQuestions) > 0
      ? Math.round((Number(latest.correctCount) / Number(latest.totalQuestions)) * 100)
      : 0;
    dashboardLatestScore.textContent = "Latest: " + latestScore + "%";
  }
  if (analyticsOverallScore) analyticsOverallScore.textContent = averageScore + "%";
  if (analyticsQuizCount) analyticsQuizCount.textContent = String(completedQuizCount);
  renderPerformanceTrend(quizHistory, "dashboard-performance-line");
  renderPerformanceTrend(quizHistory, "analytics-line");

  const firstName = String(savedUser.full_name || localStorage.getItem("examprep_user") || "").trim().split(/\s+/)[0];
  const dashboardWelcomeText = document.getElementById("welcome-text");
  if (dashboardWelcomeText && firstName) {
    dashboardWelcomeText.textContent = "Track your learning journey, " + firstName + ".";
  }

  const profileName = document.getElementById("profile-name");
  const profileEmail = document.getElementById("profile-email");
  const profileRole = document.getElementById("profile-role");
  const profilePhone = document.getElementById("profile-phone");
  const settingsName = document.getElementById("settings-name");
  const settingsEmail = document.getElementById("settings-email");
  const settingsRole = document.getElementById("settings-role");
  const settingsPhone = document.getElementById("settings-phone");
  const localUserData = localStorage.getItem("examprep_user_data");
  let userData = {};
  if (localUserData) {
    try {
      userData = JSON.parse(localUserData);
    } catch (err) {
      console.warn("Could not read saved user profile.", err);
    }
  }
  if (!userData || typeof userData !== "object") userData = {};
  const userName = userData.full_name || localStorage.getItem("examprep_user") || "Not set";
  const userEmail = userData.email || "Not set";
  const userRole = userData.role || "Not set";
  const userPhone = userData.phone || "Not set";
  if (profileName) profileName.textContent = userName;
  if (profileEmail) profileEmail.textContent = userEmail;
  if (profileRole) profileRole.textContent = userRole;
  if (profilePhone) profilePhone.textContent = userPhone;
  if (settingsName) settingsName.textContent = userName;
  if (settingsEmail) settingsEmail.textContent = userEmail;
  if (settingsRole) settingsRole.textContent = userRole;
  if (settingsPhone) settingsPhone.textContent = userPhone;

  const settingsForm = document.getElementById("settings-form");
  const reminderToggle = document.getElementById("study-reminders");
  if (reminderToggle) {
    let savedSettings = {};
    try {
      savedSettings = JSON.parse(localStorage.getItem("examprep_local_settings") || "{}");
    } catch (err) {
      console.warn("Could not read saved settings.", err);
    }
    if (!savedSettings || typeof savedSettings !== "object") savedSettings = {};
    reminderToggle.checked = savedSettings.studyReminders === true;
  }
  if (settingsForm && reminderToggle) {
    settingsForm.addEventListener("submit", function (e) {
      e.preventDefault();
      localStorage.setItem("examprep_local_settings", JSON.stringify({
        studyReminders: reminderToggle.checked
      }));
      const savedNotice = document.getElementById("settings-saved");
      if (savedNotice) savedNotice.textContent = "Your local settings have been saved.";
    });
  }

  // =========================================================
  // 1. SIGN UP PAGE (signup.html) -> POST /auth/register
  // =========================================================
  const signupForm = document.getElementById("signup-form");
  if (signupForm) {
    signupForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const submitBtn = signupForm.querySelector("button[type='submit']");
      let fullName = "";
      if (signupForm.full_name) {
        fullName = signupForm.full_name.value.trim();
      } else if (signupForm.username) {
        fullName = signupForm.username.value.trim();
      }

      const email = signupForm.email.value.trim();
      const password = signupForm.password.value;
      const role = signupForm.role ? signupForm.role.value : "student";

      const payload = {
        full_name: fullName,
        email: email,
        password: password,
        role: role
      };

      if (signupForm.phone && signupForm.phone.value.trim() !== "") {
        payload.phone = signupForm.phone.value.trim();
      }

      try {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Creating account...";
        }

        await apiRequest("/auth/register", "POST", payload);

        localStorage.setItem("examprep_pending_email", email);
        localStorage.setItem("examprep_user", fullName);
        window.location.href = "./verify-email.html";
      } catch (err) {
        alert(err.message);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Create Account";
        }
      }
    });
  }

  // =========================================================
  // 2. EMAIL VERIFICATION PAGE (verify-email.html)
  // =========================================================
  const otpInputs = document.querySelectorAll(".otp-row input");
  otpInputs.forEach(function (input, index) {
    input.addEventListener("input", function () {
      if (input.value && otpInputs[index + 1]) {
        otpInputs[index + 1].focus();
      }
    });

    input.addEventListener("keydown", function (e) {
      if (e.key === "Backspace" && !input.value && otpInputs[index - 1]) {
        otpInputs[index - 1].focus();
      }
    });
  });

  const otpForm = document.getElementById("otp-form");
  const resendBtn = document.getElementById("resend-otp-btn");
  const otpCountdownMessage = document.getElementById("otp-countdown-message");
  let otpCountdownId = null;
  let otpSecondsRemaining = 59;

  function startOtpCountdown() {
    if (!resendBtn) return;
    if (otpCountdownId) clearInterval(otpCountdownId);
    otpSecondsRemaining = 59;
    resendBtn.disabled = true;
    const renderOtpCountdown = function () {
      const minutes = String(Math.floor(otpSecondsRemaining / 60)).padStart(2, "0");
      const seconds = String(otpSecondsRemaining % 60).padStart(2, "0");
      resendBtn.textContent = "Resend OTP (" + minutes + ":" + seconds + ")";
      if (otpCountdownMessage) {
        otpCountdownMessage.textContent = otpSecondsRemaining > 0
          ? "You can request another code in " + minutes + ":" + seconds + "."
          : "You can request another code now.";
      }
    };
    renderOtpCountdown();
    otpCountdownId = setInterval(function () {
      otpSecondsRemaining = Math.max(0, otpSecondsRemaining - 1);
      renderOtpCountdown();
      if (otpSecondsRemaining === 0) {
        clearInterval(otpCountdownId);
        otpCountdownId = null;
        resendBtn.disabled = false;
        resendBtn.textContent = "Resend OTP";
      }
    }, 1000);
  }

  if (resendBtn) startOtpCountdown();

  if (otpForm) {
    otpForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const submitBtn = otpForm.querySelector("button[type='submit']");
      const email = localStorage.getItem("examprep_pending_email");
      let code = "";
      otpInputs.forEach(function (input) {
        code = code + input.value.trim();
      });

      if (!email) {
        alert("Missing email session. Please sign up or log in again.");
        return;
      }
      if (code.length !== 6) {
        alert("Please enter all 6 digits of your verification code.");
        return;
      }

      try {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Verifying...";
        }

        const res = await apiRequest("/auth/verify-otp", "POST", {
          email: email,
          code: code
        });

        localStorage.setItem("examprep_token", res.data.token);
        localStorage.setItem("examprep_user_data", JSON.stringify(res.data.user));
        localStorage.setItem("examprep_user", res.data.user.full_name);
        localStorage.removeItem("examprep_pending_email");

        window.location.href = "./email-verified.html";
      } catch (err) {
        alert(err.message);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Verify";
        }
      }
    });
  }

  if (resendBtn) {
    resendBtn.addEventListener("click", async function () {
      if (resendBtn.disabled) return;
      startOtpCountdown();
      const email = localStorage.getItem("examprep_pending_email");
      if (!email) {
        alert("No pending email found. Please sign up again.");
        return;
      }

      try {
        const res = await apiRequest("/auth/resend-otp", "POST", { email: email });
        alert(res.message || "A new verification code has been sent.");
      } catch (err) {
        alert(err.message);
      }
    });
  }

  // =========================================================
  // 3. LOGIN PAGE (login.html) -> POST /auth/login
  // =========================================================
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const submitBtn = loginForm.querySelector("button[type='submit']");
      const email = loginForm.email.value.trim();
      const password = loginForm.password.value;

      try {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Logging in...";
        }

        const res = await apiRequest("/auth/login", "POST", {
          email: email,
          password: password
        });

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
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Sign In";
        }
      }
    });
  }

  // =========================================================
  // 4. USER GREETING (dashboard.html & syllabus.html)
  // =========================================================
  const welcomeText = document.getElementById("welcome-text");
  const helloHeading = document.getElementById("hello-heading");
  const savedUserName = userData.full_name || localStorage.getItem("examprep_user") || "";

  if (welcomeText && savedUserName) {
    welcomeText.textContent = "Track your learning journey, " + savedUserName.split(/\s+/)[0] + ".";
  }
  if (helloHeading && savedUserName) {
    helloHeading.textContent = "Hello, " + savedUserName.split(/\s+/)[0] + "!";
  }

  if (token && (welcomeText || helloHeading)) {
    apiRequest("/users/me")
      .then(function (res) {
        if (res.data && res.data.user) {
          const user = res.data.user;
          localStorage.setItem("examprep_user_data", JSON.stringify(user));
          localStorage.setItem("examprep_user", user.full_name);

          if (welcomeText) {
            welcomeText.textContent = "Track your learning journey, " + user.full_name.split(/\s+/)[0] + ".";
          }
          if (helloHeading) {
            helloHeading.textContent = "Hello, " + user.full_name.split(" ")[0] + "!";
          }
        }
      })
      .catch(function () {});
  }

  // Dashboard and analytics metrics are rendered from the unified local quiz history above.

  // =========================================================
  // 6. SUBJECTS & SYLLABUS PAGES (subjects.html & syllabus.html)
  // =========================================================
  const subjectGrid = document.getElementById("subject-grid");
  if (subjectGrid) {
    function updateSubjectTile(tile, subjectId, subjectName) {
      tile.href = "./practice.html?subject=" + encodeURIComponent(subjectName) +
        (subjectId ? "&subject_id=" + encodeURIComponent(subjectId) : "");
      tile.dataset.subject = subjectName;
      let selectedSubject = null;
      try {
        selectedSubject = JSON.parse(localStorage.getItem("examprep_selected_subject") || "null");
      } catch (err) {
        console.warn("Could not read the selected subject.", err);
      }
      const active = selectedSubject && selectedSubject.name === subjectName;
      tile.classList.toggle("selected-subject", Boolean(active));
      tile.setAttribute("aria-current", active ? "true" : "false");
    }

    subjectGrid.querySelectorAll("a.subject-tile").forEach(function (tile) {
      const h2 = tile.querySelector("h2");
      if (h2) {
        const name = h2.textContent.trim();
        updateSubjectTile(tile, "", name);
      }
    });
    subjectGrid.addEventListener("click", function (event) {
      const tile = event.target.closest("a.subject-tile");
      if (!tile) return;
      event.preventDefault();
      const name = tile.dataset.subject || tile.querySelector("h2").textContent.trim();
      let subjectId = "";
      try {
        const url = new URL(tile.href);
        subjectId = url.searchParams.get("subject_id") || "";
      } catch (err) {
        console.warn("Could not read the selected subject link.", err);
      }
      localStorage.setItem("examprep_selected_subject", JSON.stringify({ id: subjectId, name: name }));
      tile.classList.add("selected-subject");
      window.location.assign(tile.href);
    });

    if (token) {
      apiRequest("/subjects")
        .then(function (res) {
          const subjects = res.data || [];
          if (subjects.length === 0) return;
          subjects.forEach(function (sub) {
            const existing = Array.from(subjectGrid.querySelectorAll("a.subject-tile")).find(function (tile) {
              return (tile.dataset.subject || "").toLowerCase() === sub.name.toLowerCase();
            });
            if (existing) {
              updateSubjectTile(existing, sub._id, sub.name);
              return;
            }
            const lower = sub.name.toLowerCase();
            let icon = "📘";
            if (lower.includes("math")) icon = "🧮";
            else if (lower.includes("bio")) icon = "🌱";
            else if (lower.includes("chem")) icon = "🧪";
            else if (lower.includes("phys")) icon = "⚛️";
            else if (lower.includes("econ")) icon = "📊";
            else if (lower.includes("gov")) icon = "🏛️";
            else if (lower.includes("eng")) icon = "🗣️";

            const tile = document.createElement("a");
            tile.className = "card subject-tile";
            tile.style.cssText = "text-align:center;text-decoration:none;color:inherit;padding:28px 16px;";
            const iconElement = document.createElement("div");
            iconElement.style.cssText = "font-size:32px;margin-bottom:10px;";
            iconElement.textContent = icon;
            const title = document.createElement("h2");
            title.style.cssText = "font-size:17px;margin-bottom:4px;";
            title.textContent = sub.name;
            const description = document.createElement("p");
            description.style.cssText = "font-size:13px;color:#64748b;";
            description.textContent = "Practice Questions";
            tile.append(iconElement, title, description);
            updateSubjectTile(tile, sub._id, sub.name);
            subjectGrid.appendChild(tile);
          });
        })
        .catch(function () {});
    }
  }

  // Subject search bar filter
  const subjectSearch = document.getElementById("subject-search");
  if (subjectSearch) {
    subjectSearch.addEventListener("input", function () {
      const query = subjectSearch.value.toLowerCase();
      const tiles = document.querySelectorAll(".subject-tile");
      tiles.forEach(function (tile) {
        const text = tile.textContent.toLowerCase();
        if (text.includes(query)) {
          tile.style.display = "";
        } else {
          tile.style.display = "none";
        }
      });
    });
  }

  // =========================================================
  // 7. PRACTICE QUIZ PAGE (practice.html) -> POST /sessions
  // =========================================================
  const quizOptionsEl = document.getElementById("quiz-options");
  const practiceTimerEl = document.getElementById("practice-timer");
  const bookmarkQuestionButton = document.getElementById("bookmark-question-toggle");
  const bookmarkPracticeId = new URLSearchParams(window.location.search).get("bookmark_id");
  let quizCountdownId = null;
  let quizStartedAt = null;
  let quizTimeRemaining = 0;
  let bookmarkContext = null;

  function updateBookmarkToggle(question, subjectName) {
    if (!bookmarkQuestionButton || !question) return;
    bookmarkContext = createBookmarkRecord(question, subjectName);
    const saved = getLocalBookmarks().some(function (item) {
      return item.id === bookmarkContext.id;
    });
    bookmarkQuestionButton.textContent = saved ? "★ Bookmarked" : "☆ Bookmark";
    bookmarkQuestionButton.setAttribute("aria-pressed", saved ? "true" : "false");
  }

  if (bookmarkQuestionButton) {
    bookmarkQuestionButton.addEventListener("click", function () {
      if (!bookmarkContext) return;
      toggleLocalBookmark(bookmarkContext);
      updateBookmarkToggle(bookmarkContext, bookmarkContext.subject);
    });
  }

  function stopPracticeTimer() {
    if (quizCountdownId) {
      clearInterval(quizCountdownId);
      quizCountdownId = null;
    }
  }

  function startPracticeTimer(durationSeconds, onExpire) {
    stopPracticeTimer();
    quizTimeRemaining = durationSeconds;
    quizStartedAt = Date.now();

    function renderTimer() {
      const minutes = String(Math.floor(quizTimeRemaining / 60)).padStart(2, "0");
      const seconds = String(quizTimeRemaining % 60).padStart(2, "0");
      if (practiceTimerEl) practiceTimerEl.textContent = "⏱ " + minutes + ":" + seconds;
    }

    renderTimer();
    quizCountdownId = setInterval(function () {
      quizTimeRemaining = Math.max(0, quizTimeRemaining - 1);
      renderTimer();
      if (quizTimeRemaining === 0) {
        stopPracticeTimer();
        if (onExpire) onExpire();
      }
    }, 1000);
  }

  window.addEventListener("beforeunload", stopPracticeTimer);

  if (bookmarkPracticeId && quizOptionsEl) {
    const bookmarkQuestion = getLocalBookmarks().find(function (item) {
      return item.id === bookmarkPracticeId;
    });
    const heading = document.querySelector("main h1");
    const nextAction = document.getElementById("quiz-next-action");
    const feedback = document.getElementById("feedback-panel");
    let selectedOption = "";
    let submittingBookmark = false;
    setFocusMode(true);

    function renderBookmarkedQuestion() {
      if (!bookmarkQuestion) return;
      if (heading) heading.textContent = bookmarkQuestion.question;
      const options = Array.isArray(bookmarkQuestion.options) ? bookmarkQuestion.options : [];
      quizOptionsEl.replaceChildren();
      options.forEach(function (option) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "card quiz-opt";
        button.dataset.label = option.label || option.key || "";
        button.style.cssText = "display:flex;align-items:center;gap:14px;text-align:left;cursor:pointer;padding:14px 18px;";
        if (selectedOption === button.dataset.label) {
          button.style.border = "2px solid #64748b";
          button.style.background = "#f1f5f9";
        }
        const letter = document.createElement("span");
        letter.style.cssText = "width:28px;height:28px;border-radius:50%;border:1px solid #94a3b8;display:grid;place-items:center;font-weight:700;";
        letter.textContent = button.dataset.label;
        const text = document.createElement("strong");
        text.textContent = option.text || option.value || "";
        button.append(letter, text);
        button.addEventListener("click", function () {
          selectedOption = button.dataset.label;
          renderBookmarkedQuestion();
        });
        quizOptionsEl.appendChild(button);
      });
      if (feedback) feedback.style.display = "none";
      if (nextAction) nextAction.textContent = "Submit Quiz";
      updateBookmarkToggle(bookmarkQuestion, bookmarkQuestion.subject);
    }

    async function submitBookmarkedQuestion() {
      if (!bookmarkQuestion || submittingBookmark) return;
      submittingBookmark = true;
      stopPracticeTimer();
      const durationSeconds = quizStartedAt
        ? Math.min(15 * 60, Math.max(0, Math.floor((Date.now() - quizStartedAt) / 1000)))
        : 0;
      const correctOption = bookmarkQuestion.correctOption || "";
      const selected = bookmarkQuestion.options.find(function (option) {
        return (option.label || option.key) === selectedOption;
      });
      const correct = bookmarkQuestion.options.find(function (option) {
        return (option.label || option.key) === correctOption;
      });
      const isCorrect = Boolean(selectedOption && correctOption && selectedOption === correctOption);
      const correctCount = isCorrect ? 1 : 0;
      const review = [{
        question: bookmarkQuestion.question,
        options: bookmarkQuestion.options,
        selectedOption: selectedOption,
        selectedAnswer: selected ? (selected.text || selected.value || "") : "",
        correctOption: correctOption,
        correctAnswer: correct ? (correct.text || correct.value || "") : "",
        isCorrect: isCorrect,
        status: !selectedOption ? "Skipped" : (isCorrect ? "Correct" : "Incorrect"),
        explanation: bookmarkQuestion.explanation || "No explanation provided."
      }];
      const result = {
        percentage: correctCount * 100,
        correct: correctCount,
        wrong: selectedOption && !isCorrect ? 1 : 0,
        skipped: selectedOption ? 0 : 1,
        total_questions: 1,
        duration_seconds: durationSeconds,
        subject: bookmarkQuestion.subject
      };
      localStorage.setItem("examprep_last_review", JSON.stringify({
        subject: bookmarkQuestion.subject,
        durationSeconds: durationSeconds,
        correctCount: correctCount,
        totalQuestions: 1,
        questionsReview: review
      }));
      localStorage.setItem("examprep_last_result", JSON.stringify(result));
      recordLocalStudyMetrics(durationSeconds, correctCount, 1, bookmarkQuestion.subject, review, "practice");
      window.location.href = "./quiz-result.html";
    }

    if (bookmarkQuestion) {
      renderBookmarkedQuestion();
      startPracticeTimer(15 * 60, submitBookmarkedQuestion);
      if (nextAction) {
        nextAction.addEventListener("click", function (event) {
          event.preventDefault();
          submitBookmarkedQuestion();
        });
      }
    } else {
      if (heading) heading.textContent = "This bookmarked question is no longer available.";
      quizOptionsEl.replaceChildren();
      if (nextAction) nextAction.hidden = true;
    }
  }

  if (token && quizOptionsEl && !bookmarkPracticeId) {
    const params = new URLSearchParams(window.location.search);
    let subjectId = params.get("subject_id");
    const subjectName = params.get("subject");
    let quizSubject = subjectName || "";
    const topicId = params.get("topic_id");
    const mode = params.get("mode") || "practice";

    const headerCounter = document.getElementById("practice-question-counter");
    const questionHeading = document.querySelector("main h1");
    const feedbackPanel = document.getElementById("feedback-panel");
    const nextActionLink = document.getElementById("quiz-next-action");

    let activeSession = null;
    let currentIndex = 0;
    let configuredDurationSeconds = 15 * 60;
    let submittingQuiz = false;

    if (questionHeading) {
      questionHeading.textContent = "Loading " + (subjectName || "practice") + " questions...";
    }
    quizOptionsEl.innerHTML = "";
    if (feedbackPanel) {
      feedbackPanel.style.display = "none";
    }

    function renderQuestion() {
      const q = activeSession.questions[currentIndex];
      if (!q) return;
      updateBookmarkToggle(q, quizSubject || (activeSession.subject && activeSession.subject.name));

      if (headerCounter) {
        const labelPrefix = quizSubject ? quizSubject + " · " : "";
        headerCounter.textContent = labelPrefix + "Question " + (currentIndex + 1) + " of " + activeSession.questions.length;
      }

      if (questionHeading) {
        questionHeading.textContent = q.stem_text;
      }

      if (feedbackPanel) feedbackPanel.style.display = "none";

      if (nextActionLink) {
        if (currentIndex === activeSession.questions.length - 1) {
          nextActionLink.textContent = "Submit Quiz ✓";
        } else {
          nextActionLink.textContent = "Next Question →";
        }
      }

      let buttonsHtml = "";
      q.options.forEach(function (opt) {
        let style = "display: flex; align-items: center; gap: 14px; text-align: left; cursor: pointer; padding: 14px 18px;";

        if (q.selected_option === opt.label) {
          style = style + " border: 2px solid #64748b; background: #f1f5f9;";
        }

        buttonsHtml =
          buttonsHtml +
          '<button type="button" class="card quiz-opt" data-label="' + opt.label + '" style="' + style + '">' +
          '<span style="width: 28px; height: 28px; border-radius: 50%; border: 1px solid #94a3b8; display: grid; place-items: center; font-weight: 700;">' + opt.label + "</span>" +
          "<strong>" + opt.text + "</strong>" +
          "</button>";
      });

      quizOptionsEl.innerHTML = buttonsHtml;

      const optionButtons = quizOptionsEl.querySelectorAll(".quiz-opt");
      optionButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          const chosenLabel = btn.getAttribute("data-label");
          q.selected_option = chosenLabel;
          renderQuestion();
        });
      });
    }

    async function startQuizSession() {
      try {
        const examsRes = await apiRequest("/exams");
        const exams = examsRes.data || [];
        let examId = params.get("exam_id");
        if (!examId && exams.length > 0) {
          examId = exams[0]._id;
        }
        const selectedExam = exams.find(function (exam) {
          return exam._id === examId;
        });
        if (mode === "cbt" && selectedExam && selectedExam.cbt_duration_minutes > 0) {
          configuredDurationSeconds = selectedExam.cbt_duration_minutes * 60;
        }

        const subRes = await apiRequest("/subjects");
        const subjects = subRes.data || [];

        if (!subjectId && subjectName) {
          subjects.forEach(function (s) {
            if (s.name.toLowerCase() === subjectName.toLowerCase()) {
              subjectId = s._id;
              quizSubject = s.name;
            }
          });
        }
        if (!subjectId && subjects.length > 0) {
          subjectId = subjects[0]._id;
          quizSubject = subjects[0].name;
        } else if (!quizSubject && subjectId) {
          const matchedSubject = subjects.find(function (s) { return s._id === subjectId; });
          if (matchedSubject) quizSubject = matchedSubject.name;
        }

        const meRes = await apiRequest("/users/me");
        const user = meRes.data ? meRes.data.user : null;
        if (user && !user.target_exam && examId && subjects.length >= 4) {
          const pickedIds = [];
          subjects.slice(0, 5).forEach(function (s) {
            pickedIds.push(s._id);
          });
          if (subjectId && pickedIds.indexOf(subjectId) === -1) {
            pickedIds[0] = subjectId;
          }
          await apiRequest("/users/me/onboarding", "PATCH", {
            exam_id: examId,
            subject_ids: pickedIds
          }).catch(function () {});
        }

        const payload = {
          mode: mode,
          exam_id: examId,
          subject_id: subjectId,
          question_count: mode === "cbt" ? 40 : 5
        };
        if (topicId) payload.topic_id = topicId;

        const sessionRes = await apiRequest("/sessions", "POST", payload);
        if (sessionRes.data && sessionRes.data.session) {
          activeSession = sessionRes.data.session;
          if (activeSession.questions && activeSession.questions.length > 0) {
            renderQuestion();
            startPracticeTimer(configuredDurationSeconds, submitQuiz);
          } else if (questionHeading) {
            questionHeading.textContent = "No questions uploaded yet for " + (subjectName || "this subject") + ".";
          }
        }
      } catch (err) {
        if (questionHeading) {
          questionHeading.textContent = "Could not load " + (subjectName || "subject") + ": " + err.message;
        }
      }
    }

    async function submitQuiz() {
      if (!activeSession || submittingQuiz) return;
      submittingQuiz = true;
      stopPracticeTimer();
      const durationSeconds = quizStartedAt
        ? Math.min(configuredDurationSeconds, Math.max(0, Math.floor((Date.now() - quizStartedAt) / 1000)))
        : 0;

      try {
        for (let i = 0; i < activeSession.questions.length; i++) {
          const question = activeSession.questions[i];
          if (!question.selected_option) continue;
          const answerRes = await apiRequest("/sessions/" + activeSession._id + "/answer", "PATCH", {
            question_id: question._id,
            selected_option: question.selected_option
          });
          if (answerRes.data && answerRes.data.correct_option) {
            question.correct_option = answerRes.data.correct_option;
            question.is_correct = answerRes.data.is_correct;
            question.explanation_text = answerRes.data.explanation_text;
          }
        }
        const subRes = await apiRequest("/sessions/" + activeSession._id + "/submit", "POST");
        const result = subRes.data && subRes.data.result ? subRes.data.result : {};
        const questions = activeSession.questions || [];
        const gradedQuestions = result.questions || (subRes.data && subRes.data.questions) || [];
        gradedQuestions.forEach(function (graded) {
          const questionId = graded.question_id || graded._id;
          const question = questions.find(function (item) { return item._id === questionId; });
          if (question) {
            if (graded.correct_option) question.correct_option = graded.correct_option;
            if (typeof graded.is_correct === "boolean") question.is_correct = graded.is_correct;
            if (graded.explanation_text) question.explanation_text = graded.explanation_text;
          }
        });
        const answeredCount = questions.filter(function (question) {
          return Boolean(question.selected_option);
        }).length;
        const correctCount = questions.filter(function (question) {
          return question.selected_option && (
            typeof question.is_correct === "boolean"
              ? question.is_correct
              : question.correct_option === question.selected_option
          );
        }).length;
        const questionsReview = questions.map(function (question) {
          const selectedOption = question.selected_option || "";
          const selected = (question.options || []).find(function (option) { return option.label === selectedOption; });
          const correct = (question.options || []).find(function (option) { return option.label === question.correct_option; });
          const isCorrect = Boolean(selectedOption) && (
            typeof question.is_correct === "boolean"
              ? question.is_correct
              : Boolean(question.correct_option && question.correct_option === selectedOption)
          );
          return {
            question: question.stem_text || "",
            options: question.options || [],
            selectedOption: selectedOption,
            selectedAnswer: selected ? selected.text : "",
            correctOption: question.correct_option || "",
            correctAnswer: correct ? correct.text : "",
            isCorrect: isCorrect,
            status: !selectedOption ? "Skipped" : (isCorrect ? "Correct" : "Incorrect"),
            explanation: question.explanation_text || "No explanation provided."
          };
        });
        const totalQuestionCount = questions.length;
        const wrongCount = Math.max(0, answeredCount - correctCount);
        result.correct = correctCount;
        result.wrong = wrongCount;
        result.skipped = Math.max(0, totalQuestionCount - answeredCount);
        result.total_questions = totalQuestionCount;
        result.percentage = totalQuestionCount > 0
          ? Math.round((correctCount / totalQuestionCount) * 100)
          : 0;
        result.duration_seconds = durationSeconds;
        result.subject = quizSubject || (activeSession.subject && activeSession.subject.name) || "";
        localStorage.setItem("examprep_last_review", JSON.stringify({
          subject: result.subject,
          durationSeconds: durationSeconds,
          correctCount: correctCount,
          totalQuestions: totalQuestionCount,
          questionsReview: questionsReview
        }));
        localStorage.setItem("examprep_last_result", JSON.stringify(result));
        recordLocalStudyMetrics(durationSeconds, correctCount, totalQuestionCount, result.subject, questionsReview, mode);
        window.location.href = "./quiz-result.html";
      } catch (err) {
        submittingQuiz = false;
        alert(err.message);
      }
    }

    startQuizSession();

    if (nextActionLink) {
      nextActionLink.addEventListener("click", async function (e) {
        e.preventDefault();
        if (!activeSession) return;

        if (currentIndex < activeSession.questions.length - 1) {
          currentIndex = currentIndex + 1;
          renderQuestion();
        } else {
          await submitQuiz();
        }
      });
    }
  }

  // Static Practice fallback if user is not logged in
  if (!token && !bookmarkPracticeId) {
    const quizOpts = document.querySelectorAll(".quiz-opt");
    const feedbackPanel = document.getElementById("feedback-panel");
    const staticNextLink = document.getElementById("quiz-next-action");
    let selectedStaticOption = null;
    const staticSubject = new URLSearchParams(window.location.search).get("subject") || "";
    if (feedbackPanel) feedbackPanel.style.display = "none";
    if (quizOpts.length > 0) {
      const correctStaticOption = Array.from(quizOpts).find(function (button) {
        return button.dataset.correct === "true";
      });
      updateBookmarkToggle({
        stem_text: document.querySelector("main h1") ? document.querySelector("main h1").textContent.trim() : "",
        options: Array.from(quizOpts).map(function (button) {
          return {
            label: button.querySelector("span").textContent.trim(),
            text: button.querySelector("strong").textContent.trim()
          };
        }),
        correct_option: correctStaticOption ? correctStaticOption.querySelector("span").textContent.trim() : "",
        explanation_text: feedbackPanel ? feedbackPanel.textContent.trim() : ""
      }, staticSubject);
    }

    function submitStaticQuiz() {
      stopPracticeTimer();
      const durationSeconds = quizStartedAt
        ? Math.min(15 * 60, Math.max(0, Math.floor((Date.now() - quizStartedAt) / 1000)))
        : 0;
      const selectedButton = selectedStaticOption;
      const correctButton = Array.from(quizOpts).find(function (button) { return button.dataset.correct === "true"; });
      const correctOption = correctButton ? correctButton.querySelector("span").textContent.trim() : "";
      const correctAnswer = correctButton ? correctButton.querySelector("strong").textContent.trim() : "";
      const isCorrect = Boolean(selectedButton && selectedButton.dataset.correct === "true");
      const correctCount = isCorrect ? 1 : 0;
      const wrongCount = selectedButton && !isCorrect ? 1 : 0;
      const explanationElement = feedbackPanel ? feedbackPanel.querySelector("p:last-child") : null;
      const reviewQuestions = [{
        question: document.querySelector("main h1") ? document.querySelector("main h1").textContent.trim() : "",
        options: Array.from(quizOpts).map(function (button) {
          return {
            label: button.querySelector("span").textContent.trim(),
            text: button.querySelector("strong").textContent.trim()
          };
        }),
        selectedOption: selectedButton ? selectedButton.querySelector("span").textContent.trim() : "",
        selectedAnswer: selectedButton ? selectedButton.querySelector("strong").textContent.trim() : "",
        correctOption: correctOption,
        correctAnswer: correctAnswer,
        isCorrect: isCorrect,
        status: !selectedButton ? "Skipped" : (isCorrect ? "Correct" : "Incorrect"),
        explanation: explanationElement ? explanationElement.textContent.trim() : "No explanation provided."
      }];
      const result = {
        percentage: correctCount * 100,
        correct: correctCount,
        wrong: wrongCount,
        skipped: selectedButton ? 0 : 1,
        total_questions: 1,
        duration_seconds: durationSeconds
      };
      localStorage.setItem("examprep_last_review", JSON.stringify({
        subject: staticSubject,
        durationSeconds: durationSeconds,
        correctCount: correctCount,
        totalQuestions: 1,
        questionsReview: reviewQuestions
      }));
      localStorage.setItem("examprep_last_result", JSON.stringify(result));
      recordLocalStudyMetrics(durationSeconds, correctCount, 1, staticSubject, reviewQuestions, "practice");
      window.location.href = "./quiz-result.html";
    }

    if (quizOpts.length > 0) {
      startPracticeTimer(15 * 60, submitStaticQuiz);
    }

    quizOpts.forEach(function (btn) {
      btn.addEventListener("click", function () {
        quizOpts.forEach(function (b) {
          b.style.background = "#fff";
          b.style.border = "";
        });
        selectedStaticOption = btn;
        btn.style.background = "#f1f5f9";
        btn.style.border = "2px solid #64748b";
      });
    });

    if (staticNextLink) {
      staticNextLink.addEventListener("click", function (e) {
        e.preventDefault();
        submitStaticQuiz();
      });
    }
  }

  const pauseBtn = document.getElementById("pause-btn");
  if (pauseBtn) {
    pauseBtn.addEventListener("click", function () {
      if (pauseBtn.textContent === "Resume") {
        pauseBtn.textContent = "Pause";
      } else {
        pauseBtn.textContent = "Resume";
      }
    });
  }

  // =========================================================
  // 8. QUIZ RESULT PAGE (quiz-result.html)
  // =========================================================
  const scoreHeadingEl = document.getElementById("score-heading");
  let savedResult = null;
  try {
    savedResult = JSON.parse(localStorage.getItem("examprep_last_result") || "null");
  } catch (err) {
    console.warn("Could not read the last quiz result.", err);
  }

  if (scoreHeadingEl && savedResult) {
    const pct = savedResult.percentage || 0;
    scoreHeadingEl.textContent = "You Scored " + pct + "%";

    const svgText = document.querySelector("main svg text");
    const svgCircles = document.querySelectorAll("main svg circle");
    if (svgText) {
      svgText.textContent = pct + "%";
    }
    if (svgCircles[1]) {
      const offset = Math.round(214 * (1 - pct / 100));
      svgCircles[1].setAttribute("stroke-dashoffset", offset);
    }

    const pills = document.querySelectorAll("main span.card");
    if (pills[0]) pills[0].textContent = "Correct: " + (savedResult.correct || 0);
    if (pills[1]) pills[1].textContent = "Incorrect: " + (savedResult.wrong || 0);
    if (pills[2]) {
      const duration = savedResult.duration_seconds || 0;
      const minutes = Math.floor(duration / 60);
      const seconds = duration % 60;
      pills[2].textContent = "Time: " + minutes + "m " + seconds + "s";
    }
  }

  const reviewAnswersList = document.getElementById("review-answers-list");
  if (reviewAnswersList) {
    let lastReview = null;
    try {
      lastReview = JSON.parse(localStorage.getItem("examprep_last_review") || "null");
    } catch (err) {
      console.warn("Could not read the last answer review.", err);
    }

    const questionsReview = lastReview && Array.isArray(lastReview.questionsReview)
      ? lastReview.questionsReview
      : [];
    if (questionsReview.length === 0) {
      reviewAnswersList.innerHTML = '<p class="card" style="color:#64748b;font-weight:600;">No completed quiz to review yet.</p>';
    } else {
      reviewAnswersList.innerHTML = "";
      questionsReview.forEach(function (item, index) {
        const card = document.createElement("article");
        card.className = "card";

        const heading = document.createElement("h2");
        heading.style.cssText = "font-size:17px;line-height:1.5;margin-bottom:12px;";
        heading.textContent = (index + 1) + ". " + (item.question || "Question");

        const badge = document.createElement("span");
        badge.style.cssText = "display:inline-block;padding:4px 12px;border-radius:99px;font-size:12px;font-weight:700;margin-bottom:12px;";
        badge.textContent = item.status || (item.isCorrect ? "Correct" : "Incorrect");
        if (badge.textContent === "Correct") {
          badge.style.background = "#dcfce7";
          badge.style.color = "#16a34a";
        } else if (badge.textContent === "Skipped") {
          badge.style.background = "#f1f5f9";
          badge.style.color = "#475569";
        } else {
          badge.style.background = "#fee2e2";
          badge.style.color = "#dc2626";
        }

        const answer = document.createElement("p");
        answer.style.cssText = "font-size:14px;color:#334155;margin-bottom:6px;";
        answer.textContent = "Your answer: " +
          (item.selectedOption ? item.selectedOption + (item.selectedAnswer ? " — " + item.selectedAnswer : "") : "Not answered");

        const correct = document.createElement("p");
        correct.style.cssText = "font-size:14px;color:#334155;margin-bottom:12px;";
        correct.textContent = "Correct answer: " +
          (item.correctOption ? item.correctOption + (item.correctAnswer ? " — " + item.correctAnswer : "") : "Unavailable");

        const explanation = document.createElement("p");
        explanation.style.cssText = "font-size:14px;color:#475569;line-height:1.6;";
        explanation.textContent = "Explanation: " + (item.explanation || "No explanation provided.");

        card.append(heading, badge, answer, correct, explanation);
        reviewAnswersList.appendChild(card);
      });
    }
  }

  // =========================================================
  // 9. QUIZ HISTORY PAGE (my-quizzes.html)
  // =========================================================
  const quizHistoryList = document.getElementById("quiz-history-list");
  if (quizHistoryList) {
    if (quizHistory.length === 0) {
      quizHistoryList.innerHTML = '<p class="card" style="color:#64748b;font-weight:600;">No completed quizzes yet.</p>';
    } else {
      quizHistoryList.innerHTML = "";
      quizHistory.slice().reverse().forEach(function (quiz) {
        const total = Number(quiz.totalQuestions) || 0;
        const correct = Number(quiz.correctCount) || 0;
        const score = total > 0 ? Math.round((correct / total) * 100) : 0;
        const duration = Number(quiz.durationSeconds) || 0;
        const card = document.createElement("article");
        card.className = "card";
        const title = document.createElement("h2");
        title.style.cssText = "font-size:17px;margin-bottom:8px;";
        title.textContent = quiz.subject || "Practice Quiz";
        const details = document.createElement("p");
        details.style.cssText = "font-size:14px;color:#475569;";
        details.textContent = score + "% · " + correct + "/" + total + " correct · " +
          Math.floor(duration / 60) + "m " + (duration % 60) + "s";
        card.append(title, details);
        quizHistoryList.appendChild(card);
      });
    }
  }

  // =========================================================
  // 10. BOOKMARKS PAGE (bookmarks.html)
  // =========================================================
  const clearBookmarks = document.getElementById("clear-bookmarks");
  const bookmarkList = document.getElementById("bookmark-list");
  const practiceBookmarkedLink = document.getElementById("practice-bookmarked");

  if (bookmarkList) {
    let remoteBookmarks = [];

    function normalizeRemoteBookmark(item) {
      const question = item.question || item;
      const record = createBookmarkRecord(question, question.subject && question.subject.name);
      record.remote = true;
      return record;
    }

    function getCombinedBookmarks() {
      const local = getLocalBookmarks();
      const localIds = local.map(function (item) { return item.id; });
      return local.concat(remoteBookmarks.filter(function (item) {
        return localIds.indexOf(item.id) === -1;
      }));
    }

    function renderBookmarks() {
      const items = getCombinedBookmarks();
      bookmarkList.replaceChildren();
      if (practiceBookmarkedLink) {
        practiceBookmarkedLink.href = items.length > 0
          ? "./practice.html?bookmark_id=" + encodeURIComponent(items[0].id)
          : "./subjects.html";
        practiceBookmarkedLink.setAttribute("aria-disabled", items.length > 0 ? "false" : "true");
      }
      if (items.length === 0) {
        const empty = document.createElement("p");
        empty.className = "card";
        empty.style.cssText = "color:#64748b;font-weight:600;";
        empty.textContent = "No bookmarks saved yet.";
        bookmarkList.appendChild(empty);
        return;
      }

      items.forEach(function (item, index) {
        const card = document.createElement("article");
        card.className = "card bookmark-question-card";
        const content = document.createElement("div");
        const heading = document.createElement("h2");
        heading.textContent = (index + 1) + ". " + item.question;
        const metadata = document.createElement("p");
        metadata.textContent = item.subject + (item.explanation ? " · Explanation saved" : "");
        content.append(heading, metadata);
        if (Array.isArray(item.options) && item.options.length > 0) {
          const options = document.createElement("ul");
          options.className = "bookmark-options";
          item.options.forEach(function (option) {
            if (!option) return;
            const optionItem = document.createElement("li");
            const label = option.label || option.key || "";
            optionItem.textContent = (label ? label + ". " : "") + (option.text || option.value || "");
            options.appendChild(optionItem);
          });
          content.appendChild(options);
        }
        if (item.explanation) {
          const explanation = document.createElement("p");
          explanation.className = "bookmark-explanation";
          explanation.textContent = "Explanation: " + item.explanation;
          content.appendChild(explanation);
        }

        const actions = document.createElement("div");
        actions.className = "bookmark-question-actions";
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "btn btn-outline";
        remove.textContent = "Remove";
        remove.addEventListener("click", async function () {
          if (item.remote) {
            try {
              await apiRequest("/questions/" + encodeURIComponent(item.id) + "/bookmark", "POST");
              remoteBookmarks = remoteBookmarks.filter(function (saved) { return saved.id !== item.id; });
            } catch (err) {
              alert(err.message);
              return;
            }
          } else {
            saveLocalBookmarks(getLocalBookmarks().filter(function (saved) { return saved.id !== item.id; }));
          }
          renderBookmarks();
        });
        const practice = document.createElement("a");
        practice.className = "btn btn-blue";
        practice.href = "./practice.html?bookmark_id=" + encodeURIComponent(item.id);
        practice.textContent = "Practice Bookmarked";
        actions.append(remove, practice);
        card.append(content, actions);
        bookmarkList.appendChild(card);
      });
    }

    renderBookmarks();
    if (token) {
      apiRequest("/bookmarks")
        .then(function (res) {
          remoteBookmarks = (res.data || []).map(normalizeRemoteBookmark);
          renderBookmarks();
        })
        .catch(function (err) {
          console.warn("Could not load server bookmarks.", err.message);
        });
    }

    if (clearBookmarks) {
      clearBookmarks.addEventListener("click", async function () {
        saveLocalBookmarks([]);
        const remoteIds = remoteBookmarks.map(function (item) { return item.id; });
        for (let index = 0; index < remoteIds.length; index++) {
          try {
            await apiRequest("/questions/" + encodeURIComponent(remoteIds[index]) + "/bookmark", "POST");
          } catch (err) {
            alert("Could not remove all server bookmarks: " + err.message);
            remoteBookmarks = remoteBookmarks.slice(index);
            renderBookmarks();
            return;
          }
        }
        remoteBookmarks = [];
        renderBookmarks();
      });
    }
  }

  // =========================================================
  // 11. CBT EXAM PAGE (cbt-exam.html)
  // =========================================================
  const cbtStartLink = document.getElementById("cbt-start-link");
  if (window.location.pathname.endsWith("cbt-exam.html") && cbtStartLink) {
    cbtStartLink.href = "./practice.html?mode=cbt";

    if (token) {
      apiRequest("/exams")
        .then(function (res) {
          const exams = res.data || [];
          if (exams.length === 0) return;

          const exam = exams[0];
          const titleEl = document.querySelector("main article h2");
          const listItems = document.querySelectorAll("main article ul li");

          if (titleEl) titleEl.textContent = exam.name + " CBT Mock Exam";
          if (listItems[0]) listItems[0].textContent = "🕒 Total Questions: " + exam.cbt_question_count;
          if (listItems[1]) listItems[1].textContent = "🕒 Duration: " + exam.cbt_duration_minutes + " Minutes";
          cbtStartLink.href = "./practice.html?mode=cbt&exam_id=" + exam._id;
        })
        .catch(function () {});
    }
  }

  // =========================================================
  // 12. TEACHER DASHBOARD & SUBMISSIONS (teacher-dashboard.html & submissions.html)
  // =========================================================
  if (token && window.location.pathname.endsWith("teacher-dashboard.html")) {
    const heading = document.getElementById("teacher-welcome");
    const classCount = document.querySelector("[data-teacher-class-count]");
    const studentCount = document.querySelector("[data-teacher-student-count]");
    const assignmentCount = document.querySelector("[data-teacher-assignment-count]");
    const averageScore = document.querySelector("[data-teacher-average-score]");
    const createClassBtn = document.getElementById("create-class-button");
    const classListBox = document.getElementById("teacher-class-list");
    const previewBanner = document.getElementById("class-preview-banner");
    let backendClasses = [];
    let previewClasses = [];

    try {
      previewClasses = JSON.parse(localStorage.getItem("examprep_teacher_preview_classes") || "[]");
      if (!Array.isArray(previewClasses)) previewClasses = [];
    } catch (err) {
      console.warn("Could not read teacher preview classes.", err);
    }

    function renderTeacherClasses() {
      const classes = backendClasses.concat(previewClasses);
      if (previewBanner) previewBanner.hidden = previewClasses.length === 0;
      if (classCount) classCount.textContent = String(classes.length);

      let totalStudents = 0;
      classes.forEach(function (item) {
        totalStudents = totalStudents + (item.student_count || 0);
      });
      if (studentCount) studentCount.textContent = String(totalStudents);
      if (!classListBox) return;
      if (classes.length === 0) {
        classListBox.innerHTML = '<p class="card" style="color:#64748b;font-weight:600;">No students enrolled yet — share your class join code</p>';
        return;
      }

      let html = "";
      classes.forEach(function (item) {
        const subName = item.subject ? item.subject.name : "General";
        const isPreview = item.preview_mode === true;
        const resultsAction = isPreview
          ? '<span style="font-size: 13px; color: #854d0e; font-weight: 700;">Preview class</span>'
          : '<a href="./submissions.html?class_id=' + item._id + '" style="font-size: 13px; color: #0066eb; font-weight: 700; text-decoration: none;">View Results →</a>';
        html =
          html +
          '<article class="card" style="display: flex; justify-content: space-between; align-items: center;">' +
          '<div style="display: flex; align-items: center; gap: 14px;">' +
          '<span style="width: 36px; height: 36px; border-radius: 50%; background: #dbeafe; color: #0066eb; display: grid; place-items: center; font-weight: 700;">🏫</span>' +
          "<div>" +
          '<p style="font-weight: 700;">' + item.name + " (" + subName + ")</p>" +
          '<p style="font-size: 12px; color: #64748b;">Join Code: <strong>' + (item.join_code || "—") + "</strong> • " + (item.student_count || 0) + " students</p>" +
          "</div>" +
          "</div>" +
          resultsAction +
          "</article>";
      });
      if (totalStudents === 0) {
        html += '<p class="card" style="color:#64748b;font-weight:600;">No students enrolled yet — share your class join code</p>';
      }
      classListBox.innerHTML = html;
    }

    apiRequest("/users/me")
      .then(function (res) {
        if (res.data && res.data.user && heading) {
          heading.textContent = "Welcome " + res.data.user.full_name + " 👋";
        }
      })
      .catch(function () {});

    apiRequest("/classes")
      .then(function (res) {
        backendClasses = res.data || [];
        renderTeacherClasses();
        return Promise.all(backendClasses.filter(function (item) {
          return item._id;
        }).map(function (item) {
          return apiRequest("/classes/" + item._id + "/results")
            .then(function (result) { return result.data && result.data.assignments ? result.data.assignments : []; })
            .catch(function (err) {
              console.warn("Could not load class results.", err.message);
              return [];
            });
        }));
      })
      .then(function (assignmentGroups) {
        if (!assignmentGroups) return;
        let totalAssignments = 0;
        const scores = [];
        assignmentGroups.forEach(function (assignments) {
          totalAssignments += assignments.length;
          assignments.forEach(function (assignment) {
            (assignment.students || []).forEach(function (student) {
              if (student.status !== "not_started" && typeof student.percentage === "number") {
                scores.push(student.percentage);
              }
            });
          });
        });
        if (assignmentCount) assignmentCount.textContent = String(totalAssignments);
        const average = scores.length > 0
          ? Math.round(scores.reduce(function (sum, score) { return sum + score; }, 0) / scores.length)
          : 0;
        if (averageScore) averageScore.textContent = average + "%";
      })
      .catch(function (err) {
        renderTeacherClasses();
        console.warn("Could not load teacher classes.", err.message);
      });

    if (createClassBtn) {
      createClassBtn.textContent = "Create Class +";
      createClassBtn.addEventListener("click", async function (e) {
        e.preventDefault();
        const className = prompt("Enter new class name (e.g., SS3 Mathematics):");
        if (!className || className.trim() === "") return;

        try {
          const subRes = await apiRequest("/subjects");
          const subjects = subRes.data || [];
          if (subjects.length === 0) {
            alert("No active subjects found.");
            return;
          }

          let created;
          try {
            created = await apiRequest("/classes", "POST", {
              name: className.trim(),
              subject_id: subjects[0]._id
            });
          } catch (err) {
            if (err.status !== 403 && err.name !== "TypeError") throw err;

            const joinCode = "EXAM-" + String(Math.floor(Math.random() * 1000)).padStart(3, "0");
            const previewClass = {
              _id: "preview-" + Date.now(),
              name: className.trim(),
              subject: { name: subjects[0].name || "General" },
              join_code: joinCode,
              student_count: 0,
              preview_mode: true
            };
            previewClasses.push(previewClass);
            localStorage.setItem("examprep_teacher_preview_classes", JSON.stringify(previewClasses));
            renderTeacherClasses();
            return;
          }

          backendClasses.push(created.data);
          renderTeacherClasses();
          alert("Class created! Share join code: " + created.data.join_code);
        } catch (err) {
          alert(err.message);
        }
      });
    }
  }

  if (token && window.location.pathname.endsWith("submissions.html")) {
    const titleEl = document.querySelector("main h1");
    const tableSection = document.querySelector("main > section");
    const params = new URLSearchParams(window.location.search);
    let classId = params.get("class_id");

    async function loadSubmissions() {
      try {
        if (!classId) {
          const classesRes = await apiRequest("/classes");
          const list = classesRes.data || [];
          if (list.length > 0) classId = list[0]._id;
        }
        if (!classId) {
          if (tableSection) tableSection.innerHTML = '<p class="card" style="color:#64748b;font-weight:600;">No submissions yet</p>';
          return;
        }

        const res = await apiRequest("/classes/" + classId + "/results");
        const assignments = res.data.assignments || [];
        if (!tableSection) return;
        if (assignments.length === 0) {
          tableSection.innerHTML = '<p class="card" style="color:#64748b;font-weight:600;">No submissions yet</p>';
          return;
        }

        const firstAssignment = assignments[0];
        if (titleEl) {
          titleEl.textContent = "Submissions - " + firstAssignment.title;
        }

        const students = firstAssignment.students || [];
        const receivedCount = students.filter(function (student) {
          return student.status !== "not_started";
        }).length;
        const counts = document.getElementById("submission-counts");
        if (counts) {
          counts.innerHTML =
            '<span class="btn btn-outline" style="width:auto;padding:10px 22px;">All (' + students.length + ")</span>" +
            '<span class="btn btn-outline" style="width:auto;padding:10px 22px;">Received (' + receivedCount + ")</span>" +
            '<span class="btn btn-outline" style="width:auto;padding:10px 22px;">Pending (' + (students.length - receivedCount) + ")</span>";
        }
        if (students.length === 0) {
          tableSection.innerHTML = '<p class="card" style="color:#64748b;font-weight:600;">No submissions yet</p>';
          return;
        }
        let html =
          '<header class="card" style="background: #eff6ff; display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr 1fr; font-weight: 700; padding: 14px 20px;">' +
          "<span>Student</span><span>Score</span><span>Questions</span><span>Status</span><span>Action</span>" +
          "</header>";

        students.forEach(function (st) {
          const isDone = st.status !== "not_started";
          const scoreText = isDone && typeof st.percentage === "number" ? st.percentage + "%" : "—";
          const qText = isDone ? (st.raw_score || 0) + "/" + (st.total_questions || 0) : "—";
          const statusLabel = isDone ? "Received" : "Pending";
          const badgeStyle = isDone ? "background: #dcfce7; color: #16a34a;" : "background: #fef9c3; color: #ca8a04;";

          html =
            html +
            '<article class="card" style="display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr 1fr; align-items: center; padding: 14px 20px;">' +
            "<strong>" + st.full_name + "</strong>" +
            "<span>" + scoreText + "</span>" +
            "<span>" + qText + "</span>" +
            '<span><span style="' + badgeStyle + ' padding: 4px 12px; border-radius: 99px; font-size: 12px; font-weight: 700;">' + statusLabel + "</span></span>" +
            '<span><a href="./quiz-result.html" style="background: #eff6ff; color: #0066eb; padding: 6px 16px; border-radius: 99px; font-size: 12px; font-weight: 700; text-decoration: none;">View</a></span>' +
            "</article>";
        });

        tableSection.innerHTML = html;
      } catch (err) {
        console.warn(err.message);
        if (tableSection) {
          const errorMessage = document.createElement("p");
          errorMessage.className = "card";
          errorMessage.setAttribute("role", "alert");
          errorMessage.textContent = "Unable to load submissions: " + err.message;
          tableSection.replaceChildren(errorMessage);
        }
      }
    }

    loadSubmissions();
  }

  // =========================================================
  // 13. ADMIN DASHBOARD & MANAGE USERS (admin-dashboard.html & manage-users.html)
  // =========================================================
  if (token && window.location.pathname.endsWith("admin-dashboard.html")) {
    apiRequest("/admin/analytics")
      .then(function (res) {
        const d = res.data;
        if (!d || !d.users) return;

        const cards = document.querySelectorAll("main .grid-4 article p:first-of-type");
        const byRole = d.users.by_role || {};
        const total = (byRole.student || 0) + (byRole.teacher || 0) + (byRole.admin || 0);

        if (cards[0]) cards[0].textContent = total;
        if (cards[1]) cards[1].textContent = byRole.teacher || 0;
        if (cards[2]) cards[2].textContent = byRole.student || 0;
      })
      .catch(function () {});
  }

  if (token && window.location.pathname.endsWith("manage-users.html")) {
    const inviteBtn = document.querySelector("main > div:first-of-type button");
    const roleBtns = document.querySelectorAll("main > div:nth-of-type(2) button");
    const usersSection = document.querySelector("main > section");
    let currentRole = "student";

    async function loadUsers(role) {
      currentRole = role;
      try {
        const res = await apiRequest("/admin/users?role=" + role + "&limit=50");
        const users = res.data || [];
        if (!usersSection) return;

        let html =
          '<header class="card" style="background: #eff6ff; display: grid; grid-template-columns: 1.2fr 2fr 1fr 1fr 1fr; font-weight: 700; padding: 14px 20px;">' +
          "<span>Name</span><span>Email</span><span>Role</span><span>Status</span><span>Action</span>" +
          "</header>";

        users.forEach(function (u) {
          let statusText = u.is_active ? "Active" : "Suspended";
          let actionLabel = u.is_active ? "Suspend" : "Activate";

          if (u.role === "teacher" && u.teacher_status === "pending") {
            statusText = "Pending";
            actionLabel = "Approve";
          }

          html =
            html +
            '<article class="card" style="display: grid; grid-template-columns: 1.2fr 2fr 1fr 1fr 1fr; align-items: center; padding: 14px 20px;">' +
            "<strong>" + u.full_name + "</strong>" +
            "<span>" + u.email + "</span>" +
            '<span><span style="background: #fef9c3; color: #854d0e; padding: 4px 12px; border-radius: 99px; font-size: 12px; font-weight: 700;">' + u.role + "</span></span>" +
            '<span><span style="background: #eff6ff; color: #0066eb; padding: 4px 12px; border-radius: 99px; font-size: 12px; font-weight: 700;">' + statusText + "</span></span>" +
            '<button type="button" class="admin-user-action" data-id="' + u._id + '" data-role="' + u.role + '" data-pending="' + (u.teacher_status === "pending") + '" data-active="' + u.is_active + '" style="background: #eff6ff; border: none; color: #0066eb; padding: 6px 12px; border-radius: 99px; font-size: 12px; font-weight: 700; cursor: pointer;">' + actionLabel + "</button>" +
            "</article>";
        });

        usersSection.innerHTML = html;

        const actionBtns = usersSection.querySelectorAll(".admin-user-action");
        actionBtns.forEach(function (btn) {
          btn.addEventListener("click", async function () {
            const id = btn.getAttribute("data-id");
            const isPending = btn.getAttribute("data-role") === "teacher" && btn.getAttribute("data-pending") === "true";
            const isActive = btn.getAttribute("data-active") === "true";

            try {
              if (isPending) {
                await apiRequest("/admin/teachers/" + id + "/approval", "PATCH", { decision: "approved" });
              } else {
                await apiRequest("/admin/users/" + id, "PATCH", { is_active: !isActive });
              }
              loadUsers(currentRole);
            } catch (err) {
              alert(err.message);
            }
          });
        });
      } catch (err) {
        console.warn(err.message);
      }
    }

    loadUsers("student");

    if (roleBtns.length >= 3) {
      const roles = ["student", "teacher", "admin"];
      roleBtns.forEach(function (btn, index) {
        btn.addEventListener("click", function () {
          loadUsers(roles[index]);
        });
      });
    }

    if (inviteBtn) {
      inviteBtn.addEventListener("click", async function () {
        const email = prompt("Enter email address to invite as Admin:");
        if (!email || email.trim() === "") return;
        try {
          const res = await apiRequest("/admin/invites", "POST", { email: email.trim() });
          alert(res.message || "Admin invite sent!");
        } catch (err) {
          alert(err.message);
        }
      });
    }
  }

  // =========================================================
  // 14. FOCUS MODE TIMER (focus-mode.html)
  // =========================================================
  const startFocusBtn = document.getElementById("start-focus-btn");
  const focusClock = document.getElementById("focus-clock");

  if (startFocusBtn && focusClock) {
    let seconds = 25 * 60;
    let timerId = null;

    startFocusBtn.addEventListener("click", function () {
      if (token) {
        apiRequest("/users/me/settings", "PATCH", { focus_mode_enabled: true }).catch(function () {});
      }

      if (timerId) {
        clearInterval(timerId);
        timerId = null;
        startFocusBtn.textContent = "▶ Start Focus";
        return;
      }

      startFocusBtn.textContent = "⏸ Pause Focus";
      timerId = setInterval(function () {
        if (seconds <= 0) {
          clearInterval(timerId);
          return;
        }
        seconds = seconds - 1;
        const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
        const secs = String(seconds % 60).padStart(2, "0");
        focusClock.textContent = mins + ":" + secs;
      }, 1000);
    });
  }

  // =========================================================
  // 15. PAYMENT REDIRECT & LOGOUT CLEANUP
  // =========================================================
  if (window.location.pathname.endsWith("payment-processing.html")) {
    setTimeout(function () {
      window.location.href = "./payment-success.html";
    }, 2500);
  }

  const cancelSubBtn = document.getElementById("cancel-sub-btn");
  if (cancelSubBtn) {
    cancelSubBtn.addEventListener("click", function () {
      if (confirm("Are you sure you want to cancel your Premium subscription?")) {
        alert("Your subscription has been scheduled for cancellation.");
      }
    });
  }

  const logoutLinks = document.querySelectorAll('a[href="./login.html"]');
  logoutLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      localStorage.removeItem("examprep_token");
      localStorage.removeItem("examprep_user_data");
      localStorage.removeItem("examprep_user");
    });
  });
});