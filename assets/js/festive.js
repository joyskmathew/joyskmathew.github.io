(function () {
  'use strict';

  var SEASON_DEFAULTS = {
    spring: {
      id: 'spring',
      effect: 'petals',
      colors: ['#f9a8d4', '#fbcfe8', '#86efac', '#fde68a'],
      count: 28
    },
    summer: {
      id: 'summer',
      effect: 'stars',
      colors: ['#fbbf24', '#fde047', '#38bdf8', '#fb923c'],
      count: 26
    },
    autumn: {
      id: 'autumn',
      effect: 'petals',
      colors: ['#f97316', '#ef4444', '#eab308', '#d97706'],
      count: 28
    },
    winter: {
      id: 'winter',
      effect: 'snow',
      colors: ['#ffffff', '#e0f2fe', '#bae6fd'],
      count: 32
    }
  };

  // Christian Easter (Good Friday through Easter Sunday) dates for 2025-2029 when start/end is "auto"
  var EASTER_WINDOWS = {
    2025: { start: '04-18', end: '04-20' },
    2026: { start: '04-03', end: '04-05' },
    2027: { start: '03-26', end: '03-28' },
    2028: { start: '04-14', end: '04-16' },
    2029: { start: '03-30', end: '04-01' }
  };

  function readConfig() {
    var el = document.getElementById('festive-config-data');
    if (!el) return { enabled: true, mode: 'auto', country: 'India', festivals: [] };
    try {
      var parsed = JSON.parse(el.textContent || '{}');
      return {
        enabled: parsed.enabled !== false,
        mode: String(parsed.mode || 'auto').trim(),
        country: String(parsed.country || 'India').trim(),
        festivals: Array.isArray(parsed.festivals) ? parsed.festivals : []
      };
    } catch (e) {
      return { enabled: true, mode: 'auto', country: 'India', festivals: [] };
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

  function inDateRange(mmdd, start, end) {
    if (!start || !end) return false;
    if (start <= end) return mmdd >= start && mmdd <= end;
    return mmdd >= start || mmdd <= end;
  }

  function detectAutoFestival(cfg) {
    var today = getTodayParts(cfg.country);
    var mmdd = today.mmdd;
    var isIndia = cfg.country === 'India';

    for (var i = 0; i < cfg.festivals.length; i++) {
      var f = cfg.festivals[i];
      if (!f || f.enabled === false) continue;
      if (String(f.region || 'All') === 'India' && !isIndia) continue;

      var start = String(f.start || '').trim();
      var end = String(f.end || '').trim();
      if (start === 'auto' && end === 'auto' && f.id === 'easter') {
        var ew = EASTER_WINDOWS[today.year];
        if (ew && inDateRange(mmdd, ew.start, ew.end)) return f;
        continue;
      }

      if (inDateRange(mmdd, start, end)) {
        return f;
      }
    }

    return null;
  }

  function findFestivalById(cfg, id) {
    for (var i = 0; i < cfg.festivals.length; i++) {
      if (cfg.festivals[i] && cfg.festivals[i].id === id) {
        return cfg.festivals[i];
      }
    }
    return SEASON_DEFAULTS[id] || null;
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

    var colors = Array.isArray(theme.colors) && theme.colors.length ? theme.colors : ['#4ade80', '#ffffff'];
    var effect = String(theme.effect || theme.type || 'confetti');
    var baseCount = Number(theme.count) || 30;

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

    var total = window.innerWidth < 640 ? Math.round(baseCount * 0.65) : baseCount;
    var particles = [];
    for (var i = 0; i < total; i++) {
      particles.push(makeParticle(true));
    }

    function makeParticle(randomY) {
      var color = colors[Math.floor(Math.random() * colors.length)];
      var upward = effect === 'embers';
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : (upward ? h + 12 : -12),
        vx: (Math.random() - 0.5) * (effect === 'confetti' ? 1.1 : 0.6),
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
      var upward = effect === 'embers';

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

        if (effect === 'confetti' || effect === 'petals') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
        } else if (effect === 'stars') {
          ctx.globalAlpha = p.alpha * (0.55 + 0.45 * Math.sin(p.phase * 2));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.75, 0, Math.PI * 2);
          ctx.fill();
        } else {
          if (effect === 'embers') {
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

    var theme = cfg.mode === 'auto' ? detectAutoFestival(cfg) : findFestivalById(cfg, cfg.mode);
    if (!theme) return;

    document.documentElement.setAttribute('data-festive', theme.id || cfg.mode);

    var garlandColors = (Array.isArray(theme.bulb_colors) && theme.bulb_colors.length)
      ? theme.bulb_colors
      : theme.colors;
    mountGarland(garlandColors);
    startParticles(theme);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
