/* Quiz engine. Reads the quiz JSON embedded in the page, renders the five
   question types, grades on submit with a review view, and records the attempt
   in the progress store. Framework-free. */
(function () {
  'use strict';

  var page = document.querySelector('.quiz-page');
  var root = document.getElementById('quizRoot');
  var dataEl = document.getElementById('quizData');
  if (!page || !root || !dataEl) return;

  var quiz;
  try {
    quiz = JSON.parse(dataEl.textContent);
  } catch (e) {
    root.innerHTML = '<p class="notice">Could not load this quiz.</p>';
    return;
  }

  var lessonId = page.getAttribute('data-lesson-id');
  var slug = page.getAttribute('data-slug');
  var questions = quiz.questions || [];

  // Per-question working state: answers keyed by question id.
  var answers = {};
  var working = {}; // ordering/match working structures
  var submitted = false;

  // --- helpers ---------------------------------------------------------------
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  // Render inline `code` spans in prompts/options; escape everything else.
  function fmt(s) {
    return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }
  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    var s = a.slice().sort();
    var t = b.slice().sort();
    return s.every(function (v, i) {
      return v === t[i];
    });
  }
  function sameOrder(a, b) {
    return a.length === b.length && a.every(function (v, i) { return v === b[i]; });
  }

  // --- rendering -------------------------------------------------------------
  function render() {
    root.innerHTML = '';

    var progress = document.createElement('div');
    progress.className = 'quiz-progress';
    progress.innerHTML =
      '<div class="progress-bar"><span class="progress-fill" id="quizFill" style="width:0%"></span></div>' +
      '<span class="progress-label" id="quizCount">0 / ' + questions.length + ' answered</span>';
    root.appendChild(progress);

    questions.forEach(function (q, i) {
      root.appendChild(renderQuestion(q, i));
    });

    var actions = document.createElement('div');
    actions.className = 'quiz-actions';
    actions.innerHTML =
      '<a class="btn btn-ghost" href="' + (window.NP_BASE || '') + '/lesson/' + slug + '">← Back to lesson</a>' +
      '<button class="btn btn-primary" id="submitQuiz">Submit answers</button>';
    root.appendChild(actions);
    document.getElementById('submitQuiz').addEventListener('click', grade);

    updateProgress();
  }

  function renderQuestion(q, index) {
    var card = document.createElement('div');
    card.className = 'quiz-card';
    card.setAttribute('data-qid', q.id);
    card.style.marginBottom = '1.1rem';

    var typeLabels = {
      'single-choice': 'Single choice',
      'multiple-choice': 'Multiple choice · pick all that apply',
      'fill-blank': 'Fill in the blank',
      ordering: 'Put in order',
      'match-pair': 'Match the pairs',
    };

    card.innerHTML =
      '<div class="quiz-qtype">Q' + (index + 1) + ' · ' + (typeLabels[q.type] || q.type) + '</div>' +
      '<p class="quiz-prompt">' + fmt(q.prompt) + '</p>';

    var body = document.createElement('div');
    body.className = 'quiz-body';
    card.appendChild(body);

    if (q.type === 'single-choice' || q.type === 'multiple-choice') renderChoice(q, body);
    else if (q.type === 'fill-blank') renderBlank(q, body);
    else if (q.type === 'ordering') renderOrdering(q, body);
    else if (q.type === 'match-pair') renderMatch(q, body);

    var exp = document.createElement('div');
    exp.className = 'explanation';
    exp.setAttribute('data-explanation', q.id);
    exp.hidden = true;
    card.appendChild(exp);

    return card;
  }

  function renderChoice(q, body) {
    var multiple = q.type === 'multiple-choice';
    answers[q.id] = multiple ? [] : null;
    q.options.forEach(function (opt) {
      var el = document.createElement('div');
      el.className = 'option' + (multiple ? ' type-multiple' : '');
      el.setAttribute('data-opt', opt.id);
      el.innerHTML =
        '<span class="option-marker"></span><span class="option-text">' + fmt(opt.text) + '</span>';
      el.addEventListener('click', function () {
        if (submitted) return;
        if (multiple) {
          var arr = answers[q.id];
          var i = arr.indexOf(opt.id);
          if (i === -1) arr.push(opt.id);
          else arr.splice(i, 1);
          el.classList.toggle('selected', arr.indexOf(opt.id) !== -1);
        } else {
          answers[q.id] = opt.id;
          body.querySelectorAll('.option').forEach(function (o) {
            o.classList.toggle('selected', o === el);
          });
        }
        updateProgress();
      });
      body.appendChild(el);
    });
  }

  function renderBlank(q, body) {
    answers[q.id] = '';
    var input = document.createElement('input');
    input.type = 'text';
    input.className = 'blank-input';
    input.placeholder = 'Type your answer…';
    input.autocomplete = 'off';
    input.addEventListener('input', function () {
      answers[q.id] = input.value;
      updateProgress();
    });
    body.appendChild(input);
  }

  function renderOrdering(q, body) {
    // Start from a shuffled order the learner rearranges.
    var order = shuffle(q.items.map(function (it) { return it.id; }));
    working[q.id] = order;
    answers[q.id] = order.slice();
    var textById = {};
    q.items.forEach(function (it) { textById[it.id] = it.text; });

    var list = document.createElement('ul');
    list.className = 'ordering-list';

    function paint() {
      list.innerHTML = '';
      working[q.id].forEach(function (id, idx) {
        var li = document.createElement('li');
        li.className = 'ordering-item';
        li.setAttribute('data-id', id);
        li.innerHTML =
          '<span class="ordering-handle">⋮⋮</span>' +
          '<span class="ordering-text">' + fmt(textById[id]) + '</span>' +
          '<span class="ordering-move">' +
          '<button type="button" data-dir="up" aria-label="Move up">↑</button>' +
          '<button type="button" data-dir="down" aria-label="Move down">↓</button>' +
          '</span>';
        li.querySelector('[data-dir="up"]').addEventListener('click', function () {
          if (submitted || idx === 0) return;
          swap(q.id, idx, idx - 1);
        });
        li.querySelector('[data-dir="down"]').addEventListener('click', function () {
          if (submitted || idx === working[q.id].length - 1) return;
          swap(q.id, idx, idx + 1);
        });
        list.appendChild(li);
      });
    }
    function swap(qid, i, j) {
      var o = working[qid];
      var t = o[i];
      o[i] = o[j];
      o[j] = t;
      answers[qid] = o.slice();
      paint();
      updateProgress();
    }
    paint();
    body.appendChild(list);
  }

  function renderMatch(q, body) {
    answers[q.id] = {};
    var rights = shuffle(q.pairs.map(function (p) { return p.right; }));
    var grid = document.createElement('div');
    grid.className = 'match-grid';
    q.pairs.forEach(function (pair, i) {
      var row = document.createElement('div');
      row.className = 'match-row';
      var options = ['<option value="">— choose —</option>']
        .concat(
          rights.map(function (r) {
            return '<option value="' + esc(r) + '">' + esc(r) + '</option>';
          })
        )
        .join('');
      row.innerHTML =
        '<span class="match-left">' + fmt(pair.left) + '</span>' +
        '<span class="match-arrow">→</span>' +
        '<select data-left="' + i + '">' + options + '</select>';
      var sel = row.querySelector('select');
      sel.addEventListener('change', function () {
        answers[q.id][pair.left] = sel.value;
        updateProgress();
      });
      grid.appendChild(row);
    });
    body.appendChild(grid);
  }

  // --- progress --------------------------------------------------------------
  function isAnswered(q) {
    var a = answers[q.id];
    if (q.type === 'single-choice') return !!a;
    if (q.type === 'multiple-choice') return a && a.length > 0;
    if (q.type === 'fill-blank') return a && a.trim() !== '';
    if (q.type === 'ordering') return true; // always has an order
    if (q.type === 'match-pair') {
      return q.pairs.every(function (p) { return a[p.left]; });
    }
    return false;
  }
  function updateProgress() {
    if (submitted) return;
    var done = questions.filter(isAnswered).length;
    var fill = document.getElementById('quizFill');
    var count = document.getElementById('quizCount');
    if (fill) fill.style.width = Math.round((done / questions.length) * 100) + '%';
    if (count) count.textContent = done + ' / ' + questions.length + ' answered';
  }

  // --- grading ---------------------------------------------------------------
  function gradeQuestion(q) {
    var a = answers[q.id];
    if (q.type === 'single-choice') return a === q.answer;
    if (q.type === 'multiple-choice') return sameSet(a || [], q.answer);
    if (q.type === 'fill-blank') {
      var given = (a || '').trim().toLowerCase();
      return (q.answer || []).some(function (ans) {
        return ans.trim().toLowerCase() === given;
      });
    }
    if (q.type === 'ordering') return sameOrder(a || [], q.answer);
    if (q.type === 'match-pair') {
      return q.pairs.every(function (p) { return (a[p.left] || '') === p.right; });
    }
    return false;
  }

  function grade() {
    submitted = true;
    var correct = 0;

    questions.forEach(function (q) {
      var ok = gradeQuestion(q);
      if (ok) correct++;
      var card = root.querySelector('.quiz-card[data-qid="' + q.id + '"]');
      reviewQuestion(q, card, ok);
    });

    var score = Math.round((correct / questions.length) * 100);
    var passed = score >= (quiz.passingScore || 70);

    NP.addAttempt({
      lessonId: lessonId,
      slug: slug,
      title: quiz.title || '',
      score: score,
      correct: correct,
      total: questions.length,
      passed: passed,
      at: Date.now(),
    });

    showResult(score, correct, passed);
  }

  function reviewQuestion(q, card, ok) {
    if (!card) return;
    var body = card.querySelector('.quiz-body');

    if (q.type === 'single-choice' || q.type === 'multiple-choice') {
      var answerArr = q.type === 'single-choice' ? [q.answer] : q.answer;
      var picked = q.type === 'single-choice' ? (answers[q.id] ? [answers[q.id]] : []) : answers[q.id] || [];
      body.querySelectorAll('.option').forEach(function (o) {
        var id = o.getAttribute('data-opt');
        o.style.pointerEvents = 'none';
        if (answerArr.indexOf(id) !== -1) o.classList.add('correct');
        if (picked.indexOf(id) !== -1 && answerArr.indexOf(id) === -1) o.classList.add('incorrect');
      });
    } else if (q.type === 'fill-blank') {
      var input = body.querySelector('.blank-input');
      if (input) {
        input.disabled = true;
        input.style.borderColor = ok ? 'var(--green-500)' : '#d9534f';
      }
    } else if (q.type === 'ordering') {
      body.querySelectorAll('.ordering-item button').forEach(function (b) { b.disabled = true; });
      body.querySelectorAll('.ordering-item').forEach(function (li, idx) {
        li.style.cursor = 'default';
        var rightId = q.answer[idx];
        li.classList.add(li.getAttribute('data-id') === rightId ? 'correct-pos' : 'wrong-pos');
        li.style.borderColor = li.getAttribute('data-id') === rightId ? 'var(--green-500)' : '#d9534f';
      });
    } else if (q.type === 'match-pair') {
      body.querySelectorAll('select').forEach(function (s) { s.disabled = true; });
    }

    var exp = card.querySelector('[data-explanation="' + q.id + '"]');
    if (exp) {
      var parts = [];
      parts.push('<strong>' + (ok ? '✓ Correct' : '✗ Not quite') + '.</strong> ');
      if (q.explanation) parts.push(fmt(q.explanation));
      // Show the model answer for order/match/blank to aid review.
      if (!ok && q.type === 'ordering') {
        var textById = {};
        q.items.forEach(function (it) { textById[it.id] = it.text; });
        parts.push('<br><em>Correct order:</em> ' + q.answer.map(function (id) { return esc(textById[id]); }).join(' → '));
      }
      if (!ok && q.type === 'match-pair') {
        parts.push('<br><em>Correct pairs:</em> ' + q.pairs.map(function (p) { return esc(p.left) + ' → ' + esc(p.right); }).join('; '));
      }
      if (!ok && q.type === 'fill-blank') {
        parts.push('<br><em>Accepted:</em> ' + q.answer.map(esc).join(', '));
      }
      exp.innerHTML = parts.join('');
      exp.classList.add(ok ? 'pass' : 'fail');
      exp.hidden = false;
    }
  }

  function showResult(score, correct, passed) {
    var actions = root.querySelector('.quiz-actions');
    if (actions) actions.remove();

    var result = document.createElement('div');
    result.className = 'quiz-card quiz-result';
    result.innerHTML =
      '<div class="result-badge ' + (passed ? 'pass' : 'fail') + '">' +
      (passed ? 'Passed 🎉' : 'Keep going') + '</div>' +
      '<div class="result-score ' + (passed ? 'pass' : 'fail') + '">' + score + '%</div>' +
      '<p>You got <strong>' + correct + '</strong> of <strong>' + questions.length +
      '</strong> right. Pass mark is ' + (quiz.passingScore || 70) + '%.</p>' +
      '<div class="result-actions">' +
      '<button class="btn btn-primary" id="retryQuiz">Try again</button>' +
      '<a class="btn btn-secondary" href="' + (window.NP_BASE || '') + '/lesson/' + slug + '">Back to lesson</a>' +
      '<a class="btn btn-ghost" href="' + (window.NP_BASE || '') + '/dashboard">View dashboard</a>' +
      '</div>';
    root.insertBefore(result, root.firstChild);
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });

    document.getElementById('retryQuiz').addEventListener('click', function () {
      answers = {};
      working = {};
      submitted = false;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  render();
})();
