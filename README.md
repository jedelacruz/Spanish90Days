# Spanish 90

A phone-first app for going from A1 to B1 Spanish in 90 days, aimed at English–Spanish bilingual call center jobs. It's styled like Duolingo: a lesson path, XP, streaks and daily quests.

## Prefer paper? The PDF
[guide/Spanish90-Complete-Guide.pdf](guide/Spanish90-Complete-Guide.pdf) contains the whole course in 110 pages and needs no app or Claude:
- the 90-day checklist and all 65 lessons
- weekly quizzes, 3 checkpoint exams and verb tables
- vocabulary, the call center phrasebook, role-plays and interview answers
- the watch list, free speaking options and an answer key

To rebuild it, run `node build/guide.mjs`, then print `guide/Spanish90-Complete-Guide.html` to PDF from Chrome (headless `--print-to-pdf` works).

## What's inside
- **Learn**: 13 units (one per week) with 65 bite-size lessons. Each has notes, then exercises: word tiles, listening, typing, matching and translation. After every unit come a review, a weekly quiz, a customer-call role-play, and checkpoints after Units 4, 8 and 13.
- **Practice**: spaced-repetition flashcards, verb drills (40 verbs, 11 tenses), redoing your mistakes, short stories from Mexico, and a list of things to watch and listen to.
- **Lupita**: a fox chat buddy who talks at your level and corrects every message.
- **Calls**: 8 customer-call role-plays with a QA scorecard, a mock recruiter interview, a phrasebook and model interview answers.
- **Me**: streak, XP, hours studied, a 90-day calendar, quiz scores, and backing up or restoring your progress.

## Saving
Progress saves automatically in the browser (localStorage) on whatever device you use. When the app is opened in Claude, it also saves to your Claude account, so it syncs between phone and computer. Use **Me → Copy backup code** to move your progress by hand.

## Which parts need Claude
Lessons, flashcards, verb drills, the guidebook, the phrasebook and progress tracking work anywhere, including GitHub Pages. Lupita, quizzes, stories, the writing check and the calls use Claude, so they only work when the app is opened in Claude (the Claude app or claude.ai).

## Use it on your phone
- With Claude: open the artifact link in the Claude app.
- Without Claude: turn on GitHub Pages (Settings → Pages → Deploy from branch → `main`, folder `/root`). Then open `https://<user>.github.io/Spanish90Days/` and use **Add to Home Screen**.

## Building
`index.html` and `app/index.html` are generated. Edit `app/src.html` or the data in `build/`, then run:

```
node build/assemble.mjs
```

- `build/verbs.mjs` generates `build/verbs.json` (the conjugation engine).
- `build/curriculum.mjs` holds the 13 units.
- `build/extras.mjs` holds the vocabulary, the watch list, the phrasebook, the call scenarios and the interview questions.
- `hub/` and `practice/` are the older two-page version.
