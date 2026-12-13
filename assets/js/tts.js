(function () {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    return;
  }

  var PREF_KEY = 'cynj4x_tts_prefs_v1';
  var SPEEDS = [0.85, 1.0, 1.25, 1.5, 1.75];

  function loadPrefs() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(PREF_KEY) : null;
      var parsed = raw ? JSON.parse(raw) : {};
      return {
        gender: parsed.gender === 'female' ? 'female' : 'male',
        speed: SPEEDS.indexOf(parsed.speed) !== -1 ? parsed.speed : 1.0
      };
    } catch (e) {
      return { gender: 'male', speed: 1.0 };
    }
  }

  function savePrefs(prefs) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
      }
    } catch (e) {}
  }

  function cleanText(str) {
    return String(str || '')
      .replace(/https?:\/\/([^\s/]+)[^\s]*/gi, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function splitIntoChunks(text, maxLen) {
    var cleaned = cleanText(text);
    if (!cleaned) return [];
    maxLen = maxLen || 210;
    if (cleaned.length <= maxLen) return [cleaned];

    var sentences = cleaned.match(/[^.!?;]+[.!?;]*\s*/g) || [cleaned];
    var chunks = [];
    var current = '';

    sentences.forEach(function (sent) {
      var s = sent.trim();
      if (!s) return;
      if ((current + ' ' + s).trim().length <= maxLen) {
        current = (current ? current + ' ' : '') + s;
      } else {
        if (current) chunks.push(current);
        if (s.length <= maxLen) {
          current = s;
        } else {
          var words = s.split(/\s+/);
          var part = '';
          words.forEach(function (w) {
            if ((part + ' ' + w).trim().length <= maxLen) {
              part = (part ? part + ' ' : '') + w;
            } else {
              if (part) chunks.push(part);
              part = w;
            }
          });
          current = part;
        }
      }
    });
    if (current) chunks.push(current);
    return chunks;
  }

  function extractReadableNodeText(node) {
    if (!node) return '';
    var clone = node.cloneNode(true);
    clone.querySelectorAll('.anchor, .code-header, button, .term-spoiler-badge, .term-spoiler-hide, .term-spoiler-inline-hide, script, style').forEach(function (el) {
      el.remove();
    });
    clone.querySelectorAll('.term-spoiler:not(.is-revealed)').forEach(function (sp) {
      sp.textContent = 'Spoiler hidden.';
    });
    return cleanText(clone.textContent);
  }

  function summarizeCodeBlock(el) {
    var cls = el.className || '';
    var m = cls.match(/language-([a-z0-9_+-]+)/i);
    if (m && m[1]) {
      var lang = m[1].toLowerCase();
      if (lang === 'bash' || lang === 'sh' || lang === 'shell' || lang === 'zsh' || lang === 'console') {
        return 'Terminal command block.';
      }
      return 'Code snippet in ' + lang + '.';
    }
    return 'Code block.';
  }

  function summarizeTable(wrapper) {
    var table = wrapper.querySelector('table');
    if (!table) return '';
    var headers = Array.prototype.slice.call(table.querySelectorAll('thead th')).map(function (th) {
      return cleanText(th.textContent);
    });
    var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
    if (!rows.length) return '';
    var parts = ['Table.'];
    rows.forEach(function (tr, idx) {
      var cells = Array.prototype.slice.call(tr.querySelectorAll('td')).map(function (td) {
        return cleanText(td.textContent);
      });
      var rowDesc = cells.map(function (val, cIdx) {
        if (!val) return '';
        return headers[cIdx] ? (headers[cIdx] + ': ' + val) : val;
      }).filter(Boolean).join(', ');
      if (rowDesc) parts.push('Row ' + (idx + 1) + ': ' + rowDesc + '.');
    });
    return parts.join(' ');
  }

  function buildSegments() {
    var article = document.querySelector('article:not(.card-wrapper)');
    if (!article) return [];

    var segments = [];
    function pushSegment(text, el, label) {
      splitIntoChunks(text).forEach(function (chunk) {
        segments.push({ text: chunk, el: el || null, label: label || 'Reading' });
      });
    }

    var h1 = article.querySelector('header h1');
    if (h1) pushSegment(cleanText(h1.textContent), h1, 'Title');

    var desc = article.querySelector('header .post-desc');
    if (desc) pushSegment(cleanText(desc.textContent), desc, 'Overview');

    var studyType = article.getAttribute('data-study-type');
    var payloadEl = document.getElementById('study-payload');
    if (payloadEl && (studyType === 'flashcard' || studyType === 'quiz')) {
      try {
        var payload = JSON.parse(payloadEl.textContent || '{}');
        if (studyType === 'flashcard' && Array.isArray(payload.cards)) {
          payload.cards.forEach(function (card, idx) {
            var num = idx + 1;
            var total = payload.cards.length;
            var front = cleanText(card.front || card.question || '');
            var back = cleanText(card.back || card.answer || '');
            var hint = cleanText(card.hint || '');
            var msg = 'Card ' + num + ' of ' + total + '. ';
            if (front) msg += 'Front: ' + front + '. ';
            if (hint) msg += 'Hint: ' + hint + '. ';
            if (back) msg += 'Back: ' + back + '.';
            pushSegment(msg, document.getElementById('study-player-root'), 'Card ' + num + '/' + total);
          });
        } else if (studyType === 'quiz' && Array.isArray(payload.questions)) {
          payload.questions.forEach(function (q, idx) {
            var qNum = idx + 1;
            var qTotal = payload.questions.length;
            var prompt = cleanText(q.question || q.prompt || '');
            var opts = Array.isArray(q.options) ? q.options : [];
            var letters = ['A', 'B', 'C', 'D', 'E', 'F'];
            var optText = opts.map(function (o, oi) {
              var label = letters[oi] || String(oi + 1);
              return 'Option ' + label + ': ' + cleanText(typeof o === 'string' ? o : (o && o.text) || '');
            }).join('. ');
            var msgQ = 'Question ' + qNum + ' of ' + qTotal + '. ' + prompt + (optText ? '. ' + optText + '.' : '');
            pushSegment(msgQ, document.getElementById('study-quiz-root'), 'Question ' + qNum + '/' + qTotal);
          });
        }
      } catch (e) {}
    }

    var contentEls = article.querySelectorAll('.content');
    contentEls.forEach(function (contentRoot) {
      var children = Array.prototype.slice.call(contentRoot.children);
      children.forEach(function (child) {
        if (child.matches('h1, h2, h3, h4, h5, h6')) {
          pushSegment(extractReadableNodeText(child), child, 'Section');
        } else if (child.matches('div[class^="language-"].highlighter-rouge, figure.highlight, pre')) {
          pushSegment(summarizeCodeBlock(child), child, 'Code');
        } else if (child.matches('.table-wrapper')) {
          pushSegment(summarizeTable(child), child, 'Table');
        } else if (child.matches('.term-spoiler-block')) {
          if (child.classList.contains('is-revealed')) {
            var inner = child.querySelector('.term-spoiler-inner');
            pushSegment('Spoiler: ' + extractReadableNodeText(inner || child), child, 'Spoiler');
          } else {
            pushSegment('Hidden spoiler block.', child, 'Spoiler');
          }
        } else if (child.matches('.term-callout-block')) {
          var lbl = child.querySelector('.term-callout-label');
          var body = child.querySelector('.term-callout-text');
          var prefix = lbl ? cleanText(lbl.textContent) + ': ' : '';
          pushSegment(prefix + extractReadableNodeText(body || child), child, prefix ? cleanText(lbl.textContent) : 'Callout');
        } else if (child.matches('ul, ol')) {
          var items = Array.prototype.slice.call(child.querySelectorAll(':scope > li'));
          items.forEach(function (li) {
            pushSegment(extractReadableNodeText(li), li, 'List item');
          });
        } else if (child.matches('p, blockquote, .term-checklist')) {
          var txt = extractReadableNodeText(child);
          if (txt) pushSegment(txt, child, 'Paragraph');
        }
      });
    });

    return segments;
  }

  function scoreVoice(v, wantGender) {
    var name = (v.name || '').toLowerCase();
    var lang = (v.lang || '').toLowerCase();
    if (lang && !/^en\b/.test(lang)) return -1000;

    var score = 0;
    if (/^en[-_](us|gb)/.test(lang)) score += 20;
    else if (/^en/.test(lang)) score += 10;

    if (/natural|neural|online|enhanced|premium|google|microsoft/.test(name)) score += 30;
    if (/espeak|festival|mbrola|speech-dispatcher/.test(name)) score -= 40;

    var femaleHints = /female|woman|aria|jenny|ava|emma|sonia|libby|samantha|victoria|karen|moira|tessa|serena|kate|zira|hazel|susan|heera|raveena|google us english|google uk english female/;
    var maleHints = /male|man|guy|ryan|andrew|brian|daniel|alex|fred|george|oliver|arthur|david|mark|rishi|google uk english male/;

    var isFemale = femaleHints.test(name);
    var isMale = maleHints.test(name) && !/female/.test(name);

    if (wantGender === 'female') {
      if (isFemale) score += 50;
      else if (isMale) score -= 35;
    } else {
      if (isMale) score += 50;
      else if (isFemale) score -= 35;
    }

    return score;
  }

  function pickVoice(wantGender) {
    var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    if (!voices || !voices.length) return { voice: null, pitch: wantGender === 'female' ? 1.08 : 0.92 };

    var best = null;
    var bestScore = -9999;
    voices.forEach(function (v) {
      var s = scoreVoice(v, wantGender);
      if (s > bestScore) {
        bestScore = s;
        best = v;
      }
    });

    var name = best ? (best.name || '').toLowerCase() : '';
    var matchedNativeGender = wantGender === 'female'
      ? /female|woman|aria|jenny|ava|emma|sonia|libby|samantha|victoria|karen|moira|tessa|serena|kate|zira|hazel|susan|heera|raveena/.test(name)
      : (/male|man|guy|ryan|andrew|brian|daniel|alex|fred|george|oliver|arthur|david|mark|rishi/.test(name) && !/female/.test(name));

    return {
      voice: best,
      pitch: matchedNativeGender ? 1.0 : (wantGender === 'female' ? 1.08 : 0.92)
    };
  }

  function initTtsWidget() {
    var article = document.querySelector('article:not(.card-wrapper)');
    if (!article || document.getElementById('tts-widget')) return;

    var prefs = loadPrefs();
    var segments = [];
    var currentIdx = 0;
    var isPlaying = false;
    var isPaused = false;
    var activeEl = null;
    var activeUtterance = null;
    var speakToken = 0;
    var errorNote = '';

    var widget = document.createElement('aside');
    widget.id = 'tts-widget';
    widget.className = 'is-collapsed';
    widget.setAttribute('aria-label', 'Text to Speech Player');

    widget.innerHTML =
      '<div class="tts-shell">' +
        '<div class="tts-top-row">' +
          '<span class="tts-brand">' +
            '<span class="tts-eq" aria-hidden="true"><span></span><span></span><span></span></span>' +
            '<span>TTS</span>' +
          '</span>' +
          '<div class="tts-controls-main">' +
            '<button type="button" class="tts-btn" data-tts-prev title="Previous" aria-label="Previous"><i class="fas fa-backward-step" aria-hidden="true"></i></button>' +
            '<button type="button" class="tts-btn is-primary" data-tts-play title="Play / Pause" aria-label="Play"><i class="fas fa-play" aria-hidden="true"></i></button>' +
            '<button type="button" class="tts-btn" data-tts-next title="Next" aria-label="Next"><i class="fas fa-forward-step" aria-hidden="true"></i></button>' +
            '<button type="button" class="tts-btn" data-tts-stop title="Stop" aria-label="Stop"><i class="fas fa-stop" aria-hidden="true"></i></button>' +
            '<button type="button" class="tts-btn" data-tts-toggle title="Expand / Collapse" aria-label="Expand controls"><i class="fas fa-chevron-up" aria-hidden="true"></i></button>' +
          '</div>' +
        '</div>' +
        '<div class="tts-bottom-row">' +
          '<div class="tts-voice-group" role="group" aria-label="Voice variation">' +
            '<button type="button" class="tts-voice-btn" data-tts-gender="male">Male</button>' +
            '<button type="button" class="tts-voice-btn" data-tts-gender="female">Female</button>' +
          '</div>' +
          '<button type="button" class="tts-btn tts-speed-btn" data-tts-speed title="Playback speed">' + prefs.speed + 'x</button>' +
        '</div>' +
        '<div class="tts-status-line">' +
          '<span class="tts-now-label" data-tts-label>Ready</span>' +
          '<span data-tts-counter>0 / 0</span>' +
        '</div>' +
        '<div class="tts-progress-track" aria-hidden="true"><div class="tts-progress-fill" data-tts-progress></div></div>' +
      '</div>';

    document.body.appendChild(widget);

    var playBtn = widget.querySelector('[data-tts-play]');
    var prevBtn = widget.querySelector('[data-tts-prev]');
    var nextBtn = widget.querySelector('[data-tts-next]');
    var stopBtn = widget.querySelector('[data-tts-stop]');
    var toggleBtn = widget.querySelector('[data-tts-toggle]');
    var speedBtn = widget.querySelector('[data-tts-speed]');
    var genderBtns = Array.prototype.slice.call(widget.querySelectorAll('[data-tts-gender]'));
    var labelEl = widget.querySelector('[data-tts-label]');
    var counterEl = widget.querySelector('[data-tts-counter]');
    var progressEl = widget.querySelector('[data-tts-progress]');

    function clearHighlight() {
      if (activeEl) {
        activeEl.classList.remove('tts-speaking-el');
        activeEl = null;
      }
    }

    function syncUI() {
      widget.classList.toggle('is-playing', isPlaying);
      widget.classList.toggle('is-paused', isPaused);

      var playIcon = playBtn.querySelector('i');
      if (isPlaying && !isPaused) {
        playIcon.className = 'fas fa-pause';
        playBtn.setAttribute('aria-label', 'Pause');
      } else {
        playIcon.className = 'fas fa-play';
        playBtn.setAttribute('aria-label', isPaused ? 'Resume' : 'Play');
      }

      genderBtns.forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-tts-gender') === prefs.gender);
      });
      speedBtn.textContent = prefs.speed + 'x';

      var total = segments.length;
      var shownIdx = isPlaying || isPaused ? Math.min(total, currentIdx + 1) : 0;
      counterEl.textContent = shownIdx + ' / ' + total;
      progressEl.style.width = total > 0 && (isPlaying || isPaused)
        ? Math.round((shownIdx / total) * 100) + '%'
        : '0%';

      if (isPlaying && !isPaused && segments[currentIdx]) {
        labelEl.textContent = segments[currentIdx].label;
      } else if (isPaused) {
        labelEl.textContent = 'Paused';
      } else if (errorNote) {
        labelEl.textContent = errorNote;
      } else {
        labelEl.textContent = 'Ready';
      }

      var toggleIcon = toggleBtn.querySelector('i');
      var collapsed = widget.classList.contains('is-collapsed');
      toggleIcon.className = collapsed ? 'fas fa-chevron-up' : 'fas fa-chevron-down';
      toggleBtn.setAttribute('aria-label', collapsed ? 'Expand controls' : 'Collapse controls');
    }

    function stopPlayback(note) {
      speakToken++;
      isPlaying = false;
      isPaused = false;
      currentIdx = 0;
      activeUtterance = null;
      errorNote = (typeof note === 'string') ? note : '';
      clearHighlight();
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch (e) {}
      syncUI();
    }

    function speakAt(idx) {
      if (!segments.length) segments = buildSegments();
      if (!segments.length || idx < 0 || idx >= segments.length) {
        stopPlayback('');
        return;
      }

      errorNote = '';
      currentIdx = idx;
      isPlaying = true;
      isPaused = false;
      var myToken = ++speakToken;

      var wasBusy = false;
      try {
        wasBusy = Boolean(window.speechSynthesis.speaking || window.speechSynthesis.pending);
        if (wasBusy) window.speechSynthesis.cancel();
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      } catch (e) {}

      var seg = segments[currentIdx];
      clearHighlight();
      if (seg.el && document.body.contains(seg.el)) {
        activeEl = seg.el;
        activeEl.classList.add('tts-speaking-el');
      }

      var utt = new SpeechSynthesisUtterance(seg.text);
      activeUtterance = utt;
      var picked = pickVoice(prefs.gender);
      if (picked.voice) utt.voice = picked.voice;
      utt.lang = (picked.voice && picked.voice.lang) || 'en-US';
      utt.rate = prefs.speed;
      utt.pitch = picked.pitch;

      utt.onend = function () {
        if (myToken !== speakToken) return;
        activeUtterance = null;
        if (currentIdx + 1 < segments.length) {
          speakAt(currentIdx + 1);
        } else {
          stopPlayback('');
        }
      };

      utt.onerror = function (ev) {
        if (myToken !== speakToken) return;
        var err = ev && ev.error ? String(ev.error) : '';
        if (err === 'interrupted' || err === 'canceled') return;
        var msg = (err === 'not-allowed') ? 'Audio blocked' : 'No OS voice';
        stopPlayback(msg);
      };

      syncUI();
      function doSpeak() {
        if (myToken !== speakToken) return;
        try {
          window.speechSynthesis.speak(utt);
        } catch (e) {
          stopPlayback('TTS unavailable');
        }
      }
      if (wasBusy) setTimeout(doSpeak, 50);
      else doSpeak();
    }

    playBtn.addEventListener('click', function () {
      if (!segments.length) segments = buildSegments();
      if (!segments.length) return;
      if (!isPlaying) {
        widget.classList.remove('is-collapsed');
        speakAt(0);
      } else if (!isPaused) {
        isPaused = true;
        try { window.speechSynthesis.pause(); } catch (e) {}
        syncUI();
      } else {
        isPaused = false;
        try { window.speechSynthesis.resume(); } catch (e) {}
        syncUI();
      }
    });

    stopBtn.addEventListener('click', stopPlayback);

    prevBtn.addEventListener('click', function () {
      if (!segments.length) segments = buildSegments();
      if (!segments.length) return;
      var prev = Math.max(0, currentIdx - 1);
      speakAt(prev);
    });

    nextBtn.addEventListener('click', function () {
      if (!segments.length) segments = buildSegments();
      if (!segments.length) return;
      var next = Math.min(segments.length - 1, currentIdx + 1);
      speakAt(next);
    });

    toggleBtn.addEventListener('click', function () {
      widget.classList.toggle('is-collapsed');
      syncUI();
    });

    genderBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var g = btn.getAttribute('data-tts-gender') === 'female' ? 'female' : 'male';
        if (prefs.gender === g) return;
        prefs.gender = g;
        savePrefs(prefs);
        syncUI();
        if (isPlaying && !isPaused) speakAt(currentIdx);
      });
    });

    speedBtn.addEventListener('click', function () {
      var cur = SPEEDS.indexOf(prefs.speed);
      prefs.speed = SPEEDS[(cur + 1) % SPEEDS.length];
      savePrefs(prefs);
      syncUI();
      if (isPlaying && !isPaused) speakAt(currentIdx);
    });

    if (window.speechSynthesis.addEventListener) {
      window.speechSynthesis.addEventListener('voiceschanged', function () {
        syncUI();
      });
    }

    window.addEventListener('pagehide', stopPlayback);
    window.addEventListener('beforeunload', stopPlayback);

    segments = buildSegments();
    syncUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTtsWidget);
  } else {
    initTtsWidget();
  }
})();
