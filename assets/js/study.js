(function () {
  var LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  var CALLOUT_META = {
    tip: { cls: 'tip', label: 'Tip', icon: 'fas fa-lightbulb' },
    hint: { cls: 'hint', label: 'Hint', icon: 'fas fa-wand-magic-sparkles' },
    warning: { cls: 'warning', label: 'Warning', icon: 'fas fa-triangle-exclamation' },
    note: { cls: 'note', label: 'Info', icon: 'fas fa-circle-info' },
    info: { cls: 'note', label: 'Info', icon: 'fas fa-circle-info' }
  };

  function buildCalloutsHtml(item, extraCls) {
    if (!item) return '';
    var list = [];
    if (Array.isArray(item.callouts)) {
      item.callouts.forEach(function (c) {
        if (!c) return;
        var text = c.text != null ? String(c.text).trim() : '';
        if (!text) return;
        list.push({
          type: c.type != null ? String(c.type).trim().toLowerCase() : 'info',
          text: text
        });
      });
    }
    var legacyText = item.callout_text != null ? String(item.callout_text).trim() : '';
    if (legacyText) {
      list.push({
        type: item.callout_type != null ? String(item.callout_type).trim().toLowerCase() : 'info',
        text: legacyText
      });
    }
    if (!list.length) return '';

    var clsSuffix = extraCls ? (' ' + extraCls) : '';
    return (
      '<div class="study-callouts-stack' + clsSuffix + '">' +
        list.map(function (entry) {
          var meta = CALLOUT_META[entry.type] || CALLOUT_META.info;
          return (
            '<div class="term-callout-block term-callout-' + meta.cls + ' study-card-callout">' +
              '<div class="term-callout-header">' +
                '<span class="term-callout-icon" role="img" aria-label="' + meta.label + '"><i class="' + meta.icon + '" aria-hidden="true"></i></span>' +
                '<span class="term-callout-label">' + meta.label + '</span>' +
              '</div>' +
              '<div class="term-callout-body"><p>' + escHtml(entry.text) + '</p></div>' +
            '</div>'
          );
        }).join('') +
      '</div>'
    );
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function markStudyCompleted() {
    if (window.CyNj4xReadTracker) {
      window.CyNj4xReadTracker.markRead(window.location.pathname);
    }
  }

  function isStudyCompleted() {
    return Boolean(window.CyNj4xReadTracker && window.CyNj4xReadTracker.isRead(window.location.pathname));
  }

  function initFlashcardDeck(payload) {
    var root = document.getElementById('study-player-root');
    if (!root) return;

    var cards = Array.isArray(payload.cards) ? payload.cards : [];
    if (!cards.length) {
      root.innerHTML = '<div class="study-empty">This deck has no cards yet. Add cards in Pages CMS under <strong>Flashcards</strong>.</div>';
      return;
    }

    var state = {
      idx: 0,
      flipped: false,
      visited: { 0: true },
      flippedMap: {}
    };

    function checkDeckCompleted() {
      var visitedAll = Object.keys(state.visited).length >= cards.length;
      if (visitedAll && (cards.length > 1 || state.flippedMap[0])) {
        markStudyCompleted();
      }
    }

    function render() {
      state.visited[state.idx] = true;
      checkDeckCompleted();

      var card = cards[state.idx];
      var pct = Math.round(((state.idx + 1) / cards.length) * 100);
      var completed = isStudyCompleted();

      root.innerHTML = '';

      /* Progress bar */
      var progWrap = document.createElement('div');
      progWrap.className = 'study-progress-wrap';
      progWrap.innerHTML =
        '<div class="study-progress-meta">' +
          '<span>Card <strong>' + (state.idx + 1) + '</strong> of <strong>' + cards.length + '</strong></span>' +
          '<span>' + pct + '%</span>' +
        '</div>' +
        '<div class="study-progress-track"><div class="study-progress-fill" style="width:' + pct + '%"></div></div>';
      root.appendChild(progWrap);

      /* 3D two-sided flip card */
      var stage = document.createElement('div');
      stage.className = 'study-flashcard-stage';

      var cardBtn = document.createElement('button');
      cardBtn.type = 'button';
      cardBtn.className = 'study-flashcard' + (state.flipped ? ' is-flipped' : '');
      cardBtn.setAttribute('aria-label', state.flipped ? 'Answer side shown, activate to flip to question' : 'Question side shown, activate to flip to answer');
      cardBtn.innerHTML =
        '<div class="study-flashcard-inner">' +
          '<div class="study-flashcard-face study-face-front">' +
            '<div class="study-face-tag">Question</div>' +
            '<div class="study-face-content">' + escHtml(card.front || '') + '</div>' +
            '<div class="study-face-foot">Click card or press Flip</div>' +
          '</div>' +
          '<div class="study-flashcard-face study-face-back">' +
            '<div class="study-face-tag">Answer</div>' +
            '<div class="study-face-content">' + escHtml(card.back || '') + '</div>' +
            buildCalloutsHtml(card) +
            '<div class="study-face-foot">Click card or press Flip</div>' +
          '</div>' +
        '</div>';

      function handleFlip() {
        state.flipped = !state.flipped;
        state.flippedMap[state.idx] = true;
        cardBtn.classList.toggle('is-flipped', state.flipped);
        var wasCompleted = isStudyCompleted();
        checkDeckCompleted();
        if (!wasCompleted && isStudyCompleted()) render();
      }

      cardBtn.addEventListener('click', handleFlip);

      stage.appendChild(cardBtn);
      root.appendChild(stage);

      /* Controls: Previous, Flip, Next ONLY */
      var controls = document.createElement('div');
      controls.className = 'study-controls';

      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'study-btn';
      prevBtn.disabled = state.idx <= 0;
      prevBtn.innerHTML = '<i class="fas fa-arrow-left"></i> Previous';
      prevBtn.addEventListener('click', function () {
        if (state.idx > 0) {
          state.idx -= 1;
          state.flipped = false;
          render();
        }
      });

      var flipBtn = document.createElement('button');
      flipBtn.type = 'button';
      flipBtn.className = 'study-btn study-btn-primary';
      flipBtn.innerHTML = '<i class="fas fa-rotate"></i> Flip';
      flipBtn.addEventListener('click', handleFlip);

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'study-btn';
      nextBtn.disabled = state.idx >= cards.length - 1;
      nextBtn.innerHTML = 'Next <i class="fas fa-arrow-right"></i>';
      nextBtn.addEventListener('click', function () {
        if (state.idx < cards.length - 1) {
          state.idx += 1;
          state.flipped = false;
          render();
        }
      });

      controls.appendChild(prevBtn);
      controls.appendChild(flipBtn);
      controls.appendChild(nextBtn);
      root.appendChild(controls);
    }

    render();
  }

  function normalizeQuestion(rawQ) {
    var q = rawQ || {};
    var pairs = Array.isArray(q.pairs) ? q.pairs.map(function (p) {
      return {
        prompt: p && p.prompt != null ? String(p.prompt) : '',
        answer: p && p.answer != null ? String(p.answer) : '',
        explanation: p && p.explanation ? String(p.explanation) : ''
      };
    }).filter(function (p) {
      return p.prompt !== '' || p.answer !== '';
    }) : [];

    var opts = Array.isArray(q.options) ? q.options.map(function (o, idx) {
      if (typeof o === 'string') {
        var legacyAnswer = typeof q.answer === 'number' ? q.answer : parseInt(q.answer, 10);
        return {
          text: o,
          is_correct: idx === legacyAnswer,
          explanation: (idx === legacyAnswer && q.explanation) ? q.explanation : ''
        };
      }
      return {
        text: o && o.text != null ? String(o.text) : '',
        is_correct: Boolean(o && o.is_correct),
        explanation: o && o.explanation ? String(o.explanation) : ''
      };
    }) : [];

    var explicitType = q.question_type ? String(q.question_type).trim().toLowerCase() : '';
    var isDragDrop = explicitType === 'drag_drop' || (pairs.length > 0 && opts.length === 0);
    var correctCount = opts.filter(function (o) { return o.is_correct; }).length;
    var isMultiple = !isDragDrop && (explicitType === 'multiple' || Boolean(q.multiple) || correctCount > 1);
    var kind = isDragDrop ? 'drag_drop' : (isMultiple ? 'multiple' : 'single');

    return {
      question: q.question ? String(q.question) : '',
      kind: kind,
      multiple: isMultiple,
      options: opts,
      pairs: pairs,
      callouts: Array.isArray(q.callouts) ? q.callouts : [],
      callout_type: q.callout_type,
      callout_text: q.callout_text
    };
  }

  function shuffleChips(pairs) {
    var items = pairs.map(function (p, idx) {
      return { id: idx, answer: p.answer };
    });
    for (var i = items.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = items[i];
      items[i] = items[j];
      items[j] = tmp;
    }
    if (items.length > 1 && items.every(function (it, idx) { return it.id === idx; })) {
      var first = items.shift();
      items.push(first);
    }
    return items;
  }

  function initQuizPlayer(payload) {
    var root = document.getElementById('study-quiz-root');
    if (!root) return;

    var questions = Array.isArray(payload.questions) ? payload.questions.map(normalizeQuestion) : [];
    if (!questions.length) {
      root.innerHTML = '<div class="study-empty">This quiz has no questions yet. Add questions in Pages CMS under <strong>Quizzes</strong>.</div>';
      return;
    }

    var state = {
      idx: 0,
      picks: {},       /* { qIdx: Set<optIdx> } */
      revealed: {},    /* { qIdx: boolean } */
      ddShuffles: {},  /* { qIdx: Array<{ id, answer }> } */
      ddMatched: {},   /* { qIdx: { rowIdx: chipId } } */
      ddWrong: {},     /* { qIdx: { rowIdx: boolean } } */
      ddSelected: null /* active chipId for tap-to-place */
    };

    function getPickSet(qIdx) {
      if (!state.picks[qIdx]) state.picks[qIdx] = {};
      return state.picks[qIdx];
    }

    function getDdShuffle(qIdx, pairs) {
      if (!state.ddShuffles[qIdx]) {
        state.ddShuffles[qIdx] = shuffleChips(pairs);
      }
      return state.ddShuffles[qIdx];
    }

    function getDdMatched(qIdx) {
      if (!state.ddMatched[qIdx]) state.ddMatched[qIdx] = {};
      return state.ddMatched[qIdx];
    }

    function getDdWrong(qIdx) {
      if (!state.ddWrong[qIdx]) state.ddWrong[qIdx] = {};
      return state.ddWrong[qIdx];
    }

    function render() {
      var q = questions[state.idx];
      var pct = Math.round(((state.idx + 1) / questions.length) * 100);
      var pickMap = getPickSet(state.idx);
      var isRevealed = Boolean(state.revealed[state.idx]);

      function isAllCorrectPicked() {
        var hasCorrectOpt = q.options.some(function (o) { return Boolean(o.is_correct); });
        if (!hasCorrectOpt) {
          return Object.keys(pickMap).some(function (k) { return Boolean(pickMap[k]); });
        }
        return q.options.every(function (o, idx) {
          return !o.is_correct || Boolean(pickMap[idx]);
        });
      }

      if (q.kind === 'drag_drop') {
        var ddMapCheck = getDdMatched(state.idx);
        if (q.pairs.length > 0 && q.pairs.every(function (_, rIdx) { return ddMapCheck[rIdx] != null; })) {
          state.revealed[state.idx] = true;
          isRevealed = true;
        }
      } else if (q.multiple && !isRevealed && isAllCorrectPicked()) {
        state.revealed[state.idx] = true;
        isRevealed = true;
      }

      if (questions.every(function (_, qIdx) { return Boolean(state.revealed[qIdx]); })) {
        markStudyCompleted();
      }

      root.innerHTML = '';

      var modeLabel = q.kind === 'drag_drop'
        ? 'Drag & drop match'
        : (q.multiple ? 'Select all that apply' : 'Single choice');

      /* Progress bar */
      var progWrap = document.createElement('div');
      progWrap.className = 'study-progress-wrap';
      progWrap.innerHTML =
        '<div class="study-progress-meta">' +
          '<span>Question <strong>' + (state.idx + 1) + '</strong> of <strong>' + questions.length + '</strong></span>' +
          '<span class="study-progress-mode">' + modeLabel + '</span>' +
        '</div>' +
        '<div class="study-progress-track"><div class="study-progress-fill" style="width:' + pct + '%"></div></div>';
      root.appendChild(progWrap);

      /* Question + Options or Drag & Drop */
      var box = document.createElement('div');
      box.className = 'study-quiz-box';

      var qEl = document.createElement('div');
      qEl.className = 'study-quiz-q';
      qEl.textContent = q.question;
      box.appendChild(qEl);

      if (q.kind === 'drag_drop') {
        var pairs = q.pairs;
        var chips = getDdShuffle(state.idx, pairs);
        var matchedMap = getDdMatched(state.idx);
        var wrongMap = getDdWrong(state.idx);
        var usedChipIds = {};
        Object.keys(matchedMap).forEach(function (rKey) {
          usedChipIds[matchedMap[rKey]] = true;
        });

        function tryPlaceChip(chipId, rowIdx) {
          if (matchedMap[rowIdx] != null) return;
          var chipObj = null;
          for (var c = 0; c < chips.length; c++) {
            if (chips[c].id === chipId) {
              chipObj = chips[c];
              break;
            }
          }
          if (!chipObj || usedChipIds[chipObj.id]) return;
          if (chipObj.answer === pairs[rowIdx].answer) {
            matchedMap[rowIdx] = chipObj.id;
            delete wrongMap[rowIdx];
            state.ddSelected = null;
            render();
          } else {
            wrongMap[rowIdx] = true;
            state.ddSelected = null;
            render();
          }
        }

        var board = document.createElement('div');
        board.className = 'study-dd-board';

        var rowsCol = document.createElement('div');
        rowsCol.className = 'study-dd-rows';

        pairs.forEach(function (pair, rIdx) {
          var rowEl = document.createElement('div');
          var matchedChipId = matchedMap[rIdx];
          var isMatched = matchedChipId != null;
          var isWrong = !isMatched && Boolean(wrongMap[rIdx]);
          rowEl.className = 'study-dd-row' + (isMatched ? ' is-match-correct' : (isWrong ? ' is-match-wrong' : ''));

          var promptEl = document.createElement('div');
          promptEl.className = 'study-dd-prompt';
          promptEl.textContent = pair.prompt;

          var slotEl = document.createElement('div');
          slotEl.className = 'study-dd-slot' + (isMatched ? ' is-match-correct' : (isWrong ? ' is-match-wrong' : ''));
          slotEl.setAttribute('data-row-idx', String(rIdx));

          if (isMatched) {
            var expHtml = pair.explanation
              ? '<div class="study-opt-explanation">' + escHtml(pair.explanation) + '</div>'
              : '';
            slotEl.innerHTML =
              '<span class="study-dd-slot-answer">' + escHtml(pair.answer) + '</span>' +
              expHtml;
          } else {
            slotEl.innerHTML = '<span class="study-dd-slot-placeholder">Drop answer here</span>';

            slotEl.addEventListener('dragover', function (e) {
              e.preventDefault();
              if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
              slotEl.classList.add('is-drag-over');
            });

            slotEl.addEventListener('dragleave', function () {
              slotEl.classList.remove('is-drag-over');
            });

            slotEl.addEventListener('drop', function (e) {
              e.preventDefault();
              slotEl.classList.remove('is-drag-over');
              var rawId = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
              var chipId = parseInt(rawId, 10);
              if (!isNaN(chipId)) {
                tryPlaceChip(chipId, rIdx);
              }
            });

            slotEl.addEventListener('click', function () {
              if (state.ddSelected != null) {
                tryPlaceChip(state.ddSelected, rIdx);
              }
            });
          }

          rowEl.appendChild(promptEl);
          rowEl.appendChild(slotEl);
          rowsCol.appendChild(rowEl);
        });

        var poolCol = document.createElement('div');
        poolCol.className = 'study-dd-pool';

        chips.forEach(function (chip) {
          if (usedChipIds[chip.id]) return;
          var chipEl = document.createElement('button');
          chipEl.type = 'button';
          chipEl.className = 'study-dd-chip' + (state.ddSelected === chip.id ? ' is-selected' : '');
          chipEl.draggable = true;
          chipEl.textContent = chip.answer;

          chipEl.addEventListener('dragstart', function (e) {
            state.ddSelected = chip.id;
            if (e.dataTransfer) {
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', String(chip.id));
            }
            chipEl.classList.add('is-dragging');
          });

          chipEl.addEventListener('dragend', function () {
            chipEl.classList.remove('is-dragging');
          });

          chipEl.addEventListener('click', function () {
            state.ddSelected = (state.ddSelected === chip.id) ? null : chip.id;
            render();
          });

          poolCol.appendChild(chipEl);
        });

        board.appendChild(rowsCol);
        board.appendChild(poolCol);
        box.appendChild(board);
      } else {
        var optsEl = document.createElement('div');
        optsEl.className = 'study-quiz-options';

        q.options.forEach(function (opt, i) {
          var btn = document.createElement('button');
          btn.type = 'button';
          var isPicked = Boolean(pickMap[i]);
          var isOptRevealed = isRevealed || (q.multiple && isPicked);
          var classes = ['study-quiz-option'];
          if (q.multiple) classes.push('is-multi');
          if (isPicked) classes.push('is-picked');
          if (isOptRevealed) {
            classes.push(opt.is_correct ? 'is-correct' : 'is-wrong');
          }
          btn.className = classes.join(' ');
          btn.disabled = isOptRevealed;

          var markerHtml = q.multiple
            ? (isPicked ? '<i class="fas fa-check"></i>' : '')
            : escHtml(LETTERS[i] || String(i + 1));

          var pickedBadge = (isOptRevealed && isPicked)
            ? '<span class="study-opt-picked-tag">Selected</span>'
            : '';

          var explanationHtml = (isOptRevealed && opt.explanation)
            ? '<div class="study-opt-explanation">' + escHtml(opt.explanation) + '</div>'
            : '';

          btn.innerHTML =
            '<span class="study-opt-marker">' + markerHtml + '</span>' +
            '<div class="study-opt-body">' +
              '<div class="study-opt-text"><span>' + escHtml(opt.text) + '</span>' + pickedBadge + '</div>' +
              explanationHtml +
            '</div>';

          btn.addEventListener('click', function () {
            if (state.revealed[state.idx]) return;
            if (q.multiple) {
              if (pickMap[i]) return;
              pickMap[i] = true;
              if (isAllCorrectPicked()) {
                state.revealed[state.idx] = true;
              }
              render();
            } else {
              state.picks[state.idx] = {};
              state.picks[state.idx][i] = true;
              state.revealed[state.idx] = true;
              render();
            }
          });

          optsEl.appendChild(btn);
        });

        box.appendChild(optsEl);
      }

      var quizCalloutsHtml = buildCalloutsHtml(q, 'study-quiz-callouts');
      if (quizCalloutsHtml) {
        var calloutsWrap = document.createElement('div');
        calloutsWrap.innerHTML = quizCalloutsHtml;
        if (calloutsWrap.firstChild) box.appendChild(calloutsWrap.firstChild);
      }

      root.appendChild(box);

      /* Controls: Previous and Next (Next activates only after the complete answer is shown) */
      var controls = document.createElement('div');
      controls.className = 'study-controls';

      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'study-btn';
      prevBtn.disabled = state.idx <= 0;
      prevBtn.innerHTML = '<i class="fas fa-arrow-left"></i> Previous';
      prevBtn.addEventListener('click', function () {
        if (state.idx > 0) {
          state.idx -= 1;
          state.ddSelected = null;
          render();
        }
      });
      controls.appendChild(prevBtn);

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'study-btn';
      nextBtn.disabled = (state.idx >= questions.length - 1) || !isRevealed;
      nextBtn.innerHTML = 'Next <i class="fas fa-arrow-right"></i>';
      nextBtn.addEventListener('click', function () {
        if (state.idx < questions.length - 1) {
          state.idx += 1;
          state.ddSelected = null;
          render();
        }
      });
      controls.appendChild(nextBtn);

      root.appendChild(controls);
    }

    render();
  }

  function initStudy() {
    var payloadEl = document.getElementById('study-payload');
    if (!payloadEl) return;

    try {
      var payload = JSON.parse(payloadEl.textContent);
      if (payload.kind === 'flashcard') initFlashcardDeck(payload);
      else if (payload.kind === 'quiz') initQuizPlayer(payload);
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStudy);
  } else {
    initStudy();
  }
})();
