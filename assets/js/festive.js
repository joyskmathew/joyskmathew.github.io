(function () {
  'use strict';

  var THEMES = {
    new_year: {
      label: 'HAPPY NEW YEAR',
      icon: '✨',
      type: 'confetti',
      colors: ['#4ade80', '#22d3ee', '#fbbf24', '#f472b6', '#ffffff'],
      count: 34
    },
    pongal_sankranti: {
      label: 'PONGAL / SANKRANTI',
      icon: '🪁',
      type: 'petals',
      colors: ['#f59e0b', '#ef4444', '#22d3ee', '#4ade80', '#eab308'],
      count: 28
    },
    republic_day: {
      label: 'REPUBLIC DAY',
      icon: '🇮🇳',
      type: 'confetti',
      colors: ['#ff9933', '#ffffff', '#138808'],
      count: 32,
      indiaOnly: true
    },
    holi: {
      label: 'HAPPY HOLI',
      icon: '🎨',
      type: 'orbs',
      colors: ['#ec4899', '#22d3ee', '#facc15', '#4ade80', '#a855f7', '#fb7185'],
      count: 34
    },
    eid: {
      label: 'EID MUBARAK',
      icon: '🌙',
      type: 'stars',
      colors: ['#fbbf24', '#4ade80', '#fde68a', '#ffffff'],
      count: 28
    },
    independence_day: {
      label: 'INDEPENDENCE DAY',
      icon: '🇮🇳',
      type: 'confetti',
      colors: ['#ff9933', '#ffffff', '#138808'],
      count: 32,
      indiaOnly: true
    },
    onam: {
      label: 'HAPPY ONAM',
      icon: '🌼',
      type: 'petals',
      colors: ['#facc15', '#f97316', '#ef4444', '#fde047', '#ffffff'],
      count: 30,
      indiaOnly: true
    },
    ganesh_chaturthi: {
      label: 'GANESH CHATURTHI',
      icon: '🪔',
      type: 'petals',
      colors: ['#f97316', '#fbbf24', '#ef4444', '#fde047'],
      count: 28,
      indiaOnly: true
    },
    navratri_dussehra: {
      label: 'NAVRATRI / DUSSEHRA',
      icon: '✨',
      type: 'embers',
      colors: ['#f59e0b', '#ef4444', '#ec4899', '#fde047'],
      count: 30,
      indiaOnly: true
    },
    diwali: {
      label: 'HAPPY DIWALI',
      icon: '🪔',
      type: 'embers',
      colors: ['#fbbf24', '#f59e0b', '#fb7185', '#fde68a', '#f97316'],
      count: 36
    },
    halloween: {
      label: 'SPOOKY SEASON',
      icon: '🎃',
      type: 'embers',
      colors: ['#f97316', '#a855f7', '#fbbf24', '#c084fc'],
      count: 26
    },
    christmas: {
      label: 'MERRY CHRISTMAS',
      icon: '❄',
      type: 'snow',
      colors: ['#ffffff', '#bae6fd', '#86efac', '#fca5a5'],
      bulbColors: ['#ef4444', '#22c55e', '#fbbf24', '#38bdf8'],
      count: 34
    }
  };

  // Approximate Indian & global lunar festival windows (MM-DD) for 2025-2029
  var LUNAR_WINDOWS = {
    2025: [
      { id: 'holi', start: '03-13', end: '03-15' },
      { id: 'eid', start: '03-30', end: '04-01' },
      { id: 'eid', start: '06-06', end: '06-08' },
      { id: 'ganesh_chaturthi', start: '08-27', end: '08-29' },
      { id: 'onam', start: '09-04', end: '09-06' },
      { id: 'navratri_dussehra', start: '09-29', end: '10-03' },
      { id: 'diwali', start: '10-19', end: '10-22' }
    ],
    2026: [
      { id: 'holi', start: '03-03', end: '03-05' },
      { id: 'eid', start: '03-19', end: '03-21' },
      { id: 'eid', start: '05-26', end: '05-28' },
      { id: 'onam', start: '08-25', end: '08-27' },
      { id: 'ganesh_chaturthi', start: '09-14', end: '09-16' },
      { id: 'navratri_dussehra', start: '10-18', end: '10-21' },
      { id: 'diwali', start: '11-06', end: '11-10' }
    ],
    2027: [
      { id: 'eid', start: '03-09', end: '03-11' },
      { id: 'holi', start: '03-21', end: '03-23' },
      { id: 'eid', start: '05-16', end: '05-18' },
      { id: 'ganesh_chaturthi', start: '09-04', end: '09-06' },
      { id: 'onam', start: '09-11', end: '09-13' },
      { id: 'navratri_dussehra', start: '10-07', end: '10-10' },
      { id: 'diwali', start: '10-27', end: '10-30' }
    ],
    2028: [
      { id: 'eid', start: '02-26', end: '02-28' },
      { id: 'holi', start: '03-10', end: '03-12' },
      { id: 'eid', start: '05-04', end: '05-06' },
      { id: 'ganesh_chaturthi', start: '08-23', end: '08-25' },
      { id: 'onam', start: '08-31', end: '09-02' },
      { id: 'navratri_dussehra', start: '09-25', end: '09-28' },
      { id: 'diwali', start: '10-16', end: '10-19' }
    ]
  };

  function readConfig() {
    var el = document.getElementById('festive-config-data');
    if (!el) return { enabled: true, mode: 'auto', country: 'India' };
    try {
      var parsed = JSON.parse(el.textContent || '{}');
      return {
        enabled: parsed.enabled !== false,
        mode: String(parsed.mode || 'auto').trim(),
        country: String(parsed.country || 'India').trim()
      };
    } catch (e) {
      return { enabled: true, mode: 'auto', country: 'India' };
    }
  }

  function getTodayParts(country) {
    var now = new Date();
    var tz = country === 'India' ? 'Asia/Kolkata' : undefined;
    try {
      var fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: tz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      var parts = fmt.format(now).split('-');
      return {
        year: parseInt(parts[0], 10),
        mmdd: parts[1] + '-' + parts[2]
      };
    } catch (e) {
      var m = String(now.getMonth() + 1).padStart(2, '0');
      var d = String(now.getDate()).padStart(2, '0');
      return { year: now.getFullYear(), mmdd: m + '-' + d };
    }
  }

  function detectAutoTheme(country) {
    var today = getTodayParts(country);
    var mmdd = today.mmdd;
    var isIndia = country === 'India';

    // Fixed-date celebrations
    if (mmdd === '12-31' || mmdd <= '01-02') return 'new_year';
    if (isIndia && mmdd >= '01-13' && mmdd <= '01-15') return 'pongal_sankranti';
    if (isIndia && mmdd >= '01-25' && mmdd <= '01-26') return 'republic_day';
    if (isIndia && mmdd >= '08-14' && mmdd <= '08-15') return 'independence_day';
    if (mmdd >= '10-29' && mmdd <= '10-31') return 'halloween';
    if (mmdd >= '12-18' && mmdd <= '12-30') return 'christmas';

    // Lunar calendar celebrations
    var yearList = LUNAR_WINDOWS[today.year] || [];
    for (var i = 0; i < yearList.length; i++) {
      var w = yearList[i];
      if (mmdd >= w.start && mmdd <= w.end) {
        var theme = THEMES[w.id];
        if (theme && (!theme.indiaOnly || isIndia)) {
          return w.id;
        }
      }
    }

    return null;
  }

  function mountGarland(colors) {
    if (!colors || !colors.length || document.getElementById('festive-garland')) return;
    var bar = document.createElement('div');
    bar.id = 'festive-garland';
    bar.setAttribute('aria-hidden', 'true');
    var count = window.innerWidth < 640 ? 14 : 24;
    for (var i = 0; i < count; i++) {
      var bulb = document.createElement('span');
      bulb.className = 'festive-bulb';
      var col = colors[i % colors.length];
      bulb.style.backgroundColor = col;
      bulb.style.boxShadow = '0 0 8px ' + col;
      bar.appendChild(bulb);
    }
    document.body.appendChild(bar);
  }

  function mountBadge(themeId, theme, onToggle) {
    if (document.getElementById('festive-badge')) return;
    var btn = document.createElement('button');
    btn.id = 'festive-badge';
    btn.type = 'button';
    btn.title = 'Click to pause/resume festive animations';
    btn.setAttribute('aria-pressed', 'false');

    var ico = document.createElement('span');
    ico.textContent = theme.icon;
    var lbl = document.createElement('span');
    lbl.textContent = theme.label;

    btn.appendChild(ico);
    btn.appendChild(lbl);
    btn.addEventListener('click', function () {
      var paused = btn.classList.toggle('is-paused');
      btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      onToggle(paused);
    });
    document.body.appendChild(btn);
  }

  function startParticles(theme) {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return { setPaused: function () {} };

    var canvas = document.createElement('canvas');
    canvas.id = 'festive-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    var w = 0;
    var h = 0;
    var dpr = 1;
    var paused = false;
    var rafId = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    var total = window.innerWidth < 640 ? Math.round(theme.count * 0.65) : theme.count;
    var particles = [];
    for (var i = 0; i < total; i++) {
      particles.push(makeParticle(true));
    }

    function makeParticle(randomY) {
      var color = theme.colors[Math.floor(Math.random() * theme.colors.length)];
      var upward = theme.type === 'embers';
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : (upward ? h + 12 : -12),
        vx: (Math.random() - 0.5) * (theme.type === 'confetti' ? 1.1 : 0.6),
        vy: upward ? -(0.45 + Math.random() * 0.9) : (0.55 + Math.random() * 1.1),
        size: theme.type === 'orbs' ? (3 + Math.random() * 4.5) : (2 + Math.random() * 3.2),
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.05,
        alpha: 0.35 + Math.random() * 0.45,
        color: color,
        phase: Math.random() * Math.PI * 2
      };
    }

    function frame() {
      if (paused) {
        ctx.clearRect(0, 0, w, h);
        return;
      }
      ctx.clearRect(0, 0, w, h);
      var upward = theme.type === 'embers';

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.phase += 0.025;
        p.x += p.vx + Math.sin(p.phase) * 0.35;
        p.y += p.vy;
        p.rot += p.vrot;

        if (upward && p.y < -16) {
          particles[i] = makeParticle(false);
          continue;
        } else if (!upward && p.y > h + 16) {
          particles[i] = makeParticle(false);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (theme.type === 'confetti' || theme.type === 'petals') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
        } else if (theme.type === 'stars') {
          ctx.globalAlpha = p.alpha * (0.55 + 0.45 * Math.sin(p.phase * 2));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.75, 0, Math.PI * 2);
          ctx.fill();
        } else {
          if (theme.type === 'embers') {
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    }

    rafId = window.requestAnimationFrame(frame);

    return {
      setPaused: function (nextPaused) {
        paused = Boolean(nextPaused);
        if (paused && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
          ctx.clearRect(0, 0, w, h);
        } else if (!paused && !rafId) {
          rafId = window.requestAnimationFrame(frame);
        }
      }
    };
  }

  function init() {
    var cfg = readConfig();
    if (!cfg.enabled || cfg.mode === 'none') return;

    var activeId = cfg.mode === 'auto' ? detectAutoTheme(cfg.country) : cfg.mode;
    if (!activeId || !THEMES[activeId]) return;

    var theme = THEMES[activeId];
    document.documentElement.setAttribute('data-festive', activeId);

    mountGarland(theme.bulbColors || theme.colors);
    var controller = startParticles(theme);
    mountBadge(activeId, theme, function (isPaused) {
      controller.setPaused(isPaused);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
