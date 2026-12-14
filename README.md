# Dunesday

A small fan-made site to help you get ready for **Avengers: Doomsday** or **Dune: Part Three**.

Live site: https://nate837.github.io/dunesday/

## What's here
**Session 1**
- The **Dunesday** title and a countdown in days only, until December 18 (in the visitor's local time). After that date it counts down to the next December 18.
- A pick between **Avengers: Doomsday** and **Dune: Part Three**. The pick is remembered in the browser, and "Switch movie" lets you change it.
- Themes: green for Avengers, sand for Dune, with a smooth color change between them.
**Session 2**
- A quick, spoiler-free quiz of 5 questions for each movie, one question at a time, with "2 of 5" progress and a Back button.
- "Skip to my prep plan" works at any point. Answers (or the skipped flag) are saved in the browser for Session 3.
- "Switch movie" clears the pick and the quiz answers.
**Session 3**
- A personal prep plan built from the quiz answers: 1-2 YouTube ideas shown as plain "Search on YouTube:" phrases (no links), a short fun read, and a movie-night activity that matches the vibe answer.
- Newcomers get the basics, people who remember the story well get a light refresher, and everyone else gets a quick recap. Skipping the quiz gives a good default plan for the picked movie.
- A "Retake quiz" button. "Switch movie" still clears the pick and the answers.

**Marvel plot quiz and video plan (Avengers side)**
- The Avengers quiz is now 8 questions: how many Marvel movies you've seen, then 7 story questions (TVA, Endgame and Steve, incursions, the Fantastic Four, Doctor Doom, Thunderbolts*/New Avengers, the X-Men). Every question has an "I don't know" option.
- The plan only covers topics you got wrong or didn't know: a short plain-English explainer plus a real YouTube video link for each. Topics you got right are listed as "You're solid on". All right means "You're solid" with an optional trailer. Newcomers also get a catch-up video.
- Dune's plan now links real recap and trailer videos instead of search phrases.
- Sources used to pick the topics: marvel.com (Avengers: Doomsday page and cast), NME's list of what to watch before Doomsday, and Polygon's Doomsday prep guide. Every video link was checked with YouTube's oEmbed.

## Files
- `index.html` - the page
- `style.css` - layout and themes
- `app.js` - countdown, movie pick, themes, quiz, prep plan

Plain HTML, CSS and JavaScript. No build step.
