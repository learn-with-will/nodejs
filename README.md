# Node.js Learning Portal

A **server-rendered** learning platform for **Node.js** itself: read lessons, take
quizzes, and track your progress. Built the way it teaches — with **Node.js**,
**Express**, and **EJS** — and styled after [nodejs.org](https://nodejs.org).

This is the Node.js entry in a family of learning portals (see the sibling `angular/` and
`react/` projects). Each teaches its own technology; this one teaches the Node.js runtime,
its core library, and the practices that ship real services.

## Features

- **Roadmap** of 21 lessons grouped by level (beginner / intermediate / advanced).
- **Lesson reader** with server-rendered Markdown, syntax highlighting (highlight.js), a
  table of contents with scroll-spy, previous/next navigation, mark-complete, bookmarking,
  and interactive **flash cards**.
- **Quizzes** with five question types — single-choice, multiple-choice, fill-blank,
  ordering, and match-pair — graded instantly with a review mode and explanations.
- **Dashboard** with completion stats, per-level progress, average score, and quiz history.
- **Search** and **bookmarks** pages.
- **Dark mode** with persistence, and a responsive layout.
- All progress persists to `localStorage` — no account, no database.

Everything is **truthful and sourced from the official Node.js documentation** — every
lesson links to `nodejs.org` (and, where relevant, MDN, npm, and Express docs).

## Run it

Requires an active LTS Node.js (18+; developed on Node 22/24).

```bash
npm install
npm start          # http://localhost:3000
npm run dev        # same, with auto-restart on file changes (node --watch)
```

## How it's built

A classic Node web stack — the app genuinely *is* a Node.js program:

- **Express** serves routes and static assets.
- **EJS** templates render every page on the server.
- **marked** + **highlight.js** turn lesson Markdown into highlighted HTML at load time.
- **gray-matter** strips YAML front-matter from lessons.
- A small amount of **vanilla client JS** adds the quiz engine, dark mode, flash-card
  flips, TOC scroll-spy, and `localStorage` progress tracking.

## Project structure

```text
nodejs/
├── server.js              # Express app: view engine, static, routes, 404
├── src/
│   ├── content.js         # loads the manifest, lessons, and quizzes into a model
│   └── markdown.js        # marked + highlight.js + heading ids + TOC extraction
├── views/                 # EJS templates
│   ├── partials/          # header (nav), footer, logo, lesson-card
│   ├── home.ejs  roadmap.ejs  lesson.ejs  quiz.ejs
│   └── dashboard.ejs  search.ejs  bookmarks.ejs  404.ejs
├── public/
│   ├── css/               # styles.css (Node-branded design system) + highlight.css
│   ├── js/                # app.js, lesson.js, quiz.js, dashboard.js, search.js, bookmarks.js
│   ├── content/           # lesson Markdown + course-manifest.json
│   └── quizzes/           # one <lessonId>.json per quiz
└── package.json
```

## The curriculum

| Level | Lessons |
| --- | --- |
| **Beginner** | What Is Node.js? · Modules (CommonJS & ESM) · npm & package.json · The Global Scope & `process` · Reading & Writing Files (`fs`) · Paths, `path` & `os` · Your First HTTP Server |
| **Intermediate** | Async (callbacks → promises → async/await) · The Event Loop · Events & `EventEmitter` · Buffers & Binary Data · Streams & Pipelines · Error Handling & Debugging · Building CLIs |
| **Advanced** | Testing with `node:test` · Worker Threads · Child Processes · Diagnostics & Performance · Security Best Practices · Building APIs with Express · Packaging & Deploying |

## Adding content — no code changes required

### Add a lesson

1. Create a Markdown file under `public/content/<level>/`, e.g.
   `public/content/beginner/lesson-22.md`, starting with YAML front-matter:

   ```md
   ---
   id: lesson-22
   slug: streams-in-practice
   title: Streams in Practice
   level: beginner
   order: 22
   duration: 20
   tags: [streams, io]
   ---

   # Learning Objectives
   ...
   ```

2. Add a matching entry to `public/content/course-manifest.json`:

   ```json
   {
     "id": "lesson-22",
     "slug": "streams-in-practice",
     "title": "Streams in Practice",
     "level": "beginner",
     "order": 22,
     "duration": 20,
     "file": "beginner/lesson-22.md",
     "summary": "Apply streams to a real task.",
     "tags": ["streams", "io"]
   }
   ```

The lesson now appears in the roadmap, sidebar, search, and home — automatically.

> **Flash cards:** a heading titled `Flash Cards` followed by a list of `**Q:** … **A:** …`
> items is turned into interactive flip cards in the browser.

### Add a quiz

Create `public/quizzes/<lessonId>.json` (e.g. `public/quizzes/lesson-22.json`):

```json
{
  "id": "quiz-22",
  "lessonId": "lesson-22",
  "title": "Streams in Practice",
  "passingScore": 70,
  "questions": [
    { "id": "q1", "type": "single-choice", "prompt": "…",
      "options": [{ "id": "a", "text": "…" }], "answer": "a",
      "explanation": "…" }
  ]
}
```

Supported question `type` values: `single-choice`, `multiple-choice`, `fill-blank`,
`ordering`, `match-pair`. See `public/quizzes/lesson-05.json` (ordering) and
`public/quizzes/lesson-02.json` (match-pair) for examples.

## Tech stack

Node.js · Express · EJS · marked · highlight.js · gray-matter · vanilla client JS ·
`localStorage`.

## Notes

Node.js is a trademark of the OpenJS Foundation. This is an independent educational
project; content is derived from the official Node.js documentation.
