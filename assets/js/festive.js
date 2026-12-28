(function () {
  'use strict';

  var EFFECT_PALETTES = {
    snowflakes: ['#ffffff', '#e0f2fe', '#bae6fd'],
    easter_eggs: ['#fde68a', '#f9a8d4', '#a7f3d0', '#c4b5fd', '#7dd3fc'],
    tricolour_ribbons: ['#ff9933', '#ffffff', '#138808', '#60a5fa'],
    fireworks: ['#fbbf24', '#22d3ee', '#4ade80', '#f472b6', '#ffffff'],
    peace_doves: ['#ffffff', '#f8fafc', '#e2e8f0', '#fde68a'],
    hearts: ['#f43f5e', '#fb7185', '#f472b6', '#fda4af'],
    eco_leaves: ['#22c55e', '#4ade80', '#86efac', '#34d399'],
    halloween_bats: ['#f97316', '#a855f7', '#fbbf24', '#cbd5e1'],
    spring_blossoms: ['#f9a8d4', '#fbcfe8', '#fce7f3', '#fde68a'],
    summer_fireflies: ['#fbbf24', '#fde047', '#fb923c'],
    autumn_leaves: ['#f97316', '#ef4444', '#eab308', '#d97706']
  };

  var GARLAND_BY_ID = {
    christmas: ['#ef4444', '#22c55e', '#fbbf24', '#38bdf8'],
    new_year: ['#4ade80', '#22d3ee', '#fbbf24', '#f472b6']
  };

  var NAME_TO_ID = {
    'christmas': 'christmas',
    'good friday & easter': 'easter',
    'easter': 'easter',
    'republic day (india)': 'republic_day',
    'republic day': 'republic_day',
    'independence day (india)': 'independence_day',
    'independence day': 'independence_day',
    'gandhi jayanti (india)': 'gandhi_jayanti',
    'gandhi jayanti': 'gandhi_jayanti',
    'new year': 'new_year',
    "valentine's day": 'valentines',
    'valentines day': 'valentines',
    'earth day': 'earth_day',
    'halloween': 'halloween'
  };

  var SEASON_DEFAULTS = {
    spring: { id: 'spring', effect: 'spring_blossoms', count: 26 },
    summer: { id: 'summer', effect: 'summer_fireflies', count: 28 },
    autumn: { id: 'autumn', effect: 'autumn_leaves', count: 26 },
    winter: { id: 'winter', effect: 'snowflakes', count: 30 }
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
    if (id === 'independence_day' && effect === 'fireworks') {
      return ['#ff9933', '#ffffff', '#138808', '#60a5fa'];
    }
    return EFFECT_PALETTES[effect] || EFFECT_PALETTES.snowflakes;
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

  function drawSnowflake(ctx, r) {
    ctx.lineWidth = 1.25;
    ctx.lineCap = 'round';
    for (var a = 0; a < 6; a++) {
      ctx.save();
      ctx.rotate((Math.PI / 3) * a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(-r * 0.25, -r * 0.78);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.25, -r * 0.78);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawEasterEgg(ctx, r, color) {
    var rx = r * 0.78;
    var ry = r * 1.1;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    // Decorative pastel band across the egg
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(-rx, -ry * 0.22, rx * 2, ry * 0.22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(-rx * 0.32, ry * 0.35, r * 0.14, 0, Math.PI * 2);
    ctx.arc(rx * 0.32, ry * 0.35, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHeart(ctx, r) {
    var s = r * 0.9;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.4);
    ctx.bezierCurveTo(-s * 1.2, -s * 0.35, -s * 0.55, -s * 1.25, 0, -s * 0.45);
    ctx.bezierCurveTo(s * 0.55, -s * 1.25, s * 1.2, -s * 0.35, 0, s * 0.4);
    ctx.fill();
  }

  function drawLeaf(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.15);
    ctx.quadraticCurveTo(r * 0.95, -r * 0.2, 0, r * 1.15);
    ctx.quadraticCurveTo(-r * 0.95, -r * 0.2, 0, -r * 1.15);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85);
    ctx.lineTo(0, r * 0.85);
    ctx.stroke();
  }

  function drawBlossom(ctx, r) {
    for (var i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.55, r * 0.34, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDove(ctx, r, flap) {
    var wingY = Math.sin(flap) * r * 0.55;
    ctx.beginPath();
    // Body
    ctx.ellipse(0, 0, r * 0.85, r * 0.32, -0.15, 0, Math.PI * 2);
    ctx.fill();
    // Upper wing
    ctx.beginPath();
    ctx.moveTo(-r * 0.2, 0);
    ctx.quadraticCurveTo(-r * 0.6, -r * 1.1 + wingY, r * 0.35, -r * 0.9 + wingY * 0.7);
    ctx.quadraticCurveTo(r * 0.1, -r * 0.25, r * 0.15, 0);
    ctx.fill();
    // Tail
    ctx.beginPath();
    ctx.moveTo(-r * 0.75, 0.1 * r);
    ctx.lineTo(-r * 1.35, -r * 0.2);
    ctx.lineTo(-r * 1.25, r * 0.35);
    ctx.closePath();
    ctx.fill();
  }

  function drawBat(ctx, r, flap) {
    var wingLift = Math.sin(flap * 2) * r * 0.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.34, r * 0.48, 0, 0, Math.PI * 2);
    // Left wing
    ctx.moveTo(-r * 0.25, -r * 0.1);
    ctx.quadraticCurveTo(-r * 1.1, -r * 0.9 + wingLift, -r * 1.55, -r * 0.15 + wingLift);
    ctx.quadraticCurveTo(-r * 1.0, r * 0.25, -r * 0.25, r * 0.2);
    // Right wing
    ctx.moveTo(r * 0.25, -r * 0.1);
    ctx.quadraticCurveTo(r * 1.1, -r * 0.9 + wingLift, r * 1.55, -r * 0.15 + wingLift);
    ctx.quadraticCurveTo(r * 1.0, r * 0.25, r * 0.25, r * 0.2);
    ctx.fill();
  }

  function startFireworks(canvas, ctx, colors) {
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

    var sparks = [];
    var burstTimer = 0;

    function spawnBurst() {
      var cx = w * (0.12 + Math.random() * 0.76);
      var cy = h * (0.12 + Math.random() * 0.48);
      var col = colors[Math.floor(Math.random() * colors.length)];
      var count = window.innerWidth < 640 ? 16 : 24;
      for (var i = 0; i < count; i++) {
        var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        var speed = 0.8 + Math.random() * 1.8;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.012 + Math.random() * 0.01,
          size: 1.6 + Math.random() * 1.8,
          color: Math.random() < 0.35 ? colors[Math.floor(Math.random() * colors.length)] : col
        });
      }
    }

    spawnBurst();

    function frame() {
      ctx.clearRect(0, 0, w, h);
      burstTimer++;
      if (burstTimer % 65 === 0) spawnBurst();

      for (var i = sparks.length - 1; i >= 0; i--) {
        var s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.018;
        s.vx *= 0.985;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life * 0.75);
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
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
    if (effect === 'fireworks') {
      startFireworks(canvas, ctx, colors);
      return;
    }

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

    var baseCount = Number(theme.count) || (effect === 'easter_eggs' || effect === 'peace_doves' ? 18 : 26);
    var total = window.innerWidth < 640 ? Math.round(baseCount * 0.65) : baseCount;
    var upward = effect === 'hearts';
    var horizontal = effect === 'peace_doves' || effect === 'halloween_bats';
    var particles = [];

    function makeParticle(randomPos) {
      var color = colors[Math.floor(Math.random() * colors.length)];
      var size = (effect === 'easter_eggs' || effect === 'peace_doves' || effect === 'halloween_bats')
        ? (6 + Math.random() * 4)
        : (effect === 'snowflakes' || effect === 'spring_blossoms' || effect === 'eco_leaves' || effect === 'autumn_leaves' || effect === 'hearts')
          ? (4.5 + Math.random() * 3.5)
          : (2.5 + Math.random() * 3);

      return {
        x: horizontal ? (randomPos ? Math.random() * w : -24) : Math.random() * w,
        y: horizontal
          ? (h * (0.08 + Math.random() * 0.78))
          : (randomPos ? Math.random() * h : (upward ? h + 16 : -16)),
        vx: horizontal ? (0.55 + Math.random() * 0.85) : ((Math.random() - 0.5) * 0.55),
        vy: horizontal ? ((Math.random() - 0.5) * 0.2) : (upward ? -(0.45 + Math.random() * 0.8) : (0.5 + Math.random() * 0.95)),
        size: size,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.035,
        alpha: 0.35 + Math.random() * 0.45,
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
        p.phase += 0.03;
        p.x += p.vx + (horizontal ? 0 : Math.sin(p.phase) * 0.35);
        p.y += p.vy + (horizontal ? Math.sin(p.phase) * 0.3 : 0);
        p.rot += p.vrot;

        if (horizontal && p.x > w + 28) {
          particles[i] = makeParticle(false);
          continue;
        } else if (upward && p.y < -20) {
          particles[i] = makeParticle(false);
          continue;
        } else if (!horizontal && !upward && p.y > h + 20) {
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
        } else if (effect === 'easter_eggs') {
          ctx.rotate(Math.sin(p.phase) * 0.25);
          drawEasterEgg(ctx, p.size, p.color);
        } else if (effect === 'tricolour_ribbons') {
          ctx.rotate(p.rot);
          ctx.fillRect(-p.size * 1.4, -p.size * 0.45, p.size * 2.8, p.size * 0.9);
        } else if (effect === 'hearts') {
          ctx.rotate(Math.sin(p.phase) * 0.15);
          drawHeart(ctx, p.size);
        } else if (effect === 'eco_leaves' || effect === 'autumn_leaves') {
          ctx.rotate(p.rot);
          drawLeaf(ctx, p.size);
        } else if (effect === 'spring_blossoms') {
          ctx.rotate(p.rot);
          drawBlossom(ctx, p.size);
        } else if (effect === 'peace_doves') {
          drawDove(ctx, p.size, p.phase * 1.4);
        } else if (effect === 'halloween_bats') {
          ctx.fillStyle = '#0f172a';
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 7;
          drawBat(ctx, p.size, p.phase * 1.8);
        } else if (effect === 'summer_fireflies') {
          ctx.globalAlpha = p.alpha * (0.45 + 0.55 * Math.sin(p.phase * 2));
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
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
