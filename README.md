# Node.js Learn

The content of the Node.js course at <https://learn-with-will.github.io/nodejs/>: 105 short lessons
("bites") in 12 topics, each teaching one idea in 3–5 minutes, plus a bank of 105 quiz
questions. It covers modern Node.js (22 LTS and 24): the V8 runtime and libuv architecture,
CommonJS and ES Modules, npm and package management, global process and OS interactions,
file system operations and paths, asynchronous patterns and the event loop phases,
EventEmitter and reactive events, Buffers and binary data, streams and pipelines,
HTTP servers and networking, building REST APIs with Express, concurrency with Worker Threads
and Child Processes, unit testing with node:test, performance profiling, security best practices,
and production containerization with Docker.

This repository holds **content only**. The site itself (lesson reader, quizzes, progress,
optional sign-in) is the shared [course shell](https://github.com/learn-with-will/course-shell),
which every course uses.

```text
course.json              name, brand colours, home page copy, code languages
content/topics.json      the 12 topics
content/lessons/*.md     one bite per file
content/legacy.json      old long-lesson URLs → the bites that replaced them
quiz/questions.json      the question bank
```

## Working on the course

Clone the shell next to this folder, then run its commands with this folder as the argument:

```bash
git clone https://github.com/learn-with-will/course-shell.git ../course-shell
cd ../course-shell
npm ci
npm run dev -- ../nodejs                 # live preview at http://localhost:4200
npm run validate -- ../nodejs --strict   # the check the deploy runs
```

Node 22.18 or later is required.

## Adding a lesson

1. Create `content/lessons/<slug>.md` with front-matter (`slug`, `title`, `topic`, `kind`,
   `summary`, `tags`, `related`) and the standard sections.
2. Add questions for it to `quiz/questions.json` with `"topic"` and `"lesson"`.
3. Run `npm run validate -- ../nodejs --strict` from the shell folder.

The rules (length limits, which visual fits which kind of information, the diagram syntax) are
in the shell's [CONTENT_GUIDE.md](https://github.com/learn-with-will/course-shell/blob/main/CONTENT_GUIDE.md).

## Accuracy

Facts come from official Node.js documentation (<https://nodejs.org/docs/latest/api/>) and
OpenJS Foundation specifications: an accurate bite with less content beats a fuller one with
a single falsehood.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which calls the shell's reusable
workflow: it validates this course in strict mode, builds it with the latest shell and
pubishes it to GitHub Pages. To pick up a shell change without a content change, run the
workflow by hand from the Actions tab.
