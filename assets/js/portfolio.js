(function () {
  function initTerminalPortfolio() {
    var root = document.querySelector('.tp-root');
    if (!root) return;

    var tabButtons = Array.prototype.slice.call(root.querySelectorAll('[data-tp-tab]'));
    var tabPanels = Array.prototype.slice.call(root.querySelectorAll('[data-tp-panel]'));
    var validTabs = tabButtons.map(function (btn) { return btn.getAttribute('data-tp-tab'); });

    var winTitle = root.querySelector('.tp-win-title');

    function updateWindowCommand(tabBtn) {
      if (!tabBtn) return;
      var cmdText = tabBtn.getAttribute('data-tp-cmd') || 'whoami';
      if (winTitle) {
        if (window.CyNj4xTypeCommand) {
          window.CyNj4xTypeCommand(winTitle, cmdText, { prefix: '0xCyNj4X@CyberSec:~$ ', key: 'win:' + cmdText });
        } else {
          winTitle.textContent = '0xCyNj4X@CyberSec:~$ ' + cmdText;
        }
      }
      var tabName = tabBtn.getAttribute('data-tp-tab');
      if (tabName === 'overview' && window.CyNj4xTypeCommand) {
        root.querySelectorAll('#tp-panel-overview .tp-cmd-line span:nth-child(2)').forEach(function (cmdSpan) {
          var txt = (cmdSpan.getAttribute('data-tp-raw') || cmdSpan.textContent || '').trim();
          if (!txt) return;
          cmdSpan.setAttribute('data-tp-raw', txt);
          window.CyNj4xTypeCommand(cmdSpan, txt, { key: 'ov:' + txt });
        });
      }
    }

    function activateTab(tabName, updateHash) {
      if (validTabs.indexOf(tabName) === -1) tabName = validTabs[0] || 'overview';

      var activeBtn = null;
      tabButtons.forEach(function (btn) {
        var isMatch = btn.getAttribute('data-tp-tab') === tabName;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        btn.setAttribute('tabindex', isMatch ? '0' : '-1');
        if (isMatch) activeBtn = btn;
      });

      tabPanels.forEach(function (panel) {
        var isMatch = panel.getAttribute('data-tp-panel') === tabName;
        panel.classList.toggle('is-active', isMatch);
        panel.hidden = !isMatch;
      });

      if (activeBtn) updateWindowCommand(activeBtn);

      if (updateHash && window.history && window.history.replaceState) {
        var nextHash = tabName === 'overview' ? window.location.pathname : '#' + tabName;
        window.history.replaceState(null, '', nextHash);
      }

      // Sync deck states inside newly shown panel
      var activePanel = root.querySelector('[data-tp-panel="' + tabName + '"]');
      if (activePanel) {
        activePanel.querySelectorAll('[data-tp-deck]').forEach(function (deck) {
          if (typeof deck._syncDeck === 'function') deck._syncDeck();
        });
      }
    }

    tabButtons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        activateTab(btn.getAttribute('data-tp-tab'), true);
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
          activateTab(tabButtons[nextIdx].getAttribute('data-tp-tab'), true);
        }
      });
    });

    root.querySelectorAll('[data-tp-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-tp-jump');
        if (target) activateTab(target, true);
      });
    });

    // Interactive Master-Detail Vertical Timelines (Experience & Education)
    root.querySelectorAll('[data-tp-timeline]').forEach(function (tl) {
      var items = Array.prototype.slice.call(tl.querySelectorAll('[data-tp-tl-item]'));
      var details = Array.prototype.slice.call(tl.querySelectorAll('[data-tp-tl-detail]'));

      function selectEntry(idxStr) {
        items.forEach(function (item) {
          var isMatch = item.getAttribute('data-tp-tl-item') === idxStr;
          item.classList.toggle('is-active', isMatch);
          item.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });
        details.forEach(function (detail) {
          var isMatch = detail.getAttribute('data-tp-tl-detail') === idxStr;
          detail.classList.toggle('is-active', isMatch);
          detail.hidden = !isMatch;
        });
      }

      items.forEach(function (item, idx) {
        item.addEventListener('click', function () {
          selectEntry(item.getAttribute('data-tp-tl-item'));
        });

        item.addEventListener('keydown', function (e) {
          var nextIdx = -1;
          if (e.key === 'ArrowDown') nextIdx = (idx + 1) % items.length;
          else if (e.key === 'ArrowUp') nextIdx = (idx - 1 + items.length) % items.length;
          if (nextIdx !== -1) {
            e.preventDefault();
            items[nextIdx].focus();
            selectEntry(items[nextIdx].getAttribute('data-tp-tl-item'));
          }
        });
      });
    });

    // Pointer spotlight + touch shimmer for Education cards
    root.querySelectorAll('[data-tp-shimmer-card]').forEach(function (card) {
      var touchTimer = null;

      function updateCoords(clientX, clientY) {
        if (typeof clientX !== 'number' || typeof clientY !== 'number') return;
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (clientX - rect.left) + 'px');
        card.style.setProperty('--my', (clientY - rect.top) + 'px');
      }

      card.addEventListener('mousemove', function (e) {
        updateCoords(e.clientX, e.clientY);
      }, { passive: true });

      card.addEventListener('pointerdown', function (e) {
        updateCoords(e.clientX, e.clientY);
        if (e.pointerType && e.pointerType !== 'mouse') {
          if (touchTimer) clearTimeout(touchTimer);
          card.classList.add('is-touch-active');
          touchTimer = setTimeout(function () {
            card.classList.remove('is-touch-active');
            touchTimer = null;
          }, 900);
        }
      }, { passive: true });
    });

    // Single-Card Stack Carousel (Projects)
    root.querySelectorAll('[data-tp-proj-carousel]').forEach(function (carousel) {
      var cards = Array.prototype.slice.call(carousel.querySelectorAll('[data-tp-proj-card]'));
      var dots = Array.prototype.slice.call(carousel.querySelectorAll('[data-tp-proj-dot]'));
      var prevBtn = carousel.querySelector('[data-tp-proj-prev]');
      var nextBtn = carousel.querySelector('[data-tp-proj-next]');
      if (!cards.length) return;

      var activeIdx = 0;

      function showProject(nextIdx, dirClass) {
        activeIdx = (nextIdx + cards.length) % cards.length;
        cards.forEach(function (card, idx) {
          var isMatch = idx === activeIdx;
          card.hidden = !isMatch;
          card.classList.remove('is-active', 'is-enter-top', 'is-enter-bottom');
          if (isMatch) {
            card.classList.add('is-active');
            if (dirClass) {
              void card.offsetWidth;
              card.classList.add(dirClass);
            }
          }
        });
        dots.forEach(function (dot, idx) {
          var isMatch = idx === activeIdx;
          dot.classList.toggle('is-active', isMatch);
          dot.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          showProject(activeIdx - 1, 'is-enter-top');
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          showProject(activeIdx + 1, 'is-enter-bottom');
        });
      }

      dots.forEach(function (dot, idx) {
        dot.addEventListener('click', function () {
          if (idx === activeIdx) return;
          showProject(idx, idx > activeIdx ? 'is-enter-bottom' : 'is-enter-top');
        });
      });

      if (cards.length <= 1) {
        if (prevBtn) prevBtn.hidden = true;
        if (nextBtn) nextBtn.hidden = true;
      }
    });

    // Horizontal Scrollable Card Decks
    root.querySelectorAll('[data-tp-deck]').forEach(function (deck) {
      var track = deck.querySelector('[data-tp-track]');
      var prevBtn = deck.querySelector('[data-tp-prev]');
      var nextBtn = deck.querySelector('[data-tp-next]');
      var counterEl = deck.querySelector('[data-tp-counter]');
      var jumpChips = Array.prototype.slice.call(deck.querySelectorAll('[data-tp-card-index]'));
      var filterChips = Array.prototype.slice.call(deck.querySelectorAll('[data-tp-filter]'));

      if (!track) return;

      function getVisibleCards() {
        return Array.prototype.slice.call(track.querySelectorAll('[data-tp-card]')).filter(function (c) {
          return !c.hidden;
        });
      }

      function getActiveCardIndex(cards) {
        if (!cards.length) return 0;
        var scrollLeft = track.scrollLeft;
        var closestIdx = 0;
        var minDist = Infinity;
        cards.forEach(function (card, idx) {
          var dist = Math.abs(card.offsetLeft - track.offsetLeft - scrollLeft);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = idx;
          }
        });
        return closestIdx;
      }

      function syncDeckUI() {
        var cards = getVisibleCards();
        var activeIdx = getActiveCardIndex(cards);
        var maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

        if (counterEl) {
          counterEl.textContent = (cards.length ? (activeIdx + 1) : 0) + ' / ' + cards.length;
        }
        if (prevBtn) prevBtn.disabled = track.scrollLeft <= 4;
        if (nextBtn) nextBtn.disabled = maxScroll <= 4 || track.scrollLeft >= maxScroll - 4;

        jumpChips.forEach(function (chip) {
          var ci = parseInt(chip.getAttribute('data-tp-card-index'), 10);
          chip.classList.toggle('is-active', ci === activeIdx);
        });
      }

      function scrollToCardIndex(idx) {
        var cards = getVisibleCards();
        if (!cards.length) return;
        var clamped = Math.max(0, Math.min(cards.length - 1, idx));
        var targetLeft = cards[clamped].offsetLeft - track.offsetLeft;
        track.scrollTo({ left: targetLeft, behavior: 'smooth' });
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          var cards = getVisibleCards();
          var cur = getActiveCardIndex(cards);
          scrollToCardIndex(cur - 1);
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          var cards = getVisibleCards();
          var cur = getActiveCardIndex(cards);
          scrollToCardIndex(cur + 1);
        });
      }

      jumpChips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          var ci = parseInt(chip.getAttribute('data-tp-card-index'), 10);
          if (!isNaN(ci)) scrollToCardIndex(ci);
        });
      });

      filterChips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          var kind = chip.getAttribute('data-tp-filter');
          filterChips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
          track.querySelectorAll('[data-tp-card]').forEach(function (card) {
            var match = kind === 'all' || card.getAttribute('data-tp-kind') === kind;
            card.hidden = !match;
          });
          track.scrollLeft = 0;
          syncDeckUI();
        });
      });

      // Vertical wheel scrolls card deck horizontally when card content is not scrolling vertically
      track.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        if (track.scrollWidth <= track.clientWidth) return;
        var hoveredCard = e.target && e.target.closest ? e.target.closest('[data-tp-card]') : null;
        if (hoveredCard && hoveredCard.scrollHeight > hoveredCard.clientHeight + 2) {
          var atTop = hoveredCard.scrollTop <= 0 && e.deltaY < 0;
          var atBot = hoveredCard.scrollTop + hoveredCard.clientHeight >= hoveredCard.scrollHeight - 2 && e.deltaY > 0;
          if (!atTop && !atBot) return;
        }
        track.scrollLeft += e.deltaY;
        e.preventDefault();
      }, { passive: false });

      track.addEventListener('scroll', syncDeckUI, { passive: true });
      window.addEventListener('resize', syncDeckUI, { passive: true });
      deck._syncDeck = syncDeckUI;
      syncDeckUI();
    });

    // Re-apply command after sidebar-dashboard.js initializes breadcrumb on load
    var hashTab = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    var initialTab = (hashTab && validTabs.indexOf(hashTab) !== -1) ? hashTab : (validTabs[0] || 'overview');
    activateTab(initialTab, false);

    window.addEventListener('load', function () {
      var active = root.querySelector('[data-tp-tab].is-active');
      if (active) updateWindowCommand(active);
    });
  }

  if (document.readyState !== 'loading') initTerminalPortfolio();
  else document.addEventListener('DOMContentLoaded', initTerminalPortfolio);
})();
