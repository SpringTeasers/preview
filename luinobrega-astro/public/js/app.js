// Application JavaScript
'use strict';

document.addEventListener('DOMContentLoaded', function () {
    var refreshLayout = function (container) {
        // Isotope only re-lays out on width changes, so ask the instance directly.
        if (container && window.Isotope && typeof window.Isotope.data === 'function') {
            var iso = window.Isotope.data(container);
            if (iso && typeof iso.layout === 'function') {
                iso.layout();
            }
        }
        if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
            window.ScrollTrigger.refresh();
        }
    };

    /**
     * "Show more" toggles (mobile only; buttons are display:none >= 768px).
     * Toggles .is-expanded on the section and flips label + aria-expanded.
     */
    function bindExpander(buttonSel, sectionSel, openLabel, closedLabel, after) {
        var btn = document.querySelector(buttonSel);
        var section = document.querySelector(sectionSel);
        if (!btn || !section) return;
        btn.addEventListener('click', function () {
            var expanded = section.classList.toggle('is-expanded');
            btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
            btn.textContent = expanded ? openLabel : closedLabel;
            if (after) after();
            refreshLayout(section.querySelector('.isotope-container'));
            if (!expanded) {
                // Collapsing shortens the page; keep the toggle on screen instead of dropping into the next section.
                requestAnimationFrame(function () {
                    btn.scrollIntoView({ block: 'nearest' });
                });
            }
        });
    }

    bindExpander('.show-more-roles', '#resume', 'Show fewer roles', 'Show earlier roles');
    bindExpander('.show-more-projects', '#portfolio', 'Show fewer', 'Show all 7 projects');
    bindExpander('.show-more-testimonials', '#testimonials', 'Show fewer testimonials', 'Show more testimonials');

    /**
     * Portfolio: while a non-"All" filter is active, un-hide the extra cards so every match is reachable.
     * Capture phase so the class is set before main.js's Isotope click handler measures items.
     */
    var portfolio = document.getElementById('portfolio');
    if (portfolio) {
        portfolio.addEventListener('click', function (e) {
            var li = e.target.closest ? e.target.closest('.isotope-filters li') : null;
            if (!li) return;
            portfolio.classList.toggle('is-filtered', li.getAttribute('data-filter') !== '*');
            // Isotope arranges synchronously in main.js after this; re-measure after it ran.
            setTimeout(function () {
                refreshLayout(portfolio.querySelector('.isotope-container'));
                // main.js has toggled .filter-active by now; mirror it to aria-pressed.
                portfolio.querySelectorAll('.isotope-filters li').forEach(function (item) {
                    item.setAttribute('aria-pressed', item.classList.contains('filter-active') ? 'true' : 'false');
                });
            }, 0);
        }, true);

        // Filter chips are <li role="button">: Enter / Space activate them.
        portfolio.addEventListener('keydown', function (e) {
            if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
            var li = e.target.closest ? e.target.closest('.isotope-filters li') : null;
            if (!li) return;
            e.preventDefault();
            li.click();
        });
    }

    /**
     * Header toggle accessibility: keep aria-expanded / aria-label in sync with #header.header-show
     * (main.js toggles the class; nav-link clicks also close it, so observe the class itself).
     */
    var header = document.getElementById('header');
    var toggle = document.querySelector('.header-toggle');
    if (header && toggle) {
        var syncToggle = function () {
            var open = header.classList.contains('header-show');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        };
        new MutationObserver(syncToggle).observe(header, { attributes: true, attributeFilter: ['class'] });
        syncToggle();

        var scrim = document.querySelector('.nav-scrim');
        if (scrim) {
            scrim.addEventListener('click', function () {
                if (header.classList.contains('header-show')) toggle.click();
            });
        }

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && header.classList.contains('header-show')) {
                toggle.click();
                toggle.focus();
            }
        });
    }
});
