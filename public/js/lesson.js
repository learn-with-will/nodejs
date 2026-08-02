/* Lesson page: mark-complete, bookmark, table-of-contents scroll-spy,
   and progressive enhancement of the "Flash Cards" list into flip cards. */
(function () {
  'use strict';

  var main = document.querySelector('.lesson-layout');
  if (!main) return;
  var lessonId = main.getAttribute('data-lesson-id');

  // --- Mark complete / bookmark ---------------------------------------------
  var completeBtn = document.querySelector('[data-mark-complete]');
  if (completeBtn) {
    completeBtn.addEventListener('click', function () {
      NP.toggleComplete(lessonId);
    });
  }
  var bookmarkBtn = document.querySelector('[data-bookmark]');
  if (bookmarkBtn) {
    bookmarkBtn.addEventListener('click', function () {
      NP.toggleBookmark(lessonId);
    });
  }

  // --- Flash cards -----------------------------------------------------------
  function buildFlashcards() {
    var heading = document.getElementById('flash-cards');
    if (!heading) return;
    var list = heading.nextElementSibling;
    while (list && list.tagName !== 'UL') list = list.nextElementSibling;
    if (!list) return;

    var grid = document.createElement('div');
    grid.className = 'flashcard-grid';

    Array.prototype.forEach.call(list.querySelectorAll(':scope > li'), function (li) {
      var html = li.innerHTML;
      var m = html.search(/<strong>\s*A:?\s*<\/strong>/i);
      var qHtml, aHtml;
      if (m !== -1) {
        qHtml = html.slice(0, m).replace(/<strong>\s*Q:?\s*<\/strong>/i, '').trim();
        aHtml = html.slice(m).replace(/<strong>\s*A:?\s*<\/strong>/i, '').trim();
      } else {
        qHtml = html;
        aHtml = '';
      }
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'flashcard';
      card.innerHTML =
        '<div class="flashcard-inner">' +
        '<div class="flashcard-face flashcard-front"><span class="flashcard-tag">Q</span>' +
        '<div class="flashcard-body">' + qHtml + '</div><span class="flashcard-hint">Tap to reveal →</span></div>' +
        '<div class="flashcard-face flashcard-back"><span class="flashcard-tag">A</span>' +
        '<div class="flashcard-body">' + aHtml + '</div><span class="flashcard-hint">← Tap to flip back</span></div>' +
        '</div>';
      card.addEventListener('click', function () {
        card.classList.toggle('is-flipped');
      });
      grid.appendChild(card);
    });

    list.replaceWith(grid);
  }

  // --- Table-of-contents scroll spy -----------------------------------------
  function initScrollSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.toc-link'));
    if (!links.length) return;
    var byId = {};
    links.forEach(function (l) {
      byId[l.getAttribute('data-toc')] = l;
    });
    var headings = Array.prototype.slice
      .call(document.querySelectorAll('#lessonContent h1[id], #lessonContent h2[id], #lessonContent h3[id]'))
      .filter(function (h) {
        return byId[h.id];
      });
    if (!headings.length || !('IntersectionObserver' in window)) return;

    var current = null;
    function setActive(id) {
      if (current === id) return;
      links.forEach(function (l) {
        l.classList.toggle('active', l.getAttribute('data-toc') === id);
      });
      current = id;
    }

    var visible = {};
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) visible[entry.target.id] = true;
          else delete visible[entry.target.id];
        });
        // Pick the first heading (in document order) currently visible.
        for (var i = 0; i < headings.length; i++) {
          if (visible[headings[i].id]) {
            setActive(headings[i].id);
            return;
          }
        }
      },
      { rootMargin: '-72px 0px -70% 0px', threshold: 0 }
    );
    headings.forEach(function (h) {
      observer.observe(h);
    });
  }

  buildFlashcards();
  initScrollSpy();
})();
