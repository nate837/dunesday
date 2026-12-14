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

  // Quiz questions. Each answer has a short "value". Avengers answers marked correct: true are the right ones.
  var QUIZZES = {
    avengers: [
      { id: "seen", q: "How many Marvel movies have you seen so far?", a: [
        { value: "none", text: "None yet, I'm totally new" },
        { value: "few", text: "A few of the big ones" },
        { value: "most", text: "Most of them" },
        { value: "all", text: "Pretty much all of them" },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "tva", q: "In Loki, what is the TVA?", a: [
        { value: "team", text: "A team of Asgardian warriors" },
        { value: "agency", text: "A secret agency that guards the flow of time", correct: true },
        { value: "stark", text: "A weapons company started by Tony Stark" },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "endgame", q: "At the end of Avengers: Endgame, what does Steve Rogers do?", a: [
        { value: "guardians", text: "Joins the Guardians of the Galaxy" },
        { value: "ironman", text: "Becomes the new Iron Man" },
        { value: "peggy", text: "Goes back in time to live a life with Peggy Carter", correct: true },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "incursions", q: "In Marvel's multiverse story, what is an \"incursion\"?", a: [
        { value: "stone", text: "A new kind of Infinity Stone" },
        { value: "collide", text: "Two universes crashing into each other", correct: true },
        { value: "invasion", text: "A villain's plan to invade Earth" },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "ff", q: "Where are the Fantastic Four from?", a: [
        { value: "different", text: "A different universe from the main MCU", correct: true },
        { value: "wakanda", text: "Wakanda" },
        { value: "shield", text: "A S.H.I.E.L.D. lab in the main MCU" },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "doom", q: "Which movie gave us our first look at Doctor Doom (played by Robert Downey Jr.)?", a: [
        { value: "ff", text: "The Fantastic Four: First Steps", correct: true },
        { value: "wakanda", text: "Black Panther: Wakanda Forever" },
        { value: "deadpool", text: "Deadpool & Wolverine" },
        { value: "thunderbolts", text: "Thunderbolts*" },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "newav", q: "At the end of Thunderbolts*, what is the team called?", a: [
        { value: "defenders", text: "The Defenders" },
        { value: "midnight", text: "The Midnight Suns" },
        { value: "newavengers", text: "The New Avengers", correct: true },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "xmen", q: "Professor X and Magneto come from which older movies?", a: [
        { value: "spiderman", text: "The Spider-Man movies" },
        { value: "guardians", text: "The Guardians of the Galaxy movies" },
        { value: "xmen", text: "The original X-Men movies from before the MCU", correct: true },
        { value: "idk", text: "I don't know" }
      ] }
    ],
    dune: [
      { id: "seen", q: "Have you seen the earlier Dune movies?", a: [
        { value: "none", text: "Nope, this is my first" },
        { value: "part1", text: "Just Part One" },
        { value: "both", text: "Part One and Part Two" },
        { value: "classic", text: "Those, plus the older Dune movie or show" },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "atreides", q: "In the first Dune movie, who is behind the attack that destroys House Atreides?", a: [
        { value: "fremen", text: "The Fremen" },
        { value: "harkonnen", text: "House Harkonnen, with the Emperor's secret help", correct: true },
        { value: "bene", text: "The Bene Gesserit" },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "spice", q: "Why is the desert planet Arrakis so important?", a: [
        { value: "home", text: "It's the Emperor's home planet" },
        { value: "water", text: "It's the only planet with oceans" },
        { value: "spice", text: "It's where spice comes from, which makes space travel possible", correct: true },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "fremen", q: "Who are the Fremen?", a: [
        { value: "desert", text: "The people of the desert on Arrakis, who Paul joins", correct: true },
        { value: "soldiers", text: "The Emperor's soldiers" },
        { value: "smugglers", text: "A gang of spice smugglers" },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "bene", q: "Who are the Bene Gesserit?", a: [
        { value: "guard", text: "The Emperor's royal guard" },
        { value: "sisters", text: "A secret sisterhood with special training and long-term plans", correct: true },
        { value: "army", text: "An army that fights for House Harkonnen" },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "visions", q: "What are Paul's visions mostly warning him about?", a: [
        { value: "war", text: "A terrible holy war spreading across the galaxy in his name", correct: true },
        { value: "stash", text: "Where to find a hidden spice stash" },
        { value: "castle", text: "How to rebuild the Atreides castle" },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "throne", q: "At the end of Part Two, Paul takes the throne and plans to marry who?", a: [
        { value: "chani", text: "Chani" },
        { value: "irulan", text: "Princess Irulan, the Emperor's daughter", correct: true },
        { value: "jessica", text: "Lady Jessica" },
        { value: "idk", text: "I don't know" }
      ] },
      { id: "chani", q: "At the end of Part Two, what does Chani do?", a: [
        { value: "marries", text: "She marries Paul" },
        { value: "harkonnens", text: "She joins the Harkonnens" },
        { value: "leaves", text: "She walks away from Paul", correct: true },
        { value: "idk", text: "I don't know" }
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

  // ---- Prep plan ----
  // One topic per plot question. Wrong or "I don't know" answers add that topic's explainer and video.
  // Right answers go under "You're solid on". Question 1 (movies seen) can add a catch-up video.
  var PLANS = {
    avengers: {
      name: "Avengers: Doomsday",
      newbie: ["none", "idk"], headStart: ["few"],
      night: "Build a hero snack board: popcorn, green grapes or green candy, and a drink in your favorite hero's colors. Then pick a comfy seat and get ready for opening night.",
      catchup: { id: "vz0jeesUXhc", title: "Marvel RECAP before Avengers: Doomsday", channel: "Man of Recaps" },
      trailer: { id: "irVNGjRFZGk", title: "Avengers: Doomsday | Official Trailer | In Theaters December 18", channel: "Marvel Entertainment" },
      order: ["tva", "endgame", "incursions", "ff", "doom", "newav", "xmen"],
      topics: {
        tva: { name: "Loki and the TVA", why: "The TVA (Time Variance Authority) is a secret office that keeps time on one path. It shows up in Loki, the show that opens the door to Marvel's multiverse story.", video: { id: "2ySdrMM0Jbg", title: "The TVA | Marvel Studios' Legends", channel: "Marvel Entertainment" } },
        endgame: { name: "Endgame and Steve Rogers", why: "In Endgame, the Avengers travel through time to undo Thanos's snap, and Steve Rogers stays in the past with Peggy Carter. His choice is a big part of his story now.", video: { id: "oeJ6PoADyYs", title: "Avengers: Endgame Explained In 10 Minutes", channel: "Collider" } },
        incursions: { name: "Incursions", why: "An incursion is when two universes crash into each other and one gets destroyed. It's one of the biggest ideas in Marvel's multiverse stories.", video: { id: "Eoe8S4Lw0Zo", title: "Why You NEED to Watch Multiverse of Madness Before Avengers: Doomsday", channel: "Marvel by Bob" } },
        ff: { name: "The Fantastic Four", why: "The Fantastic Four are Marvel's first family of heroes: Reed, Sue, Johnny and Ben. They come from a different universe, with its own version of Earth.", video: { id: "n-h0pIi_qLc", title: "The Only Recap You Need Before The Fantastic Four: First Steps", channel: "Looper" } },
        doom: { name: "Doctor Doom", why: "Doctor Doom is one of Marvel's biggest villains, a genius who is also a sorcerer. Robert Downey Jr. plays him, and he first showed up at the end of The Fantastic Four: First Steps.", video: { id: "GcFCIcatNc8", title: "Doctor Doom's Surprising Origins!", channel: "Marvel Entertainment" } },
        newav: { name: "The New Avengers", why: "In Thunderbolts*, a team of misfit antiheroes is shown to the public as the New Avengers. Meanwhile, Sam Wilson (Captain America) is putting together his own Avengers team, so there are now two.", video: { id: "Kz42ozAEb48", title: "Avengers vs New Avengers: Thunderbolts Post Credit Scene Explained!", channel: "PJ Explained" } },
        xmen: { name: "The X-Men", why: "The X-Men are a team of mutants, and some of the original movie actors are coming back, like Patrick Stewart as Professor X and Ian McKellen as Magneto. You don't need every movie, just know who they are.", video: { id: "h0kVT73AxPw", title: "X-Men RECAP: All Original Movies", channel: "Man of Recaps" } }
      }
    },
    dune: {
      name: "Dune: Part Three",
      note: "Part Three draws mostly from Frank Herbert's book Dune Messiah, and it picks up well after Part Two.",
      newbie: ["none", "idk"], headStart: ["part1"],
      night: "Make a desert snack spread: cinnamon-sugar popcorn or churros, dates, and a warm spiced chai or cinnamon drink. Then pick a comfy seat and get ready for opening night.",
      catchup: { id: "wWgxu9sWDTI", title: "The Only Recap You Need Before Dune: Part Three", channel: "Looper" },
      trailer: { id: "NdvqHc56lE0", title: "Dune: Part Three | Official Trailer", channel: "Warner Bros." },
      order: ["atreides", "spice", "fremen", "bene", "visions", "throne", "chani"],
      topics: {
        atreides: { name: "House Atreides, the Harkonnens and the Emperor", why: "In the first movie, the Emperor secretly teams up with House Harkonnen to destroy House Atreides and take back Arrakis. Paul and his mother Jessica survive and escape into the desert.", video: { id: "55kW6cbLTOk", title: "Dune Explained: Unraveling the Emperor's Betrayal of Duke Leto", channel: "Collider" } },
        spice: { name: "Arrakis and spice", why: "Arrakis is a desert planet, and it's the source of spice, a rare substance that makes travel between the stars possible. Whoever controls Arrakis controls enormous power.", video: { id: "YUP3vA-Hq_k", title: "Dune | Filmbooks: The Spice Melange | Warner Bros. Entertainment", channel: "Warner Bros. Entertainment" } },
        fremen: { name: "The Fremen", why: "The Fremen are the tough people of the Arrakis desert. Paul joins them, and many come to believe he is their long-promised leader.", video: { id: "EJH8YqycpYE", title: "The Backstory Of Dune's Fremen Fully Explained", channel: "Looper" } },
        bene: { name: "The Bene Gesserit", why: "The Bene Gesserit are a secret sisterhood with special training who make long-term plans and shape powerful family lines. Paul's mother Jessica is one of them.", video: { id: "Fp877uyHYgc", title: "How the Bene Gesserit Got Their Power | Dune: Prophecy | Max", channel: "HBO Max" } },
        visions: { name: "Paul's visions and the holy war", why: "Paul sees visions of possible futures, and the worst one is a holy war fought across the galaxy in his name. By the end of Part Two, that war is starting.", video: { id: "_3O9Z7VkdvA", title: "Dune: Paul’s Dreams And Visions Explained", channel: "ScreenRant" } },
        throne: { name: "Paul takes the throne", why: "By the end of Part Two, Paul has taken the Emperor's throne, and he plans to marry the Emperor's daughter, Princess Irulan, to make his claim official.", video: { id: "hoP_ZZbqwRs", title: "The Ending Of Dune 2 Explained", channel: "Looper" } },
        chani: { name: "Paul and Chani", why: "Chani loves Paul, but she doesn't like where his choices are taking him. At the end of Part Two, she walks away from him.", video: { id: "PV6kRT_CXSU", title: "The Chani Problem: Understanding Villeneuve's Biggest Dune Change", channel: "The Understory" } }
      }
    }
  };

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

  // A real YouTube watch link with its title and channel.
  function videoLink(video, label) {
    var wrap = document.createElement("p");
    wrap.className = "plan-video";
    var lab = document.createElement("span");
    lab.className = "search-label";
    lab.textContent = (label || "Watch") + ": ";
    var a = document.createElement("a");
    a.href = "https://www.youtube.com/watch?v=" + video.id;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = video.title;
    var by = document.createElement("span");
    by.className = "plan-channel";
    by.textContent = " (" + video.channel + ")";
    wrap.appendChild(lab);
    wrap.appendChild(a);
    wrap.appendChild(by);
    return wrap;
  }

  function topicCard(t) {
    var card = document.createElement("div");
    card.className = "topic";
    var h = document.createElement("h4");
    h.textContent = t.name;
    card.appendChild(h);
    addText(card, t.why);
    card.appendChild(videoLink(t.video, "Watch"));
    return card;
  }

  // A topic counts as "got it" only when its question was answered correctly.
  function planResults(movie, answers) {
    var cfg = PLANS[movie];
    var correct = {};
    QUIZZES[movie].forEach(function (item, i) {
      item.a.forEach(function (ans) { if (ans.correct && answers[i] === ans.value) correct[item.id] = true; });
    });
    var needs = [], solid = [];
    cfg.order.forEach(function (id) { (correct[id] ? solid : needs).push(id); });
    return { needs: needs, solid: solid };
  }

  function renderPlan() {
    var movie = state.movie;
    var cfg = PLANS[movie];
    var quiz = state.quiz || { answers: [], status: "skipped" };
    var skipped = quiz.status === "skipped";
    var seen = quiz.answers[0] || null;
    var body = document.getElementById("plan-body");
    var intro = document.getElementById("plan-intro");
    var sec;
    body.innerHTML = "";

    if (skipped) {
      intro.textContent = "No quiz? No problem. Here's a good all-around plan to get you ready for " + cfg.name + ".";
      sec = addSection(body, "Start here");
      addText(sec, "One video that catches you up on the whole story:");
      sec.appendChild(videoLink(cfg.catchup, "Watch"));
      sec = addSection(body, "The main topics");
      cfg.order.forEach(function (id) { sec.appendChild(topicCard(cfg.topics[id])); });
    } else {
      var res = planResults(movie, quiz.answers);
      intro.textContent = res.needs.length === 0
        ? "Nice. You know your story."
        : "Based on your answers, here's what to catch up on before " + cfg.name + ".";

      if (cfg.newbie.indexOf(seen) !== -1) {
        sec = addSection(body, "Quick catch-up");
        addText(sec, "New to all this, or not sure? No stress. This one video covers the big picture, so you can walk in with the basics.");
        sec.appendChild(videoLink(cfg.catchup, "Watch"));
      } else if (cfg.headStart.indexOf(seen) !== -1 && res.needs.length > 0) {
        sec = addSection(body, "You've got a head start");
        addText(sec, "You've seen some of it already, so you don't need the whole story. Just the picks below.");
      }

      if (res.needs.length === 0) {
        sec = addSection(body, "You're solid");
        addText(sec, "You nailed every story question. No homework for you. Just enjoy the movie.");
        addText(sec, "Optional, only if you want to see footage from the movie: the official trailer.", "plan-note");
        sec.appendChild(videoLink(cfg.trailer, "Watch"));
      } else {
        sec = addSection(body, "Brush up on these");
        res.needs.forEach(function (id) { sec.appendChild(topicCard(cfg.topics[id])); });
        if (res.solid.length > 0) {
          sec = addSection(body, "You're solid on");
          addText(sec, res.solid.map(function (id) { return cfg.topics[id].name; }).join(", ") + ". Nothing extra needed there.");
        }
      }
    }

    if (cfg.note) addText(body, cfg.note, "plan-note plan-footnote");
    sec = addSection(body, "Before movie night");
    addText(sec, cfg.night);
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
