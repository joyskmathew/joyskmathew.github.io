(function () {
  'use strict';

  var THEMES = {
    /* Christian Festivals */
    christmas: {
      type: 'snow',
      colors: ['#ffffff', '#bae6fd', '#86efac', '#fca5a5'],
      bulbColors: ['#ef4444', '#22c55e', '#fbbf24', '#38bdf8'],
      count: 34
    },
    easter: {
      type: 'stars',
      colors: ['#fde68a', '#f9a8d4', '#a7f3d0', '#c4b5fd', '#ffffff'],
      count: 28
    },

    /* Indian National Festivals */
    republic_day: {
      type: 'confetti',
      colors: ['#ff9933', '#ffffff', '#138808'],
      count: 32,
      indiaOnly: true
    },
    independence_day: {
      type: 'confetti',
      colors: ['#ff9933', '#ffffff', '#138808'],
      count: 32,
      indiaOnly: true
    },
    gandhi_jayanti: {
      type: 'stars',
      colors: ['#ff9933', '#ffffff', '#138808', '#93c5fd'],
      count: 26,
      indiaOnly: true
    },

    /* Famous World Events & Festivals */
    new_year: {
      type: 'confetti',
      colors: ['#4ade80', '#22d3ee', '#fbbf24', '#f472b6', '#ffffff'],
      count: 34
    },
    valentines: {
      type: 'embers',
      colors: ['#f43f5e', '#fb7185', '#f472b6', '#fda4af'],
      count: 26
    },
    earth_day: {
      type: 'petals',
      colors: ['#22c55e', '#4ade80', '#38bdf8', '#a3e635'],
      count: 28
    },
    halloween: {
      type: 'embers',
      colors: ['#f97316', '#a855f7', '#fbbf24', '#c084fc'],
      count: 26
    },

    /* Seasons (available for manual override in PageCMS) */
    spring: {
      type: 'petals',
      colors: ['#f9a8d4', '#fbcfe8', '#86efac', '#fde68a'],
      count: 28
    },
    summer: {
      type: 'stars',
      colors: ['#fbbf24', '#fde047', '#38bdf8', '#fb923c'],
      count: 26
    },
    autumn: {
      type: 'petals',
      colors: ['#f97316', '#ef4444', '#eab308', '#d97706'],
      count: 28
    },
    winter: {
      type: 'snow',
      colors: ['#ffffff', '#e0f2fe', '#bae6fd'],
      count: 32
    }
  };

  // Christian Easter (Good Friday through Easter Sunday) dates for 2025-2029
  var EASTER_WINDOWS = {
    2025: { start: '04-18', end: '04-20' },
    2026: { start: '04-03', end: '04-05' },
    2027: { start: '03-26', end: '03-28' },
    2028: { start: '04-14', end: '04-16' },
    2029: { start: '03-30', end: '04-01' }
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

    if (mmdd === '12-31' || mmdd <= '01-02') return 'new_year';
    if (isIndia && mmdd >= '01-25' && mmdd <= '01-26') return 'republic_day';
    if (mmdd === '02-14') return 'valentines';
    if (mmdd === '04-22') return 'earth_day';
    if (isIndia && mmdd >= '08-14' && mmdd <= '08-15') return 'independence_day';
    if (isIndia && mmdd === '10-02') return 'gandhi_jayanti';
    if (mmdd >= '10-29' && mmdd <= '10-31') return 'halloween';
    if (mmdd >= '12-18' && mmdd <= '12-30') return 'christmas';

    var easter = EASTER_WINDOWS[today.year];
    if (easter && mmdd >= easter.start && mmdd <= easter.end) {
      return 'easter';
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

  function startParticles(theme) {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    var canvas = document.createElement('canvas');
    canvas.id = 'festive-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    var w = 0;
    var h = 0;
    var dpr = 1;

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
        size: 2 + Math.random() * 3.2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.05,
        alpha: 0.35 + Math.random() * 0.45,
        color: color,
        phase: Math.random() * Math.PI * 2
      };
    }

    function frame() {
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

      window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
  }

  function init() {
    var cfg = readConfig();
    if (!cfg.enabled || cfg.mode === 'none') return;

    var activeId = cfg.mode === 'auto' ? detectAutoTheme(cfg.country) : cfg.mode;
    if (!activeId || !THEMES[activeId]) return;

    var theme = THEMES[activeId];
    document.documentElement.setAttribute('data-festive', activeId);

    mountGarland(theme.bulbColors || theme.colors);
    startParticles(theme);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
