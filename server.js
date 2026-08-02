'use strict';

/**
 * Node.js Learning Portal — Express + EJS server.
 *
 * A server-rendered application: every page is built on the server from the
 * data-driven content model, then progressively enhanced on the client for the
 * quiz engine, dark mode, and progress tracking (localStorage).
 */

const path = require('path');
const express = require('express');
const content = require('./src/content');

// Build the in-memory content model once at startup.
content.build();

const app = express();
const PORT = process.env.PORT || 3000;

// View engine ----------------------------------------------------------------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static assets ---------------------------------------------------------------
app.use(
  express.static(path.join(__dirname, 'public'), {
    // Long-lived caching for content assets is fine for a static learning site.
    maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0,
  })
);

// Make a few things available to every template.
app.use((req, res, next) => {
  res.locals.path = req.path;
  res.locals.NODE_VERSIONS = { activeLts: '24 "Krypton"', maintenanceLts: '22 "Jod"', current: '26' };
  next();
});

// Routes ----------------------------------------------------------------------

app.get('/', (req, res) => {
  const groups = content.getLessonsByLevel();
  const stats = content.getStats();
  const featured = content.getLessons().slice(0, 3);
  res.render('home', { title: 'Node.js Learning Portal', groups, stats, featured });
});

app.get('/roadmap', (req, res) => {
  res.render('roadmap', {
    title: 'Roadmap · Node.js Learning Portal',
    groups: content.getLessonsByLevel(),
    stats: content.getStats(),
  });
});

app.get('/dashboard', (req, res) => {
  res.render('dashboard', {
    title: 'Dashboard · Node.js Learning Portal',
    stats: content.getStats(),
    index: content.getSearchIndex(),
    groups: content.getLessonsByLevel(),
  });
});

app.get('/bookmarks', (req, res) => {
  res.render('bookmarks', {
    title: 'Bookmarks · Node.js Learning Portal',
    index: content.getSearchIndex(),
  });
});

app.get('/search', (req, res) => {
  res.render('search', {
    title: 'Search · Node.js Learning Portal',
    index: content.getSearchIndex(),
    q: typeof req.query.q === 'string' ? req.query.q : '',
  });
});

app.get('/lesson/:slug', (req, res, next) => {
  const lesson = content.getLessonBySlug(req.params.slug);
  if (!lesson) return next();
  res.render('lesson', {
    title: `${lesson.title} · Node.js Learning Portal`,
    lesson,
    groups: content.getLessonsByLevel(),
  });
});

app.get('/lesson/:slug/quiz', (req, res, next) => {
  const { lesson, quiz } = content.getQuizByLessonSlug(req.params.slug);
  if (!lesson || !quiz) return next();
  res.render('quiz', {
    title: `Quiz · ${lesson.title} · Node.js Learning Portal`,
    lesson,
    quiz,
  });
});

// 404 -------------------------------------------------------------------------
app.use((req, res) => {
  res.status(404).render('404', { title: 'Not found · Node.js Learning Portal' });
});

app.listen(PORT, () => {
  console.log(`\n  Node.js Learning Portal running at http://localhost:${PORT}\n`);
});

module.exports = app;
