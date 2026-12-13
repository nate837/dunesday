/* Dunesday app. Session 1: countdown, movie pick, themes.
   Session 2 will add the quiz to showQuiz(); Session 3 will add the prep plan to showPlan(). */
(function () {
  "use strict";

  // Target: December 18. If it has already passed this year, use next year's December 18.
  var TARGET_MONTH = 11; // December (0-based)
  var TARGET_DAY = 18;
  var STORAGE_KEY = "dunesday.movie";

  var MOVIES = {
    avengers: { name: "Avengers: Doomsday", theme: "avengers" },
    dune: { name: "Dune: Part Three", theme: "dune" }
  };

  // Days between two dates by calendar day, ignoring the time of day.
  // Uses UTC on the date parts so daylight saving changes never shift the count.
  function daysBetween(from, to) {
    var a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
    var b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
    return Math.round((b - a) / 86400000);
  }

  function nextTarget(now) {
    var year = now.getFullYear();
    var target = new Date(year, TARGET_MONTH, TARGET_DAY);
    if (daysBetween(now, target) < 0) target = new Date(year + 1, TARGET_MONTH, TARGET_DAY);
    return target;
  }

  function countdownText(now) {
    var days = daysBetween(now, nextTarget(now));
    if (days === 0) return "0 Days \u2014 Dunesday Is Here!";
    if (days === 1) return "1 Day Until Dunesday";
    return days + " Days Until Dunesday";
  }

  var countdownEl = document.getElementById("countdown");
  var lastText = "";

  function updateCountdown() {
    var text = countdownText(new Date());
    if (text !== lastText) {
      countdownEl.textContent = text;
      lastText = text;
    }
  }

  // Live: re-check every minute and when the tab becomes visible again, so it flips at midnight.
  updateCountdown();
  setInterval(updateCountdown, 60000);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) updateCountdown();
  });

  // ---- Movie pick and themes ----
  var steps = {
    pick: document.getElementById("step-pick"),
    quiz: document.getElementById("step-quiz"),
    plan: document.getElementById("step-plan")
  };
  var state = { movie: null, step: "pick" };

  function loadMovie() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      return MOVIES[saved] ? saved : null;
    } catch (e) { return null; }
  }

  function saveMovie(movie) {
    try {
      if (movie) localStorage.setItem(STORAGE_KEY, movie);
      else localStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* storage blocked: pick still works for this visit */ }
  }

  function showStep(name) {
    state.step = name;
    Object.keys(steps).forEach(function (k) { steps[k].hidden = k !== name; });
  }

  function applyTheme(movie) {
    document.documentElement.setAttribute("data-theme", movie ? MOVIES[movie].theme : "neutral");
  }

  function fillMovieNames() {
    var name = state.movie ? MOVIES[state.movie].name : "";
    document.getElementById("picked-movie").textContent = name;
    document.getElementById("picked-movie-plan").textContent = name;
  }

  function showQuiz() {
    fillMovieNames();
    showStep("quiz");
    // Session 2: render the quiz questions for state.movie here.
  }

  function showPlan() {
    fillMovieNames();
    showStep("plan");
    // Session 3: render the prep plan for state.movie here.
  }

  function pickMovie(movie) {
    if (!MOVIES[movie]) return;
    state.movie = movie;
    saveMovie(movie);
    applyTheme(movie);
    showQuiz();
  }

  function switchMovie() {
    state.movie = null;
    saveMovie(null);
    applyTheme(null);
    showStep("pick");
    var first = document.querySelector(".choice");
    if (first) first.focus();
  }

  Array.prototype.forEach.call(document.querySelectorAll(".choice"), function (btn) {
    btn.addEventListener("click", function () { pickMovie(btn.getAttribute("data-movie")); });
  });
  document.getElementById("switch-movie").addEventListener("click", switchMovie);
  document.getElementById("switch-movie-plan").addEventListener("click", switchMovie);

  // Start: restore a saved pick, otherwise show the movie pick.
  state.movie = loadMovie();
  applyTheme(state.movie);
  if (state.movie) showQuiz(); else showStep("pick");

  // Expose helpers for testing and later sessions.
  window.Dunesday = {
    countdownText: countdownText,
    daysBetween: daysBetween,
    nextTarget: nextTarget,
    getState: function () { return { movie: state.movie, step: state.step }; },
    showPlan: showPlan
  };
})();
