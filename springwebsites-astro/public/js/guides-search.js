/*
 * Guide search for the static site. The old PHP site filtered /guides?q=...
 * on the server; this does the same in the browser: match the query against
 * "title category" (case-insensitive), then page the matches 6 at a time,
 * with the same counts, links, page title and "No guides found" state.
 */
(function () {
  var root = document.querySelector('[data-guides]');
  var dataEl = document.getElementById('guides-data');
  if (!root || !dataEl) return;

  var params = new URLSearchParams(window.location.search);
  var query = (params.get('q') || '').trim();
  var input = root.querySelector('input[name="q"]');
  if (input) input.value = query;
  if (query === '') return;

  var data = JSON.parse(dataEl.textContent);
  var q = query.toLowerCase();
  var matches = data.articles.filter(function (a) {
    return (a.title + ' ' + a.cat).toLowerCase().indexOf(q) !== -1;
  });
  var total = matches.length;
  var perPage = data.perPage;
  var pageCount = Math.max(1, Math.ceil(total / perPage));
  var page = Math.min(data.page, pageCount);
  var offset = (page - 1) * perPage;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c];
    });
  }
  function pageUrl(p) {
    return (p <= 1 ? '/springwebsites-astro/guides' : '/springwebsites-astro/guides/page/' + p) + '?q=' + encodeURIComponent(query);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  var pill = "border:1px solid rgba(17,24,39,.25);border-radius:999px;padding:10px 18px;font-family:'Instrument Sans',sans-serif;font-size:14px;font-weight:500;color:var(--c-heading)";

  var title = 'Guides: ' + query;
  if (page > 1) title += ', Page ' + page;
  document.title = title + ' | Spring Websites';

  var count = root.querySelector('[data-guides-count]');
  if (count) {
    count.innerHTML = esc(total) + ' guide' + (total === 1 ? '' : 's') + ' matching &ldquo;' + esc(query) +
      '&rdquo; &middot; <a href="/springwebsites-astro/guides" style="color:var(--c-link)">Show all</a>';
  }

  var html = '';
  if (total > 0) {
    html += '<div style="border-top:1px solid rgba(17,24,39,.12)">';
    matches.slice(offset, offset + perPage).forEach(function (a, i) {
      html += '<a href="/springwebsites-astro/guides/' + esc(a.slug) + '" class="guide-row hh5" style="border-bottom:1px solid rgba(17,24,39,.12);color:var(--c-heading)">' +
        '<span style="font-family:\'Space Grotesk\',sans-serif;font-weight:600;font-size:15px;color:var(--c-text-faint)">' + pad(offset + i + 1) + '</span>' +
        '<span style="font-family:\'Space Grotesk\',sans-serif;font-weight:600;font-size:clamp(19px,2vw,24px);letter-spacing:-0.01em;line-height:1.25">' + esc(a.title) + '</span>' +
        '<span style="font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--c-link);border:1px solid rgba(3,105,161,.35);border-radius:999px;padding:5px 12px;white-space:nowrap">' + esc(a.cat) + '</span>' +
        '<span style="font-size:14px;color:var(--c-text-muted)">' + esc(a.date) + ' &middot; ' + esc(a.mins) + ' min</span>' +
        '</a>';
    });
    html += '</div>';
    if (pageCount > 1) {
      html += '<nav aria-label="Guide pages" style="display:flex;justify-content:center;align-items:center;gap:10px;margin-top:36px;flex-wrap:wrap">';
      html += page > 1 ? '<a href="' + esc(pageUrl(page - 1)) + '" rel="prev" style="' + pill + '">&larr; Prev</a>'
                       : '<span style="' + pill + ';opacity:.35">&larr; Prev</span>';
      for (var p = 1; p <= pageCount; p++) {
        var active = p === page;
        html += '<a href="' + esc(pageUrl(p)) + '"' + (active ? ' aria-current="page"' : '') +
          ' style="display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:999px;border:1px solid rgba(17,24,39,.25);background:' +
          (active ? 'var(--c-deep)' : 'transparent') + ';color:' + (active ? 'var(--c-on-dark)' : 'var(--c-text)') +
          ";font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:15px\">" + p + '</a>';
      }
      html += page < pageCount ? '<a href="' + esc(pageUrl(page + 1)) + '" rel="next" style="' + pill + '">Next &rarr;</a>'
                               : '<span style="' + pill + ';opacity:.35">Next &rarr;</span>';
      html += '</nav>';
    }
  } else {
    html = '<div style="text-align:center;padding:64px 0;color:var(--c-text-muted);border-top:1px solid rgba(17,24,39,.12)">' +
      '<div style="font-family:\'Space Grotesk\',sans-serif;font-weight:600;font-size:22px;color:var(--c-heading);margin-bottom:8px">No guides found</div>' +
      '<div style="font-size:15px;margin-bottom:24px">Try a different search term, or browse all of them.</div>' +
      '<a href="/springwebsites-astro/guides" style="display:inline-flex;align-items:center;' + pill + '" class="hh3">Show all guides</a>' +
      '</div>';
  }
  var results = root.querySelector('[data-guides-results]');
  if (results) results.innerHTML = html;
})();
