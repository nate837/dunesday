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
    dune: {
      name: "Dune: Part Three",
      level: {
        essentials: {
          videos: [{ id: "5cgVDFYmUM4", title: "Dune: Part 1 RECAP", channel: "Man of Recaps" }, { id: "ryc3to4Shk4", title: "Dune: Part 2 RECAP! (Dune 2 Ultimate Story Recap)", channel: "Film Cram!" }],
          read: "Start with the basics: Dune is set on Arrakis, a desert planet that is the only source of \"spice,\" the most valuable substance in the universe. Meet Paul Atreides and his family, the desert people called the Fremen, and the giant sandworms. That's the core of it."
        },
        refresher: {
          videos: [{ id: "tY1dXkl-Tvg", title: "Dune: Part Two in Minutes | Recap", channel: "Movies in Minutes" }, { id: "poWiludgQCw", title: "Dune: Part Two | Official Trailer 3", channel: "Legendary" }],
          read: "Quick refresher: Part One brought Paul to Arrakis, and Part Two followed him deeper into the desert with the Fremen. A short recap of both is plenty to walk in feeling ready."
        },
        light: {
          videos: [{ id: "8g18jFHCLXk", title: "Dune | Official Main Trailer", channel: "Warner Bros." }, { id: "Way9Dexny3w", title: "Dune: Part Two | Official Trailer", channel: "Warner Bros." }],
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

  // Avengers plan: one topic per plot question. Wrong or "I don't know" answers add that topic.
  var AV_TOPICS = {
    tva: { name: "The TVA", why: "The TVA (Time Variance Authority) is a secret office that keeps time on one path. It shows up in Loki, and it's the doorway into Marvel's multiverse story.", video: { id: "2ySdrMM0Jbg", title: "The TVA | Marvel Studios' Legends", channel: "Marvel Entertainment" } },
    endgame: { name: "Endgame and Steve Rogers", why: "In Endgame, the Avengers travel through time to undo Thanos's snap, and Steve Rogers stays in the past with Peggy Carter. His choice is a big part of his story now.", video: { id: "oeJ6PoADyYs", title: "Avengers: Endgame Explained In 10 Minutes", channel: "Collider" } },
    incursions: { name: "Incursions", why: "An incursion is when two universes crash into each other and one gets destroyed. It's one of the biggest ideas in Marvel's multiverse stories.", video: { id: "Eoe8S4Lw0Zo", title: "Why You NEED to Watch Multiverse of Madness Before Avengers: Doomsday", channel: "Marvel by Bob" } },
    ff: { name: "The Fantastic Four", why: "The Fantastic Four are Marvel's first family of heroes: Reed, Sue, Johnny and Ben. They come from a different universe, with its own version of Earth.", video: { id: "n-h0pIi_qLc", title: "The Only Recap You Need Before The Fantastic Four: First Steps", channel: "Looper" } },
    doom: { name: "Doctor Doom", why: "Doctor Doom is one of Marvel's biggest villains, a genius who is also a sorcerer. Robert Downey Jr. plays him, and he first showed up at the end of The Fantastic Four: First Steps.", video: { id: "GcFCIcatNc8", title: "Doctor Doom's Surprising Origins!", channel: "Marvel Entertainment" } },
    newav: { name: "The New Avengers", why: "In Thunderbolts*, a team of misfit antiheroes is shown to the public as the New Avengers. Meanwhile, Sam Wilson (Captain America) is putting together his own Avengers team.", video: { id: "Kz42ozAEb48", title: "Avengers vs New Avengers: Thunderbolts Post Credit Scene Explained!", channel: "PJ Explained" } },
    xmen: { name: "The X-Men", why: "The X-Men are a team of mutants, and some of the original movie actors are coming back, like Patrick Stewart as Professor X and Ian McKellen as Magneto. You don't need every movie, just know who they are.", video: { id: "h0kVT73AxPw", title: "X-Men RECAP: All Original Movies", channel: "Man of Recaps" } }
  };
  var AV_ORDER = ["tva", "endgame", "incursions", "ff", "doom", "newav", "xmen"];
  var AV_CATCHUP = { id: "vz0jeesUXhc", title: "Marvel RECAP before Avengers: Doomsday", channel: "Man of Recaps" };
  var AV_TRAILER = { id: "irVNGjRFZGk", title: "Avengers: Doomsday | Official Trailer | In Theaters December 18", channel: "Marvel Entertainment" };
  var PLAN_AV_NIGHT = "Build a hero snack board: popcorn, green grapes or green candy, and a drink in your favorite hero's colors. Then pick a comfy seat and get ready for opening night.";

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

  function renderDunePlan(a, skipped) {
    var p = PLAN.dune;
    var level = skipped ? "refresher" : planLevel("dune", a);
    var body = document.getElementById("plan-body");
    document.getElementById("plan-intro").textContent = skipped
      ? "No quiz? No problem. Here's a solid all-around plan to get you ready for " + p.name + "."
      : "Based on your answers, here's a fun, easy way to get ready for " + p.name + ".";

    var sec = addSection(body, "Watch these");
    p.level[level].videos.slice(0, 2).forEach(function (v) { sec.appendChild(videoLink(v, "Watch")); });

    sec = addSection(body, "A quick read");
    addText(sec, p.level[level].read);
    if (!skipped && p.excited[a.excited]) addText(sec, p.excited[a.excited], "plan-note");

    sec = addSection(body, "Before movie night");
    addText(sec, vibeActivity("dune", skipped ? null : a.vibe));
    if (!skipped && WATCH_TIPS[a.watch]) addText(sec, WATCH_TIPS[a.watch], "plan-note");
  }

  // Avengers: a topic is "got it" only when answered correctly. Wrong or "I don't know" adds that topic's explainer and video.
  function avengersResults(answers) {
    var correct = {};
    QUIZZES.avengers.forEach(function (item, i) {
      item.a.forEach(function (ans) { if (ans.correct && answers[i] === ans.value) correct[item.id] = true; });
    });
    var needs = [], solid = [];
    AV_ORDER.forEach(function (id) { (correct[id] ? solid : needs).push(id); });
    return { needs: needs, solid: solid };
  }

  function renderAvengersPlan(a, skipped, rawAnswers) {
    var body = document.getElementById("plan-body");
    var intro = document.getElementById("plan-intro");
    var sec;

    if (skipped) {
      intro.textContent = "No quiz? No problem. Here's a good all-around plan to get you ready for Avengers: Doomsday.";
      sec = addSection(body, "Start here");
      addText(sec, "One video that catches you up on the whole story:");
      sec.appendChild(videoLink(AV_CATCHUP, "Watch"));
      sec = addSection(body, "The main topics");
      AV_ORDER.forEach(function (id) {
        var t = AV_TOPICS[id];
        var card = document.createElement("div");
        card.className = "topic";
        var h = document.createElement("h4");
        h.textContent = t.name;
        card.appendChild(h);
        addText(card, t.why);
        card.appendChild(videoLink(t.video, "Watch"));
        sec.appendChild(card);
      });
    } else {
      var res = avengersResults(rawAnswers);
      var newbie = a.seen === "none" || a.seen === "idk";
      intro.textContent = res.needs.length === 0
        ? "Nice. You know your Marvel story."
        : "Based on your answers, here's what to catch up on before Avengers: Doomsday.";

      if (newbie) {
        sec = addSection(body, "Quick catch-up");
        addText(sec, "New to all this, or not sure? No stress. This one video covers the big picture, so you can walk in with the basics.");
        sec.appendChild(videoLink(AV_CATCHUP, "Watch"));
      } else if (a.seen === "few" && res.needs.length > 0) {
        sec = addSection(body, "You've got a head start");
        addText(sec, "You've seen a few of the big ones, so you don't need the whole story. Just the picks below.");
      }

      if (res.needs.length === 0) {
        sec = addSection(body, "You're solid");
        addText(sec, "You nailed every story question. No homework for you. Just enjoy the movie.");
        addText(sec, "Optional, only if you want to see footage from the movie: the official trailer.", "plan-note");
        sec.appendChild(videoLink(AV_TRAILER, "Watch"));
      } else {
        sec = addSection(body, "Brush up on these");
        res.needs.forEach(function (id) {
          var t = AV_TOPICS[id];
          var card = document.createElement("div");
          card.className = "topic";
          var h = document.createElement("h4");
          h.textContent = t.name;
          card.appendChild(h);
          addText(card, t.why);
          card.appendChild(videoLink(t.video, "Watch"));
          sec.appendChild(card);
        });
        if (res.solid.length > 0) {
          sec = addSection(body, "You're solid on");
          addText(sec, res.solid.map(function (id) { return AV_TOPICS[id].name; }).join(", ") + ". Nothing extra needed there.");
        }
      }
    }

    sec = addSection(body, "Before movie night");
    addText(sec, PLAN_AV_NIGHT);
  }

  function renderPlan() {
    var quiz = state.quiz || { answers: [], status: "skipped" };
    var a = {};
    QUIZZES[state.movie].forEach(function (item, i) { a[item.id] = quiz.answers[i] || null; });
    var skipped = quiz.status === "skipped";
    var body = document.getElementById("plan-body");
    body.innerHTML = "";
    if (state.movie === "avengers") renderAvengersPlan(a, skipped, quiz.answers);
    else renderDunePlan(a, skipped);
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
