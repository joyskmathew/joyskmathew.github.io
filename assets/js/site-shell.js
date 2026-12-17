(function () {
  function initSidebarDrawer() {
    var trigger = document.getElementById('sidebar-trigger');
    var mask = document.getElementById('mask');
    if (!trigger) return;

    function openDrawer() {
      document.body.setAttribute('sidebar-display', '');
      if (mask) mask.classList.remove('d-none');
    }

    function closeDrawer() {
      document.body.removeAttribute('sidebar-display');
      if (mask) mask.classList.add('d-none');
    }

    trigger.addEventListener('click', function () {
      if (document.body.hasAttribute('sidebar-display')) closeDrawer();
      else openDrawer();
    });

    if (mask) {
      mask.addEventListener('click', closeDrawer);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.hasAttribute('sidebar-display')) {
        closeDrawer();
      }
    });
  }

  function initSearchViewToggle() {
    var triggerBtn = document.getElementById('search-trigger');
    var sidebarTrigger = document.getElementById('sidebar-trigger');
    var topbarTitle = document.getElementById('topbar-title');
    var cancelBtn = document.getElementById('search-cancel');
    var searchEl = document.querySelector('#topbar search');
    var input = document.getElementById('search-input');
    var resultWrap = document.getElementById('search-result-wrapper');
    var mainRow = document.getElementById('main-row');
    var tailRow = document.getElementById('tail-row');
    var themeToggle = document.getElementById('custom-theme-toggle');

    if (!input || !resultWrap) return;

    function syncResultsVisibility() {
      var hasQuery = (input.value || '').trim().length > 0;
      if (hasQuery) {
        resultWrap.classList.remove('d-none');
        if (mainRow) mainRow.classList.add('d-none');
        if (tailRow) tailRow.classList.add('d-none');
      } else {
        resultWrap.classList.add('d-none');
        if (mainRow) mainRow.classList.remove('d-none');
        if (tailRow) tailRow.classList.remove('d-none');
      }
    }

    function openMobileSearch() {
      if (searchEl) searchEl.classList.add('d-flex');
      if (cancelBtn) cancelBtn.classList.add('is-visible');
      if (sidebarTrigger) sidebarTrigger.classList.add('d-none');
      if (topbarTitle) topbarTitle.classList.add('d-none');
      if (triggerBtn) triggerBtn.classList.add('d-none');
      if (themeToggle) themeToggle.classList.add('d-none');
      input.classList.add('input-focus');
      input.focus();
    }

    function closeMobileSearch() {
      if (searchEl) searchEl.classList.remove('d-flex');
      if (cancelBtn) cancelBtn.classList.remove('is-visible');
      if (sidebarTrigger) sidebarTrigger.classList.remove('d-none');
      if (topbarTitle) topbarTitle.classList.remove('d-none');
      if (triggerBtn) triggerBtn.classList.remove('d-none');
      if (themeToggle) themeToggle.classList.remove('d-none');
      input.classList.remove('input-focus');
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      syncResultsVisibility();
    }

    input.addEventListener('input', syncResultsVisibility);
    input.addEventListener('focus', function () {
      input.classList.add('input-focus');
    });
    input.addEventListener('blur', function () {
      input.classList.remove('input-focus');
    });

    if (triggerBtn) triggerBtn.addEventListener('click', openMobileSearch);
    if (cancelBtn) cancelBtn.addEventListener('click', closeMobileSearch);

    syncResultsVisibility();
  }

  function initBackToTopBehavior() {
    var btn = document.getElementById('back-to-top');
    if (!btn) return;
    if (document.querySelector('.study-article') || document.body.classList.contains('is-dashboard')) {
      btn.classList.remove('is-visible');
      return;
    }

    function updateVisibility() {
      if (document.querySelector('.study-article') || document.body.classList.contains('is-dashboard')) {
        btn.classList.remove('is-visible');
        return;
      }
      var show = (window.scrollY || document.documentElement.scrollTop || 0) > 60;
      btn.classList.toggle('is-visible', show);
    }

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();
  }

  function initImagePopups() {
    var content = document.querySelector('article:not(.card-wrapper) .content');
    if (!content) return;

    content.querySelectorAll('img:not(.emoji)').forEach(function (img) {
      if (img.closest('a')) return;
      var src = img.getAttribute('src');
      if (!src) return;
      var a = document.createElement('a');
      a.href = src;
      a.className = 'popup img-link';
      img.parentNode.insertBefore(a, img);
      a.appendChild(img);
    });

    if (typeof window.GLightbox === 'function') {
      try {
        window.GLightbox({ selector: '.popup' });
      } catch (e) {}
    }
  }

  function initCyberGridHover() {
    var mainWrap = document.getElementById('main-wrapper');
    if (!mainWrap) return;
    function isMobileOrTouch() {
      return window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse), (max-width: 849.98px)').matches;
    }

    var lastClientX = null;
    var lastClientY = null;
    var rafId = 0;
    var mobileCanvas = null;
    var mobileCtx = null;
    var mobileSweepRaf = 0;

    function ensureMobileCanvas() {
      if (mobileCanvas && mobileCanvas.isConnected) return mobileCanvas;
      mobileCanvas = document.createElement('canvas');
      mobileCanvas.id = 'cybergrid-mobile-canvas';
      mobileCanvas.setAttribute('aria-hidden', 'true');
      mobileCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;';
      mainWrap.insertBefore(mobileCanvas, mainWrap.firstChild);
      mobileCtx = mobileCanvas.getContext('2d');
      return mobileCanvas;
    }

    function applyPoint() {
      rafId = 0;
      if (lastClientX === null || lastClientY === null) return;
      var rect = mainWrap.getBoundingClientRect();
      var x = Math.round(lastClientX - rect.left);
      var y = Math.round(lastClientY - rect.top);
      mainWrap.style.setProperty('--gx', x + 'px');
      mainWrap.style.setProperty('--gy', y + 'px');
      mainWrap.classList.add('is-grid-active');
    }

    function runMobileSweep(ts) {
      mobileSweepRaf = 0;
      if (!isMobileOrTouch()) {
        if (mobileCanvas && mobileCanvas.parentNode) mobileCanvas.parentNode.removeChild(mobileCanvas);
        return;
      }
      ensureMobileCanvas();
      if (mobileCtx) {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var vw = window.innerWidth || document.documentElement.clientWidth || 360;
        var vh = window.innerHeight || document.documentElement.clientHeight || 640;
        var targetW = Math.round(vw * dpr);
        var targetH = Math.round(vh * dpr);
        if (mobileCanvas.width !== targetW || mobileCanvas.height !== targetH) {
          mobileCanvas.width = targetW;
          mobileCanvas.height = targetH;
        }
        mobileCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        mobileCtx.clearRect(0, 0, vw, vh);

        var t = (ts || performance.now()) * 0.00085;
        var cx = vw * (0.5 + 0.45 * Math.sin(t));
        var cy = vh * (0.48 + 0.38 * Math.cos(t * 0.77));
        var radius = 250;

        var rect = mainWrap.getBoundingClientRect();
        var step = 26;
        var ox = ((rect.left % step) + step) % step;
        var oy = ((rect.top % step) + step) % step;

        var isLight = document.documentElement.getAttribute('data-mode') === 'light' ||
          document.documentElement.getAttribute('data-bs-theme') === 'light';
        var glowColor = (window.getComputedStyle(document.documentElement).getPropertyValue('--t-grid-glow') || '').trim() ||
          (isLight ? 'rgba(21, 128, 61, 0.34)' : 'rgba(74, 222, 128, 0.42)');

        mobileCtx.save();
        mobileCtx.beginPath();
        mobileCtx.strokeStyle = glowColor;
        mobileCtx.lineWidth = 1;

        var startX = Math.floor((cx - radius - ox) / step) * step + ox;
        var endX = cx + radius;
        for (var gx = startX; gx <= endX; gx += step) {
          var px = Math.floor(gx) + 0.5;
          mobileCtx.moveTo(px, Math.max(0, cy - radius));
          mobileCtx.lineTo(px, Math.min(vh, cy + radius));
        }

        var startY = Math.floor((cy - radius - oy) / step) * step + oy;
        var endY = cy + radius;
        for (var gy = startY; gy <= endY; gy += step) {
          var py = Math.floor(gy) + 0.5;
          mobileCtx.moveTo(Math.max(0, cx - radius), py);
          mobileCtx.lineTo(Math.min(vw, cx + radius), py);
        }
        mobileCtx.stroke();

        mobileCtx.globalCompositeOperation = 'destination-in';
        var grad = mobileCtx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        grad.addColorStop(0, 'rgba(0, 0, 0, 0.96)');
        grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.55)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        mobileCtx.fillStyle = grad;
        mobileCtx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
        mobileCtx.restore();
      }
      mobileSweepRaf = window.requestAnimationFrame(runMobileSweep);
    }

    if (isMobileOrTouch()) {
      mobileSweepRaf = window.requestAnimationFrame(runMobileSweep);
    }

    function onMove(clientX, clientY) {
      if (isMobileOrTouch()) return;
      if (typeof clientX !== 'number' || typeof clientY !== 'number') return;
      var rect = mainWrap.getBoundingClientRect();
      if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
        lastClientX = null;
        lastClientY = null;
        mainWrap.classList.remove('is-grid-active');
        return;
      }
      lastClientX = clientX;
      lastClientY = clientY;
      if (!rafId) rafId = window.requestAnimationFrame(applyPoint);
    }

    document.addEventListener('mousemove', function (e) {
      onMove(e.clientX, e.clientY);
    }, { passive: true });

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      onMove(e.clientX, e.clientY);
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
      if (isMobileOrTouch()) return;
      lastClientX = null;
      lastClientY = null;
      mainWrap.classList.remove('is-grid-active');
    });

    window.addEventListener('resize', function () {
      if (isMobileOrTouch() && !mobileSweepRaf) {
        mobileSweepRaf = window.requestAnimationFrame(runMobileSweep);
      }
    }, { passive: true });

    window.addEventListener('scroll', function () {
      if (lastClientX !== null && lastClientY !== null && !rafId) {
        rafId = window.requestAnimationFrame(applyPoint);
      }
    }, { passive: true });
  }

  window.CyNj4xTypeCommand = (function () {
    var timers = new WeakMap();
    var activeKeys = new WeakMap();
    var doneKeys = new WeakMap();

    return function typeCommand(el, text, opts) {
      if (!el) return;
      opts = opts || {};
      var prefix = opts.prefix || '';
      var cmd = String(text || '');
      var key = opts.key || (prefix + cmd);
      var speed = opts.speed || 22;

      if (!opts.force && (activeKeys.get(el) === key || doneKeys.get(el) === key)) return;

      var prevTimer = timers.get(el);
      if (prevTimer) {
        clearTimeout(prevTimer);
        timers.delete(el);
        activeKeys.delete(el);
      }
      doneKeys.delete(el);

      var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || !cmd) {
        el.textContent = prefix + cmd;
        doneKeys.set(el, key);
        return;
      }

      activeKeys.set(el, key);
      var idx = 0;
      el.textContent = prefix;

      function step() {
        idx++;
        el.textContent = prefix + cmd.slice(0, idx);
        if (idx < cmd.length) {
          timers.set(el, setTimeout(step, speed));
        } else {
          timers.delete(el);
          activeKeys.delete(el);
          doneKeys.set(el, key);
        }
      }

      timers.set(el, setTimeout(step, speed));
    };
  })();

  function initSmoothScroll() {
    if (window.__cynj4xSmoothScroll) return;
    window.__cynj4xSmoothScroll = true;

    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarse = window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (reduced || coarse) return;

    var activeStates = new Map();

    function getRootScroller() {
      return document.scrollingElement || document.documentElement;
    }

    function canScrollInDir(el, dy) {
      if (!el) return false;
      var maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll <= 1) return false;
      if (dy < 0) return el.scrollTop > 0.5;
      if (dy > 0) return el.scrollTop < maxScroll - 0.5;
      return false;
    }

    function findScrollTarget(startEl, dy) {
      var root = getRootScroller();
      var node = startEl && startEl.nodeType === 1 ? startEl : root;
      while (node && node !== document.body && node !== document.documentElement) {
        var st = window.getComputedStyle(node);
        var oy = st ? st.overflowY : '';
        if ((oy === 'auto' || oy === 'scroll') && canScrollInDir(node, dy)) {
          return node;
        }
        node = node.parentElement;
      }
      return canScrollInDir(root, dy) ? root : null;
    }

    function stopState(el) {
      var st = activeStates.get(el);
      if (!st) return;
      if (st.raf) window.cancelAnimationFrame(st.raf);
      el.style.scrollBehavior = st.prevBehavior || '';
      activeStates.delete(el);
    }

    function normalizeDelta(e) {
      var dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 34;
      else if (e.deltaMode === 2) dy *= window.innerHeight * 0.85;
      return dy;
    }

    function stepElement(el, now) {
      var st = activeStates.get(el);
      if (!st) return;
      var dt = Math.min(48, Math.max(4, now - st.lastTime));
      st.lastTime = now;

      var factor = 1 - Math.pow(1 - 0.26, dt / 16.67);
      var diff = st.target - st.current;

      if (Math.abs(diff) <= 0.6) {
        el.scrollTop = st.target;
        el.style.scrollBehavior = st.prevBehavior || '';
        activeStates.delete(el);
        return;
      }

      st.current += diff * factor;
      el.scrollTop = st.current;
      st.raf = window.requestAnimationFrame(function (ts) {
        stepElement(el, ts);
      });
    }

    window.addEventListener('wheel', function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      var dy = normalizeDelta(e);
      if (!dy || (e.deltaMode === 0 && Math.abs(dy) < 4)) return;

      var target = findScrollTarget(e.target, dy);
      if (!target) return;

      e.preventDefault();

      var maxScroll = Math.max(0, target.scrollHeight - target.clientHeight);
      var st = activeStates.get(target);
      if (!st) {
        st = {
          current: target.scrollTop,
          target: target.scrollTop,
          lastTime: performance.now(),
          raf: 0,
          prevBehavior: target.style.scrollBehavior
        };
        target.style.scrollBehavior = 'auto';
        activeStates.set(target, st);
      } else if (Math.abs(target.scrollTop - st.current) > 4) {
        st.current = target.scrollTop;
        st.target = target.scrollTop;
      }

      st.target = Math.max(0, Math.min(maxScroll, st.target + dy));
      if (!st.raf) {
        st.lastTime = performance.now();
        st.raf = window.requestAnimationFrame(function (ts) {
          stepElement(target, ts);
        });
      }
    }, { passive: false });

    function cancelAll() {
      Array.from(activeStates.keys()).forEach(stopState);
    }

    window.addEventListener('pointerdown', cancelAll, { passive: true });
    window.addEventListener('touchstart', cancelAll, { passive: true });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'PageUp' || e.key === 'PageDown' || e.key === 'Home' || e.key === 'End' || e.key === ' ') {
        cancelAll();
      }
    }, { passive: true });
  }

  function initAll() {
    initSidebarDrawer();
    initSearchViewToggle();
    initBackToTopBehavior();
    initImagePopups();
    initCyberGridHover();
    initSmoothScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
