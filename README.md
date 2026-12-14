# Dunesday

A small fan-made site to help you get ready for **Avengers: Doomsday** or **Dune: Part Three**.

Live site: https://nate837.github.io/dunesday/

## What it does
- The **Dunesday** title and a countdown in days only, until December 18 (in the visitor's local time). After that date it counts down to the next December 18.
- Pick **Avengers: Doomsday** (green theme) or **Dune: Part Three** (sand theme). The pick is remembered in the browser, and "Switch movie" clears it along with the quiz answers.
- A short story quiz for each movie, one question at a time, with progress ("2 of 8") and a Back button. Question 1 asks how much of the earlier movies you've seen. Every question has an "I don't know" option. "Skip to my prep plan" works at any point.
- A prep plan built from your answers:
  - Each topic you got wrong or didn't know gets a short plain-English explainer and a real YouTube video link.
  - Topics you got right are listed under "You're solid on".
  - If you got every story question right, you get "You're solid" and an optional official trailer.
  - "Nope, first time" or "I don't know" on question 1 adds a catch-up video. Skipping gives the catch-up video plus all topics.
  - "Retake quiz" starts over.
- Topics were picked from what the sources say each movie leans on most:
  - Avengers: Loki and the TVA, Endgame and Steve Rogers, incursions, the Fantastic Four, Doctor Doom, the New Avengers, the X-Men.
  - Dune: House Atreides and the Harkonnens, Arrakis and spice, the Fremen, the Bene Gesserit, Paul's visions and the holy war, Paul taking the throne, Paul and Chani.
- Sources: marvel.com, warnerbros.com, NME, Polygon, Screen Rant, Den of Geek, Comic Book Curious, Tatler Asia, Looper and Mary & Blake. Every video link was checked with YouTube's oEmbed.

## Files
- `index.html` - the page
- `style.css` - layout and themes
- `app.js` - countdown, movie pick, themes, quiz, prep plan

Plain HTML, CSS and JavaScript. No build step.
