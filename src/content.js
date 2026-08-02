'use strict';

/**
 * Content model.
 *
 * Reads the course manifest, the lesson Markdown files, and the quiz JSON files
 * from `public/`, then builds an in-memory model the routes can query. Content
 * is data-driven: drop a Markdown file + a manifest entry (+ an optional quiz
 * JSON) and it shows up across the site with no code changes.
 */

const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { render } = require('./markdown');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const CONTENT_DIR = path.join(PUBLIC_DIR, 'content');
const QUIZ_DIR = path.join(PUBLIC_DIR, 'quizzes');
const MANIFEST_PATH = path.join(CONTENT_DIR, 'course-manifest.json');

/** The three difficulty tracks, in the order they should appear. */
const LEVELS = ['beginner', 'intermediate', 'advanced'];

const LEVEL_META = {
  beginner: {
    label: 'Beginner',
    blurb: 'Install the runtime, run your first script, and learn how modules and npm fit together.',
  },
  intermediate: {
    label: 'Intermediate',
    blurb: 'The core library — files, paths, HTTP, events, and streams that real programs are built from.',
  },
  advanced: {
    label: 'Advanced',
    blurb: 'Concurrency, performance, diagnostics, testing, and security for production-grade services.',
  },
};

let model = emptyModel();

function emptyModel() {
  return {
    lessons: [], // ordered LessonMeta[] with derived prev/next + hasQuiz
    bySlug: new Map(),
    byId: new Map(),
    quizzes: new Map(), // lessonId -> Quiz
    lessonHtml: new Map(), // lessonId -> { html, toc }
  };
}

function readManifest() {
  const raw = fs.readFileSync(MANIFEST_PATH, 'utf8');
  const entries = JSON.parse(raw);
  if (!Array.isArray(entries)) {
    throw new Error('course-manifest.json must contain a JSON array');
  }
  return entries;
}

/** (Re)build the in-memory model from disk. Called at startup. */
function build() {
  const next = emptyModel();

  const entries = readManifest()
    .slice()
    .sort((a, b) => a.order - b.order);

  // Load quizzes first so we can flag which lessons have one.
  if (fs.existsSync(QUIZ_DIR)) {
    for (const file of fs.readdirSync(QUIZ_DIR)) {
      if (!file.endsWith('.json')) continue;
      const quiz = JSON.parse(fs.readFileSync(path.join(QUIZ_DIR, file), 'utf8'));
      if (quiz && quiz.lessonId) next.quizzes.set(quiz.lessonId, quiz);
    }
  }

  entries.forEach((meta, index) => {
    const filePath = path.join(CONTENT_DIR, meta.file);
    let html = '';
    let toc = [];
    if (fs.existsSync(filePath)) {
      const parsed = matter(fs.readFileSync(filePath, 'utf8'));
      const rendered = render(parsed.content);
      html = rendered.html;
      toc = rendered.toc;
    } else {
      console.warn(`[content] missing lesson file: ${meta.file}`);
    }

    const lesson = {
      ...meta,
      hasQuiz: next.quizzes.has(meta.id),
      // prev/next are filled in after the whole list is known
      prev: null,
      next: null,
      _index: index,
    };

    next.lessons.push(lesson);
    next.bySlug.set(meta.slug, lesson);
    next.byId.set(meta.id, lesson);
    next.lessonHtml.set(meta.id, { html, toc });
  });

  // Wire up previous/next navigation across the ordered list.
  next.lessons.forEach((lesson, i) => {
    lesson.prev = i > 0 ? summary(next.lessons[i - 1]) : null;
    lesson.next = i < next.lessons.length - 1 ? summary(next.lessons[i + 1]) : null;
  });

  model = next;
  return model;
}

/** A trimmed lesson reference used for prev/next links. */
function summary(lesson) {
  return { slug: lesson.slug, title: lesson.title, level: lesson.level };
}

// ---------------------------------------------------------------------------
// Query API used by the routes
// ---------------------------------------------------------------------------

function getLessons() {
  return model.lessons;
}

/** Lessons grouped by level, in level order, each group sorted by `order`. */
function getLessonsByLevel() {
  return LEVELS.map((level) => ({
    level,
    ...LEVEL_META[level],
    lessons: model.lessons.filter((l) => l.level === level),
  }));
}

function getLessonBySlug(slug) {
  const lesson = model.bySlug.get(slug);
  if (!lesson) return null;
  const { html, toc } = model.lessonHtml.get(lesson.id) || { html: '', toc: [] };
  return { ...lesson, html, toc };
}

function getQuizByLessonSlug(slug) {
  const lesson = model.bySlug.get(slug);
  if (!lesson) return { lesson: null, quiz: null };
  return { lesson, quiz: model.quizzes.get(lesson.id) || null };
}

/** Lightweight index (no HTML) for client-side search / dashboards. */
function getSearchIndex() {
  return model.lessons.map((l) => ({
    id: l.id,
    slug: l.slug,
    title: l.title,
    level: l.level,
    order: l.order,
    duration: l.duration,
    summary: l.summary || '',
    tags: l.tags || [],
    hasQuiz: l.hasQuiz,
  }));
}

function getStats() {
  const total = model.lessons.length;
  const byLevel = LEVELS.map((level) => ({
    level,
    label: LEVEL_META[level].label,
    total: model.lessons.filter((l) => l.level === level).length,
  }));
  const totalMinutes = model.lessons.reduce((sum, l) => sum + (l.duration || 0), 0);
  const quizCount = model.quizzes.size;
  return { total, byLevel, totalMinutes, quizCount };
}

module.exports = {
  LEVELS,
  LEVEL_META,
  build,
  getLessons,
  getLessonsByLevel,
  getLessonBySlug,
  getQuizByLessonSlug,
  getSearchIndex,
  getStats,
};
