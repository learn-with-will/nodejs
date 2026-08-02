/* Bookmarks page: render the lessons the learner starred. */
(function () {
  'use strict';

  var indexEl = document.getElementById('lessonIndex');
  var results = document.getElementById('bookmarkResults');
  var empty = document.getElementById('bookmarkEmpty');
  if (!indexEl || !results) return;

  var lessons = JSON.parse(indexEl.textContent);

  function run() {
    var ids = NP.getBookmarks();
    var found = lessons.filter(function (l) {
      return ids.indexOf(l.id) !== -1;
    });
    results.innerHTML = '';
    found.forEach(function (l) {
      results.appendChild(NP.buildCard(l));
    });
    empty.hidden = found.length !== 0;
  }

  run();
  NP.onChange(run);
})();
