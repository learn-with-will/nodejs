/* Dashboard: derive stats from the progress store + embedded lesson index. */
(function () {
  'use strict';

  var indexEl = document.getElementById('lessonIndex');
  if (!indexEl) return;
  var lessons = JSON.parse(indexEl.textContent);
  var byId = {};
  lessons.forEach(function (l) {
    byId[l.id] = l;
  });

  function relTime(ts) {
    var s = Math.floor((Date.now() - ts) / 1000);
    if (s < 60) return 'just now';
    var m = Math.floor(s / 60);
    if (m < 60) return m + ' min ago';
    var h = Math.floor(m / 60);
    if (h < 24) return h + ' hr ago';
    var d = Math.floor(h / 24);
    if (d < 30) return d + ' day' + (d === 1 ? '' : 's') + ' ago';
    return new Date(ts).toLocaleDateString();
  }

  function setText(sel, value) {
    var el = document.querySelector(sel);
    if (el) el.textContent = value;
  }

  function render() {
    var completed = NP.getCompleted();
    var bookmarks = NP.getBookmarks();
    var attempts = NP.getAttempts();

    // Overall completion
    setText('[data-stat="completed"]', String(completed.length));
    var overallFill = document.querySelector('[data-stat-fill="overall"]');
    if (overallFill && lessons.length) {
      overallFill.style.width = Math.round((completed.length / lessons.length) * 100) + '%';
    }

    // Quizzes passed (unique lessons)
    var passedIds = NP.passedLessonIds();
    var quizTotal = lessons.filter(function (l) {
      return l.hasQuiz;
    }).length;
    setText('[data-stat="quizzes-passed"]', String(passedIds.length));
    var qFill = document.querySelector('[data-stat-fill="quizzes"]');
    if (qFill && quizTotal) qFill.style.width = Math.round((passedIds.length / quizTotal) * 100) + '%';

    // Average score (best attempt per lesson)
    var best = {};
    attempts.forEach(function (a) {
      if (best[a.lessonId] == null || a.score > best[a.lessonId]) best[a.lessonId] = a.score;
    });
    var scores = Object.keys(best).map(function (k) {
      return best[k];
    });
    setText(
      '[data-stat="avg-score"]',
      scores.length ? Math.round(scores.reduce(function (s, v) { return s + v; }, 0) / scores.length) + '%' : '–'
    );

    setText('[data-stat="bookmarks"]', String(bookmarks.length));

    // Per-level progress
    document.querySelectorAll('.level-progress').forEach(function (box) {
      var level = box.getAttribute('data-level');
      var levelLessons = lessons.filter(function (l) {
        return l.level === level;
      });
      var done = levelLessons.filter(function (l) {
        return completed.indexOf(l.id) !== -1;
      }).length;
      var fill = box.querySelector('[data-level-fill]');
      var count = box.querySelector('[data-level-done]');
      if (count) count.textContent = String(done);
      if (fill && levelLessons.length) {
        fill.style.width = Math.round((done / levelLessons.length) * 100) + '%';
      }
    });

    // Quiz history (most recent first)
    var emptyEl = document.querySelector('[data-history-empty]');
    var table = document.querySelector('[data-history-table]');
    var body = document.querySelector('[data-history-body]');
    if (attempts.length && body) {
      body.innerHTML = '';
      attempts
        .slice()
        .reverse()
        .slice(0, 12)
        .forEach(function (a) {
          var lesson = byId[a.lessonId];
          var tr = document.createElement('tr');
          tr.innerHTML =
            '<td>' +
            (lesson ? '<a href="' + (window.NP_BASE || '') + '/lesson/' + lesson.slug + '">' + escapeHtml(lesson.title) + '</a>' : escapeHtml(a.title || a.lessonId)) +
            '</td>' +
            '<td>' + a.score + '%</td>' +
            '<td class="history-result ' + (a.passed ? 'pass' : 'fail') + '">' + (a.passed ? 'Passed' : 'Failed') + '</td>' +
            '<td>' + relTime(a.at) + '</td>';
          body.appendChild(tr);
        });
      if (emptyEl) emptyEl.hidden = true;
      table.hidden = false;
    } else {
      if (emptyEl) emptyEl.hidden = false;
      if (table) table.hidden = true;
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var resetBtn = document.querySelector('[data-reset-progress]');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (confirm('Reset all progress, bookmarks, and quiz history? This cannot be undone.')) {
        NP.resetAll();
      }
    });
  }

  render();
  NP.onChange(render);
})();
