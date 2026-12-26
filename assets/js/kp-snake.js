(function () {
  var DEFAULT_ASCII = [
    '    ___        ___        ___   ',
    '   /   |      / _ \\      /   |  ',
    '  / /| |     | | | |    / /| |  ',
    ' / /_| |_    | | | |   / /_| |_ ',
    '|____   _|   | |_| |  |____   _|',
    '     |_|      \\___/        |_|  '
  ].join('\n');

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function tokenizeAscii(el) {
    var lines = el.textContent.split('\n');
    el.innerHTML = lines.map(function (line) {
      var out = '';
      for (var i = 0; i < line.length; i++) {
        if (line[i] === ' ') {
          out += ' ';
        } else {
          out += '<span class="kp-edible">' + esc(line[i]) + '</span>';
        }
      }
      return out;
    }).join('\n');
  }

  function tokenizeWords(el) {
    var txt = el.textContent || '';
    var parts = txt.split(/(\s+)/);
    el.innerHTML = parts.map(function (part) {
      if (!part || /^\s+$/.test(part)) return part;
      var letters = '';
      for (var i = 0; i < part.length; i++) {
        letters += '<span class="kp-edible">' + esc(part[i]) + '</span>';
      }
      return '<span class="kp-word">' + letters + '</span>';
    }).join('');
  }

  window.mountKpSnakeArena = function (hostEl, opts) {
    if (!hostEl) return null;
    if (typeof hostEl._kpDestroy === 'function') {
      hostEl._kpDestroy();
    }

    opts = opts || {};
    var homeUrl = opts.homeUrl || (window.CYNJ4X_SITE && window.CYNJ4X_SITE.homeUrl) || '/';
    var asciiText = opts.ascii || DEFAULT_ASCII;
    var errorLine = opts.errorLine || 'bash: route: No such file or directory';
    var subtitle = opts.subtitle || 'VFS: Unable to mount requested path in ~/write-ups/.';
    var winLabel = opts.winLabel || 'All tokens are eaten.';

    hostEl.innerHTML =
      '<div class="kp-arena-shell">' +
        '<header class="kp-arena-titlebar">' +
          '<div class="kp-arena-dots" aria-hidden="true">' +
            '<span class="kp-dot kp-dot--red"></span>' +
            '<span class="kp-dot kp-dot--amber"></span>' +
            '<span class="kp-dot kp-dot--green"></span>' +
          '</div>' +
          '<div class="kp-arena-title">' +
            '<i class="fas fa-terminal" aria-hidden="true"></i>' +
            '<span>TERMINAL</span>' +
          '</div>' +
          '<div class="kp-arena-telemetry" aria-live="polite">' +
            '<span class="kp-arena-pct">0%</span>' +
            '<button type="button" class="kp-sound-btn" aria-label="Mute sound" title="Toggle sound"><i class="fas fa-volume-high" aria-hidden="true"></i></button>' +
          '</div>' +
          '<div class="kp-arena-progress-track" aria-hidden="true">' +
            '<div class="kp-arena-progress-fill"></div>' +
          '</div>' +
        '</header>' +
        '<div class="kp-arena">' +
          '<canvas class="kp-arena-canvas" aria-hidden="true"></canvas>' +
          '<div class="kp-arena-status kp-arena-win" hidden>' +
            '<i class="fas fa-trophy kp-status-icon" aria-hidden="true"></i>' +
            '<div class="kp-status-title">AREA CLEARED</div>' +
            '<p class="kp-status-sub">' + esc(winLabel) + '</p>' +
            '<button type="button" class="kp-mini-btn kp-restart-btn"><i class="fas fa-rotate-right" aria-hidden="true"></i><span>Play Again</span></button>' +
          '</div>' +
          '<div class="kp-arena-status kp-arena-gameover" hidden>' +
            '<i class="fas fa-skull-crossbones kp-status-icon" aria-hidden="true"></i>' +
            '<div class="kp-status-title">GAME OVER</div>' +
            '<p class="kp-status-sub kp-gameover-msg">You collided with the arena.</p>' +
            '<button type="button" class="kp-mini-btn kp-restart-btn"><i class="fas fa-rotate-right" aria-hidden="true"></i><span>Try Again</span></button>' +
          '</div>' +
          '<div class="kp-arena-content">' +
            '<pre class="kp-ascii" aria-hidden="true"></pre>' +
            '<div class="kp-title"></div>' +
            '<p class="kp-subtitle"></p>' +
          '</div>' +
        '</div>' +
        '<footer class="kp-arena-footer">' +
          '<div class="kp-arena-actions">' +
            '<span class="kp-arena-play-hint kp-hint-desktop">Use <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> to play Snake</span>' +
            '<span class="kp-arena-play-hint kp-hint-mobile">Use D-pad or Swipe to play Snake</span>' +
            '<span class="kp-arena-or" aria-hidden="true">OR</span>' +
            '<button type="button" class="kp-action-btn kp-home-btn">' +
              '<i class="fas fa-terminal" aria-hidden="true"></i>' +
              '<span>cd ~/write-ups/</span>' +
            '</button>' +
          '</div>' +
          '<div class="kp-snake-dpad" aria-label="Touch directional controls">' +
            '<button type="button" class="kp-snake-pad-btn" data-dir="up" aria-label="Move Up"><i class="fas fa-chevron-up" aria-hidden="true"></i></button>' +
            '<div class="kp-snake-dpad-mid">' +
              '<button type="button" class="kp-snake-pad-btn" data-dir="left" aria-label="Move Left"><i class="fas fa-chevron-left" aria-hidden="true"></i></button>' +
              '<button type="button" class="kp-snake-pad-btn" data-dir="down" aria-label="Move Down"><i class="fas fa-chevron-down" aria-hidden="true"></i></button>' +
              '<button type="button" class="kp-snake-pad-btn" data-dir="right" aria-label="Move Right"><i class="fas fa-chevron-right" aria-hidden="true"></i></button>' +
            '</div>' +
          '</div>' +
        '</footer>' +
      '</div>';

    var arena = hostEl.querySelector('.kp-arena');
    var canvas = hostEl.querySelector('.kp-arena-canvas');
    var asciiEl = hostEl.querySelector('.kp-ascii');
    var titleEl = hostEl.querySelector('.kp-title');
    var subEl = hostEl.querySelector('.kp-subtitle');
    var pctEl = hostEl.querySelector('.kp-arena-pct');
    var fillEl = hostEl.querySelector('.kp-arena-progress-fill');
    var winEl = hostEl.querySelector('.kp-arena-win');
    var gameOverEl = hostEl.querySelector('.kp-arena-gameover');
    var gameOverMsgEl = hostEl.querySelector('.kp-gameover-msg');
    var soundBtn = hostEl.querySelector('.kp-sound-btn');
    var homeBtn = hostEl.querySelector('.kp-home-btn');

    var audioCtx = null;
    var soundMuted = false;
    try {
      soundMuted = window.localStorage && window.localStorage.getItem('cynj4x_snake_muted') === '1';
    } catch (e) {}

    function updateSoundBtn() {
      if (!soundBtn) return;
      soundBtn.setAttribute('aria-label', soundMuted ? 'Unmute sound' : 'Mute sound');
      soundBtn.classList.toggle('is-muted', soundMuted);
      var icon = soundBtn.querySelector('i');
      if (icon) icon.className = soundMuted ? 'fas fa-volume-xmark' : 'fas fa-volume-high';
    }
    updateSoundBtn();

    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        soundMuted = !soundMuted;
        try {
          if (window.localStorage) window.localStorage.setItem('cynj4x_snake_muted', soundMuted ? '1' : '0');
        } catch (e) {}
        updateSoundBtn();
      });
    }

    function ensureAudio() {
      if (soundMuted) return null;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) {
        try { audioCtx = new AC(); } catch (e) { return null; }
      }
      if (audioCtx.state === 'suspended') {
        try { audioCtx.resume(); } catch (e) {}
      }
      return audioCtx;
    }

    function playTone(freqStart, freqEnd, durSec, type, vol, delaySec) {
      var ctxA = ensureAudio();
      if (!ctxA) return;
      try {
        var now = ctxA.currentTime + (delaySec || 0);
        var osc = ctxA.createOscillator();
        var gain = ctxA.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freqStart, now);
        if (freqEnd && freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + durSec);
        }
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol || 0.06, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
        osc.connect(gain);
        gain.connect(ctxA.destination);
        osc.start(now);
        osc.stop(now + durSec + 0.01);
      } catch (e) {}
    }

    var sfx = {
      turn: function () {
        playTone(240, 180, 0.032, 'triangle', 0.035, 0);
      },
      eat: function () {
        playTone(520, 780, 0.075, 'sine', 0.07, 0);
      },
      gameOver: function () {
        playTone(300, 220, 0.11, 'sawtooth', 0.055, 0);
        playTone(210, 130, 0.22, 'sawtooth', 0.055, 0.11);
      },
      win: function () {
        var notes = [523.25, 659.25, 783.99, 1046.5];
        for (var i = 0; i < notes.length; i++) {
          playTone(notes[i], notes[i] * 1.03, 0.14, 'triangle', 0.07, i * 0.085);
        }
      }
    };

    if (homeBtn) {
      homeBtn.addEventListener('click', function () {
        if (typeof opts.onHome === 'function') opts.onHome();
        else window.location.href = homeUrl;
      });
    }

    if (!arena || !canvas || !canvas.getContext || !asciiEl || !titleEl || !subEl) return null;

    asciiEl.textContent = asciiText;
    titleEl.textContent = errorLine;
    subEl.textContent = subtitle;

    tokenizeAscii(asciiEl);
    tokenizeWords(titleEl);
    tokenizeWords(subEl);

    var ctx = canvas.getContext('2d');
    var edibles = Array.prototype.slice.call(arena.querySelectorAll('.kp-edible'));
    var total = edibles.length;
    var remaining = total;

    var CELL = 18;
    var cols = 20;
    var rows = 16;
    var snake = [];
    var dir = { x: 1, y: 0 };
    var nextDir = { x: 1, y: 0 };
    var started = false;
    var won = false;
    var gameOver = false;
    var particles = [];
    var confetti = [];
    var lastTick = 0;
    var tickMs = 92;
    var rafId = 0;
    var destroyed = false;

    function updateTelemetry() {
      var eaten = total - remaining;
      var pct = total > 0 ? Math.round((eaten / total) * 100) : 100;
      if (pctEl) pctEl.textContent = pct + '%';
      if (fillEl) fillEl.style.width = pct + '%';
    }
    updateTelemetry();

    function spawnSnakeAtStart() {
      var sx = Math.min(cols - 1, 4);
      var sy = Math.max(0, rows - 2);
      snake = [
        { x: sx, y: sy },
        { x: Math.max(0, sx - 1), y: sy },
        { x: Math.max(0, sx - 2), y: sy },
        { x: Math.max(0, sx - 3), y: sy }
      ];
    }

    function resizeArena() {
      var rect = arena.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(240, Math.round(rect.width));
      var h = Math.max(260, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.max(12, Math.floor(w / CELL));
      rows = Math.max(12, Math.floor(h / CELL));
      if (!snake.length) spawnSnakeAtStart();
    }

    function themeColors() {
      var cs = window.getComputedStyle(document.documentElement);
      var isLight = document.documentElement.getAttribute('data-mode') === 'light' ||
        document.documentElement.getAttribute('data-bs-theme') === 'light';
      return {
        accent: (cs.getPropertyValue('--t-accent') || '').trim() || (isLight ? '#15803d' : '#4ade80'),
        accentHover: (cs.getPropertyValue('--t-accent-hover') || '').trim() || (isLight ? '#14532d' : '#86efac'),
        danger: '#f87171'
      };
    }

    function spawnBurst(cx, cy, color, count) {
      var n = count || 6;
      for (var i = 0; i < n; i++) {
        var ang = (Math.PI * 2 * i) / n + Math.random() * 0.5;
        var spd = 1.2 + Math.random() * 2.4;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          color: color
        });
      }
    }

    function launchConfetti() {
      var rect = arena.getBoundingClientRect();
      var w = rect.width || 400;
      var h = rect.height || 300;
      var palette = ['#4ade80', '#22d3ee', '#fbbf24', '#f472b6', '#a78bfa', '#ffffff'];

      function emit(count, originY) {
        for (var i = 0; i < count; i++) {
          confetti.push({
            x: Math.random() * w,
            y: originY + (Math.random() - 0.5) * 40,
            vx: (Math.random() - 0.5) * 4.2,
            vy: -2.2 - Math.random() * 4.5,
            gravity: 0.14 + Math.random() * 0.06,
            w: 5 + Math.random() * 5,
            h: 4 + Math.random() * 4,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.25,
            color: palette[i % palette.length],
            life: 1
          });
        }
      }

      emit(70, h * 0.45);
      setTimeout(function () {
        if (!destroyed && won) emit(50, h * 0.25);
      }, 220);
    }

    function resetGame() {
      won = false;
      gameOver = false;
      started = false;
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      particles = [];
      confetti = [];
      for (var i = 0; i < edibles.length; i++) {
        edibles[i].classList.remove('is-eaten');
      }
      remaining = total;
      updateTelemetry();
      if (winEl) winEl.hidden = true;
      if (gameOverEl) gameOverEl.hidden = true;
      spawnSnakeAtStart();
    }

    hostEl.querySelectorAll('.kp-restart-btn').forEach(function (btn) {
      btn.addEventListener('click', resetGame);
    });

    function checkCollisions() {
      if (!snake.length || won || gameOver) return;
      var arenaRect = arena.getBoundingClientRect();
      var head = snake[0];
      var pad = 3;
      var headLeft = head.x * CELL - pad;
      var headRight = head.x * CELL + CELL + pad;
      var headTop = head.y * CELL - pad;
      var headBottom = head.y * CELL + CELL + pad;
      var ateAny = false;
      var colors = themeColors();

      for (var i = 0; i < edibles.length; i++) {
        var el = edibles[i];
        if (el.classList.contains('is-eaten')) continue;
        var r = el.getBoundingClientRect();
        var left = r.left - arenaRect.left;
        var right = r.right - arenaRect.left;
        var top = r.top - arenaRect.top;
        var bottom = r.bottom - arenaRect.top;
        if (headRight >= left && headLeft <= right && headBottom >= top && headTop <= bottom) {
          el.classList.add('is-eaten');
          remaining--;
          ateAny = true;
          spawnBurst((left + right) / 2, (top + bottom) / 2, colors.accent, 6);
        }
      }

      if (ateAny) {
        updateTelemetry();
        var tail = snake[snake.length - 1];
        snake.push({ x: tail.x, y: tail.y });
        if (remaining <= 0) {
          won = true;
          sfx.win();
          if (winEl) winEl.hidden = false;
          launchConfetti();
        } else {
          sfx.eat();
        }
      }
    }

    function triggerGameOver(gx, gy, msg) {
      gameOver = true;
      sfx.gameOver();
      var c = themeColors();
      spawnBurst(gx * CELL + CELL * 0.5, gy * CELL + CELL * 0.5, c.danger, 14);
      if (gameOverMsgEl) gameOverMsgEl.textContent = msg;
      if (gameOverEl) gameOverEl.hidden = false;
    }

    function stepSnake() {
      if (!started || won || gameOver) return;
      dir = nextDir;
      var nx = snake[0].x + dir.x;
      var ny = snake[0].y + dir.y;

      /* Edge/wall collision triggers Game Over */
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) {
        triggerGameOver(
          Math.max(0, Math.min(cols - 1, nx)),
          Math.max(0, Math.min(rows - 1, ny)),
          'You hit the arena boundary.'
        );
        return;
      }

      /* Self-collision triggers Game Over */
      for (var i = 0; i < snake.length - 1; i++) {
        if (snake[i].x === nx && snake[i].y === ny) {
          triggerGameOver(nx, ny, 'You collided with your own tail.');
          return;
        }
      }

      snake.unshift({ x: nx, y: ny });
      snake.pop();
      checkCollisions();
    }

    function renderFrame(now) {
      if (destroyed) return;
      if (started && !won && !gameOver && now - lastTick >= tickMs) {
        lastTick = now;
        stepSnake();
      }

      var rect = arena.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      var c = themeColors();

      /* Eat / collision particles */
      for (var p = particles.length - 1; p >= 0; p--) {
        var pt = particles[p];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 0.05;
        if (pt.life <= 0) {
          particles.splice(p, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = pt.life;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* Celebratory confetti */
      for (var k = confetti.length - 1; k >= 0; k--) {
        var cf = confetti[k];
        cf.x += cf.vx;
        cf.y += cf.vy;
        cf.vy += cf.gravity;
        cf.vx *= 0.99;
        cf.rot += cf.vrot;
        if (cf.y > rect.height + 20) cf.life -= 0.08;
        if (cf.life <= 0) {
          confetti.splice(k, 1);
          continue;
        }
        ctx.save();
        ctx.translate(cf.x, cf.y);
        ctx.rotate(cf.rot);
        ctx.globalAlpha = Math.max(0, cf.life);
        ctx.fillStyle = cf.color;
        ctx.fillRect(-cf.w * 0.5, -cf.h * 0.5, cf.w, cf.h);
        ctx.restore();
      }

      /* Draw snake */
      var idlePulse = !started ? (0.65 + 0.35 * Math.sin(now * 0.006)) : 1;
      for (var s = snake.length - 1; s >= 0; s--) {
        var seg = snake[s];
        var pad = s === 0 ? 1.5 : 2.5;
        var rx = seg.x * CELL + pad;
        var ry = seg.y * CELL + pad;
        var rw = CELL - pad * 2;
        ctx.save();
        ctx.fillStyle = gameOver ? c.danger : (s === 0 ? c.accentHover : c.accent);
        ctx.globalAlpha = (s === 0 ? 0.96 : Math.max(0.42, 0.88 - s * 0.014)) * idlePulse;
        if (s === 0) {
          ctx.shadowColor = gameOver ? c.danger : c.accent;
          ctx.shadowBlur = started ? 10 : 14;
        }
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(rx, ry, rw, rw, 4);
        else ctx.rect(rx, ry, rw, rw);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    }

    function setDirection(name) {
      if (won || gameOver) return;
      var map = {
        up: { x: 0, y: -1 },
        down: { x: 0, y: 1 },
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 }
      };
      var cand = map[name];
      if (!cand) return;
      if (started && cand.x === -dir.x && cand.y === -dir.y) return;
      if (!started || cand.x !== nextDir.x || cand.y !== nextDir.y) {
        sfx.turn();
      }
      nextDir = cand;
      if (!started) {
        started = true;
        lastTick = performance.now();
      }
    }

    hostEl.querySelectorAll('.kp-snake-pad-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setDirection(btn.getAttribute('data-dir'));
      });
    });

    function onKeyDown(e) {
      var active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;
      var k = e.key;
      if ((won || gameOver) && (k === 'Enter' || k === ' ')) {
        e.preventDefault();
        resetGame();
        return;
      }
      if (k === 'ArrowUp' || k === 'w' || k === 'W') { e.preventDefault(); setDirection('up'); }
      else if (k === 'ArrowDown' || k === 's' || k === 'S') { e.preventDefault(); setDirection('down'); }
      else if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); setDirection('left'); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); setDirection('right'); }
    }

    var touchStart = null;
    arena.addEventListener('touchstart', function (e) {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      var pt = e.touches && e.touches[0];
      if (pt) touchStart = { x: pt.clientX, y: pt.clientY };
    }, { passive: true });
    arena.addEventListener('touchend', function (e) {
      if (!touchStart) return;
      var pt = e.changedTouches && e.changedTouches[0];
      if (!pt) return;
      var dx = pt.clientX - touchStart.x;
      var dy = pt.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
      if (Math.abs(dx) > Math.abs(dy)) setDirection(dx > 0 ? 'right' : 'left');
      else setDirection(dy > 0 ? 'down' : 'up');
    }, { passive: true });

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', resizeArena, { passive: true });

    resizeArena();
    rafId = window.requestAnimationFrame(renderFrame);

    hostEl._kpDestroy = function () {
      destroyed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', resizeArena);
    };

    return { reset: resetGame, destroy: hostEl._kpDestroy };
  };
})();
