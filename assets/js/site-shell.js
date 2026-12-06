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

  function initAll() {
    initSidebarDrawer();
    initSearchViewToggle();
    initBackToTopBehavior();
    initImagePopups();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
