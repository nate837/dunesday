/* Dunesday app. Session 1: countdown, movie pick, themes. Session 2: quiz + skip.
   Session 3 will add the prep plan to showPlan(), using Dunesday.getQuiz(). */
(function () {
  "use strict";

  // Target: December 18. If it has already passed this year, use next year's December 18.
  var TARGET_MONTH = 11; // December (0-based)
  var TARGET_DAY = 18;
  var STORAGE_KEY = "dunesday.movie";
  var QUIZ_KEY = "dunesday.quiz";

  var MOVIES = {
    avengers: { name: "Avengers: Doomsday", theme: "avengers" },
    dune: { name: "Dune: Part Three", theme: "dune" }
  };

  // Quiz questions. Each answer has a short "value" that Session 3 can read.
  var QUIZZES = {
    avengers: [
      { id: "seen", q: "How many Marvel movies have you seen so far?", a: [
        { value: "none", text: "None yet, I'm totally new" },
        { value: "few", text: "A few of the big ones" },
        { value: "most", text: "Most of them" },
        { value: "all", text: "Pretty much all of them" }
      ] },
      { id: "memory", q: "How well do you remember the story so far?", a: [
        { value: "fuzzy", text: "Pretty fuzzy, honestly" },
        { value: "some", text: "I remember the highlights" },
        { value: "great", text: "I've got it down" }
      ] },
      { id: "excited", q: "What are you most excited for?", a: [
        { value: "heroes", text: "Seeing the heroes team up" },
        { value: "villain", text: "The big bad villain" },
        { value: "action", text: "Huge action scenes" },
        { value: "fun", text: "Just a fun movie night" }
      ] },
      { id: "watch", q: "How are you planning to watch?", a: [
        { value: "theater", text: "In the theater on opening weekend" },
        { value: "home", text: "At home when it streams" },
        { value: "unsure", text: "Haven't decided yet" }
      ] },
      { id: "vibe", q: "What's your movie-night vibe?", a: [
        { value: "snacks", text: "Snacks everywhere" },
        { value: "rewatch", text: "A rewatch beforehand" },
        { value: "friends", text: "Watching with friends" },
        { value: "solo", text: "Just me and the movie" }
      ] }
    ],
    dune: [
      { id: "seen", q: "Have you seen the earlier Dune movies?", a: [
        { value: "none", text: "Nope, this is my first" },
        { value: "part1", text: "Just Part One" },
        { value: "both", text: "Part One and Part Two" },
        { value: "classic", text: "Those, plus the older Dune movie or show" }
      ] },
      { id: "memory", q: "How well do you remember the story so far?", a: [
        { value: "fuzzy", text: "Pretty fuzzy, honestly" },
        { value: "some", text: "I remember the highlights" },
        { value: "great", text: "I've got it down" }
      ] },
      { id: "excited", q: "What are you most excited for?", a: [
        { value: "worms", text: "Sandworms, obviously" },
        { value: "characters", text: "Seeing where the characters end up" },
        { value: "visuals", text: "The desert visuals and music" },
        { value: "fun", text: "Just a fun movie night" }
      ] },
      { id: "watch", q: "How are you planning to watch?", a: [
        { value: "theater", text: "In the theater on opening weekend" },
        { value: "home", text: "At home when it streams" },
        { value: "unsure", text: "Haven't decided yet" }
      ] },
      { id: "vibe", q: "What's your movie-night vibe?", a: [
        { value: "snacks", text: "Snacks everywhere" },
        { value: "rewatch", text: "A rewatch beforehand" },
        { value: "friends", text: "Watching with friends" },
        { value: "solo", text: "Just me and the movie" }
      ] }
    ]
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

  // ---- Storage helpers ----
  function load(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function save(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) { /* storage blocked: things still work for this visit */ }
  }

  function loadMovie() {
    var saved = load(STORAGE_KEY);
    return MOVIES[saved] ? saved : null;
  }

  // Quiz record: { movie, answers: [value or null, ...], index, status: "in-progress" | "done" | "skipped" }
  function newQuiz(movie) {
    var answers = [];
    for (var i = 0; i < QUIZZES[movie].length; i++) answers.push(null);
    return { movie: movie, answers: answers, index: 0, status: "in-progress" };
  }

  function loadQuiz(movie) {
    try {
      var q = JSON.parse(load(QUIZ_KEY));
      if (q && q.movie === movie && Array.isArray(q.answers) && q.answers.length === QUIZZES[movie].length) {
        if (typeof q.index !== "number" || q.index < 0 || q.index >= q.answers.length) q.index = 0;
        return q;
      }
    } catch (e) { /* ignore bad data */ }
    return null;
  }

  function saveQuiz() {
    save(QUIZ_KEY, state.quiz ? JSON.stringify(state.quiz) : null);
  }

  // ---- Steps ----
  var steps = {
    pick: document.getElementById("step-pick"),
    quiz: document.getElementById("step-quiz"),
    plan: document.getElementById("step-plan")
  };
  var state = { movie: null, step: "pick", quiz: null };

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

  // ---- Quiz ----
  var progressEl = document.getElementById("quiz-progress");
  var questionEl = document.getElementById("quiz-question");
  var answersEl = document.getElementById("quiz-answers");
  var backBtn = document.getElementById("quiz-back");

  function renderQuestion(focus) {
    var quiz = QUIZZES[state.movie];
    var i = state.quiz.index;
    var item = quiz[i];
    progressEl.textContent = (i + 1) + " of " + quiz.length;
    questionEl.textContent = item.q;
    answersEl.innerHTML = "";
    item.a.forEach(function (ans) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "answer";
      btn.textContent = ans.text;
      btn.setAttribute("data-value", ans.value);
      var chosen = state.quiz.answers[i] === ans.value;
      btn.setAttribute("aria-pressed", chosen ? "true" : "false");
      if (chosen) btn.classList.add("chosen");
      btn.addEventListener("click", function () { answerQuestion(ans.value); });
      answersEl.appendChild(btn);
    });
    backBtn.disabled = i === 0;
    if (focus) questionEl.focus();
  }

  function answerQuestion(value) {
    var quiz = QUIZZES[state.movie];
    state.quiz.answers[state.quiz.index] = value;
    if (state.quiz.index < quiz.length - 1) {
      state.quiz.index += 1;
      saveQuiz();
      renderQuestion(true);
    } else {
      state.quiz.status = "done";
      saveQuiz();
      showPlan();
    }
  }

  function goBack() {
    if (!state.quiz || state.quiz.index === 0) return;
    state.quiz.index -= 1;
    saveQuiz();
    renderQuestion(true);
  }

  function skipQuiz() {
    if (!state.quiz) return;
    state.quiz.status = "skipped";
    saveQuiz();
    showPlan();
  }

  function showQuiz() {
    fillMovieNames();
    if (!state.quiz || state.quiz.movie !== state.movie) state.quiz = loadQuiz(state.movie) || newQuiz(state.movie);
    if (state.quiz.status === "done" || state.quiz.status === "skipped") {
      showPlan();
      return;
    }
    showStep("quiz");
    renderQuestion(false);
  }

  function showPlan() {
    fillMovieNames();
    showStep("plan");
    // Session 3: build the prep plan here for state.movie, using state.quiz
    // (answers by question id, and status "done" or "skipped").
  }

  function pickMovie(movie) {
    if (!MOVIES[movie]) return;
    state.movie = movie;
    save(STORAGE_KEY, movie);
    applyTheme(movie);
    state.quiz = loadQuiz(movie);
    showQuiz();
  }

  function switchMovie() {
    state.movie = null;
    state.quiz = null;
    save(STORAGE_KEY, null);
    save(QUIZ_KEY, null);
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
  backBtn.addEventListener("click", goBack);
  document.getElementById("skip-quiz").addEventListener("click", skipQuiz);

  // Start: restore a saved pick (and quiz), otherwise show the movie pick.
  state.movie = loadMovie();
  applyTheme(state.movie);
  if (state.movie) showQuiz(); else showStep("pick");

  // Expose helpers for testing and later sessions.
  window.Dunesday = {
    countdownText: countdownText,
    daysBetween: daysBetween,
    nextTarget: nextTarget,
    quizzes: QUIZZES,
    getState: function () { return { movie: state.movie, step: state.step }; },
    // For Session 3: { movie, answers: { seen, memory, excited, watch, vibe }, status } or null.
    getQuiz: function () {
      if (!state.movie || !state.quiz) return null;
      var byId = {};
      QUIZZES[state.movie].forEach(function (item, i) { byId[item.id] = state.quiz.answers[i]; });
      return { movie: state.movie, answers: byId, status: state.quiz.status };
    },
    showPlan: showPlan
  };
})();
