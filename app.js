/* Dunesday app. Session 1: countdown, movie pick, themes. Session 2: quiz + skip.
   Session 3: prep plan built from Dunesday.getQuiz(). */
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

  // ---- Prep plan (Session 3) ----
  var PLAN = {
    avengers: {
      name: "Avengers: Doomsday",
      level: {
        essentials: {
          videos: ["Marvel movies in order beginners guide", "Avengers movies recap for beginners"],
          read: "Start with the basics: the Avengers are a crew of heroes who team up when one hero can't handle the threat alone. Get to know the core team (Iron Man, Captain America, Thor, Hulk, Black Widow and Hawkeye) and you'll follow along just fine. No need to watch everything."
        },
        refresher: {
          videos: ["Avengers Endgame recap", "Marvel timeline recap before Doomsday"],
          read: "Quick refresher: after the big battles of Infinity War and Endgame, the Marvel heroes are spread out, with new faces joining and old teams changed. A short recap of where everyone ended up is all you need to feel caught up."
        },
        light: {
          videos: ["best Avengers team up moments", "Avengers funniest moments compilation"],
          read: "You know this world, so keep it light. Think about your favorite Avengers moment and which heroes you'd love to see share the screen. That's half the fun of a big team-up movie."
        }
      },
      excited: {
        heroes: "You're here for the team-ups, so keep an eye out for who's standing next to whom. Those moments are usually the best part.",
        villain: "You're here for the big bad, so enjoy the slow build whenever the villain shows up.",
        action: "You're here for the action, so grab a good seat and enjoy the ride.",
        fun: "You're here for a fun night, so relax and enjoy the popcorn."
      },
      snacks: "Build a hero snack board: popcorn, green grapes or green candy, and a drink in your favorite hero's colors.",
      rewatch: "Throw on a favorite Avengers scene or the first Avengers movie in the background while you get the snacks ready."
    },
    dune: {
      name: "Dune: Part Three",
      level: {
        essentials: {
          videos: ["Dune explained for beginners", "Dune Part One recap"],
          read: "Start with the basics: Dune is set on Arrakis, a desert planet that is the only source of \"spice,\" the most valuable substance in the universe. Meet Paul Atreides and his family, the desert people called the Fremen, and the giant sandworms. That's the core of it."
        },
        refresher: {
          videos: ["Dune Part Two recap in 10 minutes", "Dune Part One and Two recap"],
          read: "Quick refresher: Part One brought Paul to Arrakis, and Part Two followed him deeper into the desert with the Fremen. A short recap of both is plenty to walk in feeling ready."
        },
        light: {
          videos: ["Dune best scenes compilation", "Dune soundtrack full album"],
          read: "You know Arrakis well, so keep it light. Put on the Dune soundtrack, picture those huge desert shots, and think about your favorite moment from the first two movies."
        }
      },
      excited: {
        worms: "You're here for the sandworms, so listen for the rumble whenever the desert starts to shake.",
        characters: "You're here for the characters, so watch how each of them changes as the story goes on.",
        visuals: "You're here for the look and the music, so turn the sound up and enjoy the desert shots.",
        fun: "You're here for a fun night, so relax and enjoy the popcorn."
      },
      snacks: "Make a desert snack spread: cinnamon-sugar popcorn or churros, dates, and a warm spiced chai or cinnamon drink.",
      rewatch: "Throw on the sandworm riding scene from Dune: Part Two in the background while you get set up."
    }
  };

  var WATCH_TIPS = {
    theater: "Going opening weekend? Grab your tickets early and get there in time for the trailers.",
    home: "Watching at home? Dim the lights, turn up the sound, and make your couch the best seat in the house.",
    unsure: "Not sure where you'll watch yet? Either way works. Just make it comfy."
  };

  function vibeActivity(movie, vibe) {
    var p = PLAN[movie];
    if (vibe === "snacks") return p.snacks;
    if (vibe === "rewatch") return p.rewatch;
    if (vibe === "friends") return "Start a friendly prediction game: everyone writes down one guess about the movie, folds it up, and you compare after the credits. No spoilers allowed before then.";
    if (vibe === "solo") return "Make it your own premiere: comfy seat, your favorite drink, phone on silent, and no interruptions.";
    return "Pick a cozy spot, grab your favorite snacks, and make it a proper movie night.";
  }

  // How familiar someone is: newcomers and fuzzy memories get the essentials,
  // people who know the story well get a light refresher, everyone else gets a recap.
  function planLevel(movie, a) {
    var few = a.seen === "none" || (movie === "avengers" ? a.seen === "few" : a.seen === "part1");
    var lots = movie === "avengers" ? (a.seen === "most" || a.seen === "all") : (a.seen === "both" || a.seen === "classic");
    if (a.seen === "none" || a.memory === "fuzzy") return "essentials";
    if (lots && a.memory === "great") return "light";
    if (few && a.memory !== "great") return "essentials";
    return "refresher";
  }

  function addSection(parent, title) {
    var sec = document.createElement("section");
    sec.className = "plan-section";
    var h = document.createElement("h3");
    h.textContent = title;
    sec.appendChild(h);
    parent.appendChild(sec);
    return sec;
  }

  function addText(parent, text, cls) {
    var el = document.createElement("p");
    if (cls) el.className = cls;
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }

  function renderPlan() {
    var quiz = state.quiz || { answers: [], status: "skipped" };
    var a = {};
    QUIZZES[state.movie].forEach(function (item, i) { a[item.id] = quiz.answers[i] || null; });
    var skipped = quiz.status === "skipped";
    var movie = state.movie;
    var p = PLAN[movie];
    var level = skipped ? "refresher" : planLevel(movie, a);
    var body = document.getElementById("plan-body");
    body.innerHTML = "";

    document.getElementById("plan-intro").textContent = skipped
      ? "No quiz? No problem. Here's a solid all-around plan to get you ready for " + p.name + "."
      : "Based on your answers, here's a fun, easy way to get ready for " + p.name + ".";

    // 1-2 YouTube ideas, shown as plain search phrases (no links).
    var videos = p.level[level].videos.slice();
    var sec = addSection(body, "Watch ideas");
    var ul = document.createElement("ul");
    ul.className = "plan-videos";
    videos.slice(0, 2).forEach(function (v) {
      var li = document.createElement("li");
      var label = document.createElement("span");
      label.className = "search-label";
      label.textContent = "Search on YouTube: ";
      var phrase = document.createElement("span");
      phrase.className = "search-phrase";
      phrase.textContent = "\u201c" + v + "\u201d";
      li.appendChild(label);
      li.appendChild(phrase);
      ul.appendChild(li);
    });
    sec.appendChild(ul);

    // Short, fun reading.
    sec = addSection(body, "A quick read");
    addText(sec, p.level[level].read);
    if (!skipped && p.excited[a.excited]) addText(sec, p.excited[a.excited], "plan-note");

    // Movie-night activity that matches the vibe answer.
    sec = addSection(body, "Before movie night");
    addText(sec, vibeActivity(movie, skipped ? null : a.vibe));
    if (!skipped && WATCH_TIPS[a.watch]) addText(sec, WATCH_TIPS[a.watch], "plan-note");
  }

  function retakeQuiz() {
    if (!state.movie) return;
    state.quiz = newQuiz(state.movie);
    saveQuiz();
    showQuiz();
    document.getElementById("quiz-question").focus();
  }

  function showPlan() {
    fillMovieNames();
    renderPlan();
    showStep("plan");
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
  document.getElementById("retake-quiz").addEventListener("click", retakeQuiz);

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
    // { movie, answers: { seen, memory, excited, watch, vibe }, status } or null.
    getQuiz: function () {
      if (!state.movie || !state.quiz) return null;
      var byId = {};
      QUIZZES[state.movie].forEach(function (item, i) { byId[item.id] = state.quiz.answers[i]; });
      return { movie: state.movie, answers: byId, status: state.quiz.status };
    },
    showPlan: showPlan
  };
})();
