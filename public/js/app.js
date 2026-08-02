/* Shared client runtime: progress store (localStorage), theme + nav toggles,
   and syncing completion/bookmark state onto any cards or sidebar links.
   Loaded first (from <head>, deferred) so page scripts can use window.NP. */
(function () {
  'use strict';

  var KEYS = {
    theme: 'np-theme',
    completed: 'np-completed',
    bookmarks: 'np-bookmarks',
    attempts: 'np-quiz-attempts',
  };

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var listeners = [];

  var NP = {
    // --- completion ---
    getCompleted: function () {
      return read(KEYS.completed, []);
    },
    isComplete: function (id) {
      return this.getCompleted().indexOf(id) !== -1;
    },
    setComplete: function (id, done) {
      var list = this.getCompleted();
      var i = list.indexOf(id);
      if (done && i === -1) list.push(id);
      if (!done && i !== -1) list.splice(i, 1);
      write(KEYS.completed, list);
      this.emit();
    },
    toggleComplete: function (id) {
      this.setComplete(id, !this.isComplete(id));
      return this.isComplete(id);
    },

    // --- bookmarks ---
    getBookmarks: function () {
      return read(KEYS.bookmarks, []);
    },
    isBookmarked: function (id) {
      return this.getBookmarks().indexOf(id) !== -1;
    },
    toggleBookmark: function (id) {
      var list = this.getBookmarks();
      var i = list.indexOf(id);
      if (i === -1) list.push(id);
      else list.splice(i, 1);
      write(KEYS.bookmarks, list);
      this.emit();
      return this.isBookmarked(id);
    },

    // --- quiz attempts ---
    getAttempts: function () {
      return read(KEYS.attempts, []);
    },
    addAttempt: function (attempt) {
      var list = this.getAttempts();
      list.push(attempt);
      write(KEYS.attempts, list);
      this.emit();
    },
    bestScore: function (lessonId) {
      return this.getAttempts()
        .filter(function (a) {
          return a.lessonId === lessonId;
        })
        .reduce(function (best, a) {
          return Math.max(best, a.score);
        }, -1);
    },
    passedLessonIds: function () {
      var set = {};
      this.getAttempts().forEach(function (a) {
        if (a.passed) set[a.lessonId] = true;
      });
      return Object.keys(set);
    },

    resetAll: function () {
      write(KEYS.completed, []);
      write(KEYS.bookmarks, []);
      write(KEYS.attempts, []);
      this.emit();
    },

    // --- shared lesson-card builder (used by search & bookmarks) ---
    buildCard: function (lesson) {
      var completed = this.isComplete(lesson.id);
      var bookmarked = this.isBookmarked(lesson.id);
      var a = document.createElement('a');
      a.className =
        'lesson-card' + (completed ? ' is-complete' : '') + (bookmarked ? ' is-bookmarked' : '');
      a.href = (window.NP_BASE || '') + '/lesson/' + lesson.slug;
      a.setAttribute('data-lesson-id', lesson.id);
      a.setAttribute('data-slug', lesson.slug);
      var tags = (lesson.tags || [])
        .slice(0, 3)
        .map(function (t) {
          return '<span class="tag">#' + escapeHtml(t) + '</span>';
        })
        .join('');
      if (lesson.hasQuiz) tags += '<span class="tag tag-quiz">quiz</span>';
      a.innerHTML =
        '<span class="lesson-card-accent accent-' + lesson.level + '"></span>' +
        '<div class="lesson-card-body">' +
        '<div class="lesson-card-top">' +
        '<span class="badge badge-' + lesson.level + '">' + lesson.level + '</span>' +
        '<span class="lesson-card-meta"><span class="dot-complete">&#10003;</span>' +
        '<span class="lesson-card-duration">' + lesson.duration + ' min</span></span>' +
        '</div>' +
        '<h3 class="lesson-card-title">' + escapeHtml(lesson.title) + '</h3>' +
        (lesson.summary ? '<p class="lesson-card-summary">' + escapeHtml(lesson.summary) + '</p>' : '') +
        '<div class="lesson-card-foot">' + tags + '</div>' +
        '</div>';
      return a;
    },

    // --- tiny pub/sub so views can refresh when the store changes ---
    onChange: function (cb) {
      listeners.push(cb);
    },
    emit: function () {
      listeners.forEach(function (cb) {
        try {
          cb();
        } catch (e) {}
      });
    },
  };

  window.NP = NP;

  // --- Theme -----------------------------------------------------------------
  function applyTheme(dark) {
    document.documentElement.classList.toggle('dark', dark);
    // Store the theme as a plain string (NOT JSON) so the early inline theme-init
    // script in <head> — which reads it raw — matches on the next page load.
    try {
      localStorage.setItem(KEYS.theme, dark ? 'dark' : 'light');
    } catch (e) {}
  }
  function initTheme() {
    var toggle = document.getElementById('themeToggle');
    if (!toggle) return;
    toggle.addEventListener('click', function () {
      applyTheme(!document.documentElement.classList.contains('dark'));
    });
  }

  // --- Mobile nav ------------------------------------------------------------
  function initNav() {
    var toggle = document.getElementById('navToggle');
    var links = document.getElementById('navLinks');
    if (!toggle || !links) return;
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // --- Reflect stored state onto the current page ----------------------------
  function syncState() {
    var completed = NP.getCompleted();
    var bookmarks = NP.getBookmarks();

    document.querySelectorAll('[data-lesson-id]').forEach(function (el) {
      // The lesson-page <main> carries a data-lesson-id for JS only. It wraps the
      // whole sidebar, so giving it the state classes would (via descendant CSS)
      // light up every sidebar item. Only per-lesson components get styled.
      if (el.classList.contains('lesson-layout')) return;
      var id = el.getAttribute('data-lesson-id');
      el.classList.toggle('is-complete', completed.indexOf(id) !== -1);
      el.classList.toggle('is-bookmarked', bookmarks.indexOf(id) !== -1);
    });

    // Global progress bar (roadmap header)
    document.querySelectorAll('[data-global-progress]').forEach(function (box) {
      var total = document.querySelectorAll('.lesson-card[data-lesson-id]').length;
      var done = 0;
      document.querySelectorAll('.lesson-card[data-lesson-id]').forEach(function (c) {
        if (completed.indexOf(c.getAttribute('data-lesson-id')) !== -1) done++;
      });
      var fill = box.querySelector('[data-progress-fill]');
      var count = box.querySelector('[data-progress-count]');
      if (fill && total) fill.style.width = Math.round((done / total) * 100) + '%';
      if (count) count.textContent = String(done);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initNav();
    syncState();
    NP.onChange(syncState);
  });
})();
