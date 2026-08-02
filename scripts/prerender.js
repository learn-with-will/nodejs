'use strict';

/**
 * Static prerenderer for GitHub Pages.
 *
 * The site is a real Express + EJS app (see ../server.js) — this script renders
 * every route to a static HTML file so it can be hosted on a static host that
 * has no Node runtime. It reuses the exact content model and template data the
 * routes use, so the output is identical to what the server would send.
 *
 * Base path: GitHub Pages serves a project site under /<repo>/, so links must be
 * prefixed. CI sets BASE_PATH (e.g. "/nodejs/"); local `npm run build` defaults
 * to "/" (root). Rendered HTML gets its root-absolute href/src rewritten, and a
 * `window.NP_BASE` global is injected so client scripts build matching links.
 */

const fs = require('fs');
const path = require('path');
const ejs = require('ejs');
const content = require('../src/content');

const ROOT = path.join(__dirname, '..');
const VIEWS = path.join(ROOT, 'views');
const PUBLIC = path.join(ROOT, 'public');
const DIST = path.join(ROOT, 'dist');

// "" for root, or "/nodejs" for a project site. Trailing slash stripped.
const BASE = (process.env.BASE_PATH || '/').replace(/\/+$/, '');

// Mirrors the res.locals the server exposes to every template.
const NODE_VERSIONS = { activeLts: '24 "Krypton"', maintenanceLts: '22 "Jod"', current: '26' };

function render(view, data, reqPath) {
  const file = path.join(VIEWS, view + '.ejs');
  const locals = Object.assign({ path: reqPath, NODE_VERSIONS }, data);
  const html = ejs.render(fs.readFileSync(file, 'utf8'), locals, { filename: file });
  return postProcess(html);
}

function postProcess(html) {
  // Make client scripts base-path aware.
  html = html.replace(
    /<\/title>/i,
    '</title>\n    <script>window.NP_BASE=' + JSON.stringify(BASE) + ';</script>'
  );
  // Rewrite root-absolute links/assets (but not protocol-relative "//...").
  if (BASE) {
    html = html.replace(/(href|src)=(["'])\/(?!\/)/g, '$1=$2' + BASE + '/');
  }
  return html;
}

function write(rel, html) {
  const out = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('  ' + rel);
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function main() {
  content.build();

  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  console.log('Copying public/ -> dist/');
  copyDir(PUBLIC, DIST);

  console.log('Rendering pages (base="' + (BASE || '/') + '")');

  write('index.html', render('home', {
    title: 'Node.js Learning Portal',
    groups: content.getLessonsByLevel(),
    stats: content.getStats(),
    featured: content.getLessons().slice(0, 3),
  }, '/'));

  write('roadmap.html', render('roadmap', {
    title: 'Roadmap · Node.js Learning Portal',
    groups: content.getLessonsByLevel(),
    stats: content.getStats(),
  }, '/roadmap'));

  write('dashboard.html', render('dashboard', {
    title: 'Dashboard · Node.js Learning Portal',
    stats: content.getStats(),
    index: content.getSearchIndex(),
    groups: content.getLessonsByLevel(),
  }, '/dashboard'));

  write('bookmarks.html', render('bookmarks', {
    title: 'Bookmarks · Node.js Learning Portal',
    index: content.getSearchIndex(),
  }, '/bookmarks'));

  write('search.html', render('search', {
    title: 'Search · Node.js Learning Portal',
    index: content.getSearchIndex(),
    q: '',
  }, '/search'));

  let lessonCount = 0;
  let quizCount = 0;
  for (const meta of content.getLessons()) {
    const lesson = content.getLessonBySlug(meta.slug);
    write('lesson/' + meta.slug + '.html', render('lesson', {
      title: lesson.title + ' · Node.js Learning Portal',
      lesson,
      groups: content.getLessonsByLevel(),
    }, '/lesson/' + meta.slug));
    lessonCount++;

    const { lesson: ql, quiz } = content.getQuizByLessonSlug(meta.slug);
    if (ql && quiz) {
      write('lesson/' + meta.slug + '/quiz.html', render('quiz', {
        title: 'Quiz · ' + ql.title + ' · Node.js Learning Portal',
        lesson: ql,
        quiz,
      }, '/lesson/' + meta.slug + '/quiz'));
      quizCount++;
    }
  }

  // Static hosts serve 404.html for unknown paths.
  write('404.html', render('404', { title: 'Not found · Node.js Learning Portal' }, '/404'));

  console.log('\nDone: ' + lessonCount + ' lessons, ' + quizCount + ' quizzes -> dist/');
}

main();
