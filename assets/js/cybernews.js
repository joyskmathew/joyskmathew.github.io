(function () {
  'use strict';

  var PAGE_SIZE = 24;

  function readPayload() {
    var el = document.getElementById('cybernews-data');
    if (!el) return { items: [], updated_at: '', sources_active: 0, sources_configured: 0 };
    try {
      return JSON.parse(el.textContent || '{}');
    } catch (e) {
      return { items: [], updated_at: '', sources_active: 0, sources_configured: 0 };
    }
  }

  function safeHttpUrl(url) {
    try {
      var parsed = new URL(String(url || '').trim(), window.location.origin);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
    } catch (e) {}
    return '';
  }

  function formatRelativeAndAbs(isoStr, ts) {
    if (!isoStr && !ts) return { label: 'Recent', title: '' };
    var date = ts ? new Date(ts * 1000) : new Date(isoStr);
    if (isNaN(date.getTime())) return { label: String(isoStr || 'Recent'), title: '' };

    var abs = date.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    var diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
    var rel;
    if (diffSec < 60) rel = 'just now';
    else if (diffSec < 3600) rel = Math.floor(diffSec / 60) + 'm ago';
    else if (diffSec < 86400) rel = Math.floor(diffSec / 3600) + 'h ago';
    else if (diffSec < 604800) rel = Math.floor(diffSec / 86400) + 'd ago';
    else rel = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

    return { label: rel, title: abs };
  }

  function init() {
    var root = document.getElementById('cybernews-app');
    if (!root) return;

    var payload = readPayload();
    var allItems = Array.isArray(payload.items) ? payload.items : [];

    var gridEl = document.getElementById('cn-grid');
    var emptyEl = document.getElementById('cn-empty');
    var searchInput = document.getElementById('cn-search-input');
    var searchClear = document.getElementById('cn-search-clear');
    var sourceSelect = document.getElementById('cn-source-select');
    var catPillsEl = document.getElementById('cn-cat-pills');
    var loadMoreWrap = document.getElementById('cn-load-more-wrap');
    var loadMoreBtn = document.getElementById('cn-load-more');
    var loadMoreLabel = document.getElementById('cn-load-more-label');
    var statusText = document.getElementById('cn-status-text');
    var updatedTimeEl = document.getElementById('cn-updated-time');
    var resetBtn = document.getElementById('cn-reset-btn');

    if (updatedTimeEl && payload.updated_at) {
      var updFmt = formatRelativeAndAbs(payload.updated_at, 0);
      updatedTimeEl.textContent = updFmt.title || payload.updated_at;
    }

    var state = {
      query: '',
      category: '',
      source: '',
      visibleCount: PAGE_SIZE
    };

    // Build category counts
    var catCounts = {};
    var srcCounts = {};
    allItems.forEach(function (item) {
      var c = item.category || 'General Security';
      var s = item.source || 'Unknown';
      catCounts[c] = (catCounts[c] || 0) + 1;
      srcCounts[s] = (srcCounts[s] || 0) + 1;
    });

    if (catPillsEl) {
      catPillsEl.innerHTML = '';
      var cats = [{ name: 'All', value: '', count: allItems.length }];
      Object.keys(catCounts)
        .sort(function (a, b) { return a.localeCompare(b); })
        .forEach(function (c) {
          cats.push({ name: c, value: c, count: catCounts[c] });
        });

      cats.forEach(function (c, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cn-cat-pill' + (idx === 0 ? ' is-active' : '');
        btn.setAttribute('data-cn-cat', c.value);
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');

        var labelSpan = document.createElement('span');
        labelSpan.textContent = c.name;
        var countSpan = document.createElement('span');
        countSpan.className = 'cn-cat-count';
        countSpan.textContent = '[' + c.count + ']';

        btn.appendChild(labelSpan);
        btn.appendChild(countSpan);
        btn.addEventListener('click', function () {
          state.category = c.value;
          state.visibleCount = PAGE_SIZE;
          Array.prototype.forEach.call(catPillsEl.querySelectorAll('.cn-cat-pill'), function (p) {
            var active = p === btn;
            p.classList.toggle('is-active', active);
            p.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          render();
        });
        catPillsEl.appendChild(btn);
      });
    }

    if (sourceSelect) {
      var sortedSources = Object.keys(srcCounts).sort(function (a, b) {
        return a.localeCompare(b, undefined, { sensitivity: 'base' });
      });
      sourceSelect.innerHTML = '';
      var allOpt = document.createElement('option');
      allOpt.value = '';
      allOpt.textContent = 'All Sources (' + sortedSources.length + ')';
      sourceSelect.appendChild(allOpt);

      sortedSources.forEach(function (src) {
        var opt = document.createElement('option');
        opt.value = src;
        opt.textContent = src + ' (' + srcCounts[src] + ')';
        sourceSelect.appendChild(opt);
      });

      sourceSelect.addEventListener('change', function () {
        state.source = sourceSelect.value || '';
        state.visibleCount = PAGE_SIZE;
        render();
      });
    }

    function getFiltered() {
      var q = state.query.trim().toLowerCase();
      return allItems.filter(function (item) {
        if (state.category && (item.category || 'General Security') !== state.category) return false;
        if (state.source && (item.source || '') !== state.source) return false;
        if (q) {
          var hay = ((item.title || '') + ' ' + (item.summary || '') + ' ' + (item.source || '') + ' ' + (item.category || '')).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });
    }

    function buildCard(item) {
      var href = safeHttpUrl(item.url);
      var card = document.createElement('article');
      card.className = 'cn-card';

      var body = document.createElement('div');

      var top = document.createElement('div');
      top.className = 'cn-card-top';

      var srcBadge = document.createElement('span');
      srcBadge.className = 'cn-card-source';
      var srcIcon = document.createElement('i');
      srcIcon.className = 'fas fa-rss';
      srcIcon.setAttribute('aria-hidden', 'true');
      srcBadge.appendChild(srcIcon);
      srcBadge.appendChild(document.createTextNode(item.source || 'Feed'));

      var catBadge = document.createElement('span');
      catBadge.className = 'cn-card-cat';
      catBadge.textContent = item.category || 'General Security';

      top.appendChild(srcBadge);
      top.appendChild(catBadge);
      body.appendChild(top);

      var titleEl = document.createElement('h2');
      titleEl.className = 'cn-card-title';
      if (href) {
        var titleLink = document.createElement('a');
        titleLink.href = href;
        titleLink.target = '_blank';
        titleLink.rel = 'noopener noreferrer';
        titleLink.textContent = item.title || 'Untitled';
        titleEl.appendChild(titleLink);
      } else {
        titleEl.textContent = item.title || 'Untitled';
      }
      body.appendChild(titleEl);

      if (item.summary) {
        var summaryEl = document.createElement('p');
        summaryEl.className = 'cn-card-summary';
        summaryEl.textContent = item.summary;
        body.appendChild(summaryEl);
      }

      card.appendChild(body);

      var foot = document.createElement('div');
      foot.className = 'cn-card-foot';

      var fmtDate = formatRelativeAndAbs(item.published_at, item.published_ts);
      var dateEl = document.createElement('span');
      dateEl.className = 'cn-card-date';
      if (fmtDate.title) dateEl.title = fmtDate.title;
      var calIcon = document.createElement('i');
      calIcon.className = 'far fa-calendar-alt';
      calIcon.setAttribute('aria-hidden', 'true');
      dateEl.appendChild(calIcon);
      dateEl.appendChild(document.createTextNode(fmtDate.label));
      foot.appendChild(dateEl);

      if (href) {
        var readLink = document.createElement('a');
        readLink.className = 'cn-read-btn';
        readLink.href = href;
        readLink.target = '_blank';
        readLink.rel = 'noopener noreferrer';
        readLink.appendChild(document.createTextNode('Read article'));
        var extIcon = document.createElement('i');
        extIcon.className = 'fas fa-arrow-up-right-from-square';
        extIcon.setAttribute('aria-hidden', 'true');
        readLink.appendChild(extIcon);
        foot.appendChild(readLink);
      }

      card.appendChild(foot);
      return card;
    }

    function render() {
      var filtered = getFiltered();
      var shown = filtered.slice(0, state.visibleCount);

      if (gridEl) {
        gridEl.innerHTML = '';
        var frag = document.createDocumentFragment();
        shown.forEach(function (item) {
          frag.appendChild(buildCard(item));
        });
        gridEl.appendChild(frag);
      }

      if (emptyEl) {
        emptyEl.hidden = filtered.length > 0;
      }

      if (loadMoreWrap && loadMoreLabel) {
        var remaining = Math.max(0, filtered.length - shown.length);
        loadMoreWrap.hidden = remaining === 0;
        if (remaining > 0) {
          loadMoreLabel.textContent = 'Load more (' + remaining + ' remaining)';
        }
      }

      if (statusText) {
        var active = payload.sources_active || 0;
        var configured = payload.sources_configured || 0;
        statusText.textContent = active + '/' + configured + ' feeds · ' + filtered.length + ' articles';
      }
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.query = searchInput.value || '';
        state.visibleCount = PAGE_SIZE;
        if (searchClear) searchClear.hidden = !state.query;
        render();
      });
    }

    if (searchClear) {
      searchClear.addEventListener('click', function () {
        state.query = '';
        state.visibleCount = PAGE_SIZE;
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        searchClear.hidden = true;
        render();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.query = '';
        state.category = '';
        state.source = '';
        state.visibleCount = PAGE_SIZE;
        if (searchInput) searchInput.value = '';
        if (searchClear) searchClear.hidden = true;
        if (sourceSelect) sourceSelect.value = '';
        if (catPillsEl) {
          Array.prototype.forEach.call(catPillsEl.querySelectorAll('.cn-cat-pill'), function (p, idx) {
            p.classList.toggle('is-active', idx === 0);
            p.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
          });
        }
        render();
      });
    }

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', function () {
        state.visibleCount += PAGE_SIZE;
        render();
      });
    }

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
