(function () {
  'use strict';

  var EFFECT_PALETTES = {
    snowflakes: ['#ffffff', '#e0f2fe', '#bae6fd'],
    sparkles: ['#fbbf24', '#38bdf8', '#4ade80', '#ffffff'],
    blossoms: ['#f9a8d4', '#fbcfe8', '#fce7f3', '#fde68a'],
    leaves: ['#f97316', '#ef4444', '#eab308', '#d97706']
  };

  var FESTIVAL_PALETTES = {
    republic_day: ['#ff9933', '#ffffff', '#138808'],
    independence_day: ['#ff9933', '#ffffff', '#138808'],
    valentines: ['#f43f5e', '#fb7185', '#f472b6'],
    easter: ['#fde68a', '#f9a8d4', '#a7f3d0', '#c4b5fd'],
    new_year: ['#4ade80', '#22d3ee', '#fbbf24', '#ffffff']
  };

  var GARLAND_BY_ID = {
    christmas: ['#ef4444', '#22c55e', '#fbbf24', '#38bdf8'],
    new_year: ['#4ade80', '#22d3ee', '#fbbf24', '#f472b6'],
    republic_day: ['#ff9933', '#ffffff', '#138808'],
    independence_day: ['#ff9933', '#ffffff', '#138808']
  };

  var NAME_TO_ID = {
    'christmas': 'christmas',
    'new year': 'new_year',
    'republic day (india)': 'republic_day',
    'republic day': 'republic_day',
    "valentine's day": 'valentines',
    'valentines day': 'valentines',
    'good friday & easter': 'easter',
    'easter': 'easter',
    'independence day (india)': 'independence_day',
    'independence day': 'independence_day'
  };

  var SEASON_DEFAULTS = {
    spring: { id: 'spring', effect: 'blossoms', count: 16 },
    autumn: { id: 'autumn', effect: 'leaves', count: 16 },
    winter: { id: 'winter', effect: 'snowflakes', count: 18 }
  };

  // Christian Easter (Good Friday through Easter Sunday) dates for 2025-2029 when start/end is "auto"
  var EASTER_WINDOWS = {
    2025: { start: '04-18', end: '04-20' },
    2026: { start: '04-03', end: '04-05' },
    2027: { start: '03-26', end: '03-28' },
    2028: { start: '04-14', end: '04-16' },
    2029: { start: '03-30', end: '04-01' }
  };

  function resolveFestivalId(f) {
    if (!f) return '';
    if (f.id) return String(f.id).trim();
    var key = String(f.name || '').trim().toLowerCase();
    return NAME_TO_ID[key] || key.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  }

  function readConfig() {
    var el = document.getElementById('festive-config-data');
    if (!el) return { enabled: true, mode: 'auto', festivals: [] };
    try {
      var parsed = JSON.parse(el.textContent || '{}');
      return {
        enabled: parsed.enabled !== false,
        mode: String(parsed.mode || 'auto').trim(),
        festivals: Array.isArray(parsed.festivals) ? parsed.festivals : []
      };
    } catch (e) {
      return { enabled: true, mode: 'auto', festivals: [] };
    }
  }

  function getTodayParts() {
    var now = new Date();
    try {
      var fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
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
    var today = getTodayParts();
    var mmdd = today.mmdd;

    for (var i = 0; i < cfg.festivals.length; i++) {
      var f = cfg.festivals[i];
      if (!f || f.enabled === false) continue;

      var id = resolveFestivalId(f);
      var start = String(f.start || '').trim();
      var end = String(f.end || '').trim();
      if (start === 'auto' && end === 'auto' && id === 'easter') {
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

  function findThemeByMode(cfg, modeId) {
    for (var i = 0; i < cfg.festivals.length; i++) {
      var f = cfg.festivals[i];
      if (f && resolveFestivalId(f) === modeId) {
        return f;
      }
    }
    return SEASON_DEFAULTS[modeId] || null;
  }

  function resolvePalette(theme, id, effect) {
    if (Array.isArray(theme.colors) && theme.colors.length) return theme.colors;
    if (FESTIVAL_PALETTES[id]) return FESTIVAL_PALETTES[id];
    return EFFECT_PALETTES[effect] || EFFECT_PALETTES.snowflakes;
  }

  function mountGarland(colors) {
    if (!colors || !colors.length || document.getElementById('festive-garland')) return;
    var bar = document.createElement('div');
    bar.id = 'festive-garland';
    bar.setAttribute('aria-hidden', 'true');
    var count = window.innerWidth < 640 ? 12 : 20;
    for (var i = 0; i < count; i++) {
      var bulb = document.createElement('span');
      bulb.className = 'festive-bulb';
      var col = colors[i % colors.length];
      bulb.style.backgroundColor = col;
      bulb.style.boxShadow = '0 0 6px ' + col;
      bar.appendChild(bulb);
    }
    document.body.appendChild(bar);
  }

  function drawSnowflake(ctx, r) {
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    for (var a = 0; a < 6; a++) {
      ctx.save();
      ctx.rotate((Math.PI / 3) * a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(-r * 0.24, -r * 0.78);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.24, -r * 0.78);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawLeaf(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.1);
    ctx.quadraticCurveTo(r * 0.85, -r * 0.2, 0, r * 1.1);
    ctx.quadraticCurveTo(-r * 0.85, -r * 0.2, 0, -r * 1.1);
    ctx.fill();
  }

  function drawBlossom(ctx, r) {
    for (var i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.5, r * 0.3, r * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function startParticles(theme, id) {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    var effect = String(theme.effect || 'snowflakes');
    var colors = resolvePalette(theme, id, effect);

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

    var baseCount = Number(theme.count) || 16;
    var total = window.innerWidth < 640 ? Math.round(baseCount * 0.6) : baseCount;
    var particles = [];

    function makeParticle(randomPos) {
      var color = colors[Math.floor(Math.random() * colors.length)];
      var size = effect === 'sparkles' ? (1.6 + Math.random() * 1.4) : (3.8 + Math.random() * 2.6);
      return {
        x: Math.random() * w,
        y: randomPos ? Math.random() * h : -14,
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.35 + Math.random() * 0.45,
        size: size,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.02,
        alpha: 0.18 + Math.random() * 0.18,
        color: color,
        phase: Math.random() * Math.PI * 2
      };
    }

    for (var i = 0; i < total; i++) {
      particles.push(makeParticle(true));
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.phase += 0.02;
        p.x += p.vx + Math.sin(p.phase) * 0.25;
        p.y += p.vy;
        p.rot += p.vrot;

        if (p.y > h + 16) {
          particles[i] = makeParticle(false);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;
        ctx.translate(p.x, p.y);

        if (effect === 'snowflakes') {
          ctx.rotate(p.rot);
          drawSnowflake(ctx, p.size);
        } else if (effect === 'leaves') {
          ctx.rotate(p.rot);
          drawLeaf(ctx, p.size);
        } else if (effect === 'blossoms') {
          ctx.rotate(p.rot);
          drawBlossom(ctx, p.size);
        } else {
          ctx.globalAlpha = p.alpha * (0.45 + 0.55 * Math.sin(p.phase * 2));
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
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
    if (!cfg.enabled) return;

    var theme = cfg.mode === 'auto' ? detectAutoFestival(cfg) : findThemeByMode(cfg, cfg.mode);
    if (!theme) return;

    var id = resolveFestivalId(theme) || cfg.mode;
    document.documentElement.setAttribute('data-festive', id);

    if (GARLAND_BY_ID[id]) {
      mountGarland(GARLAND_BY_ID[id]);
    }
    startParticles(theme, id);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
