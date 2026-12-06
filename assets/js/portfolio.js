(function () {
  function initPortfolio() {
    var root = document.querySelector('.wp-root');
    if (!root) return;

    var tabButtons = Array.prototype.slice.call(root.querySelectorAll('[data-wp-tab]'));
    var tabPanels = Array.prototype.slice.call(root.querySelectorAll('[data-wp-panel]'));
    var validTabs = tabButtons.map(function (btn) { return btn.getAttribute('data-wp-tab'); });

    function activateTab(tabName, updateHash) {
      if (validTabs.indexOf(tabName) === -1) tabName = validTabs[0] || 'overview';

      tabButtons.forEach(function (btn) {
        var isMatch = btn.getAttribute('data-wp-tab') === tabName;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        btn.setAttribute('tabindex', isMatch ? '0' : '-1');
      });

      tabPanels.forEach(function (panel) {
        var isMatch = panel.getAttribute('data-wp-panel') === tabName;
        panel.classList.toggle('is-active', isMatch);
        panel.hidden = !isMatch;
      });

      if (updateHash && window.history && window.history.replaceState) {
        var nextHash = tabName === 'overview' ? window.location.pathname : '#' + tabName;
        window.history.replaceState(null, '', nextHash);
      }
    }

    tabButtons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        activateTab(btn.getAttribute('data-wp-tab'), true);
      });

      btn.addEventListener('keydown', function (e) {
        var nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabButtons.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabButtons.length - 1;

        if (nextIdx !== -1) {
          e.preventDefault();
          tabButtons[nextIdx].focus();
          activateTab(tabButtons[nextIdx].getAttribute('data-wp-tab'), true);
        }
      });
    });

    root.querySelectorAll('[data-wp-jump]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        var targetTab = el.getAttribute('data-wp-jump');
        if (!targetTab) return;
        e.preventDefault();
        activateTab(targetTab, true);
        var tabBar = root.querySelector('.wp-tablist');
        if (tabBar && typeof tabBar.scrollIntoView === 'function') {
          tabBar.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });

    // Expandable timeline role details
    var toggleAllBtn = root.querySelector('[data-wp-expand-all]');
    var tlToggles = Array.prototype.slice.call(root.querySelectorAll('[data-wp-tl-toggle]'));

    function syncExpandAllLabel() {
      if (!toggleAllBtn || !tlToggles.length) return;
      var anyCollapsed = tlToggles.some(function (btn) {
        return btn.getAttribute('aria-expanded') !== 'true';
      });
      toggleAllBtn.textContent = anyCollapsed ? 'Expand all roles' : 'Collapse details';
    }

    tlToggles.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.wp-tl-card');
        if (!card) return;
        var body = card.querySelector('.wp-tl-body');
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        var nextState = !expanded;
        btn.setAttribute('aria-expanded', nextState ? 'true' : 'false');
        card.classList.toggle('is-open', nextState);
        if (body) body.hidden = !nextState;
        syncExpandAllLabel();
      });
    });

    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', function () {
        var anyCollapsed = tlToggles.some(function (btn) {
          return btn.getAttribute('aria-expanded') !== 'true';
        });
        tlToggles.forEach(function (btn) {
          var card = btn.closest('.wp-tl-card');
          var body = card ? card.querySelector('.wp-tl-body') : null;
          btn.setAttribute('aria-expanded', anyCollapsed ? 'true' : 'false');
          if (card) card.classList.toggle('is-open', anyCollapsed);
          if (body) body.hidden = !anyCollapsed;
        });
        syncExpandAllLabel();
      });
      syncExpandAllLabel();
    }

    var hashTab = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    if (hashTab && validTabs.indexOf(hashTab) !== -1) {
      activateTab(hashTab, false);
    } else {
      activateTab(validTabs[0] || 'overview', false);
    }
  }

  if (document.readyState !== 'loading') initPortfolio();
  else document.addEventListener('DOMContentLoaded', initPortfolio);
})();
