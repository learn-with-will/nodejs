/* Search page: filter the embedded lesson index by text and level. */
(function () {
  'use strict';

  var indexEl = document.getElementById('lessonIndex');
  var input = document.getElementById('searchInput');
  var results = document.getElementById('searchResults');
  var empty = document.getElementById('searchEmpty');
  var countEl = document.querySelector('[data-search-count]');
  var filterBar = document.getElementById('levelFilters');
  if (!indexEl || !results) return;

  var lessons = JSON.parse(indexEl.textContent);
  var level = 'all';

  function matches(lesson, q) {
    if (level !== 'all' && lesson.level !== level) return false;
    if (!q) return true;
    var hay = (
      lesson.title +
      ' ' +
      (lesson.summary || '') +
      ' ' +
      (lesson.tags || []).join(' ') +
      ' ' +
      lesson.level
    ).toLowerCase();
    return q
      .toLowerCase()
      .split(/\s+/)
      .every(function (term) {
        return hay.indexOf(term) !== -1;
      });
  }

  function run() {
    var q = input ? input.value.trim() : '';
    var found = lessons.filter(function (l) {
      return matches(l, q);
    });
    results.innerHTML = '';
    found.forEach(function (l) {
      results.appendChild(NP.buildCard(l));
    });
    empty.hidden = found.length !== 0;
    if (countEl) {
      countEl.textContent =
        found.length + ' lesson' + (found.length === 1 ? '' : 's') + (q ? ' for “' + q + '”' : '');
    }
    // Reflect URL for shareable searches.
    var url = new URL(window.location.href);
    if (q) url.searchParams.set('q', q);
    else url.searchParams.delete('q');
    history.replaceState(null, '', url);
  }

  var t;
  if (input) {
    input.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(run, 120);
    });
  }
  if (filterBar) {
    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) return;
      level = btn.getAttribute('data-level');
      filterBar.querySelectorAll('.chip').forEach(function (c) {
        c.classList.toggle('active', c === btn);
      });
      run();
    });
  }

  run();
})();
