// Application JavaScript
//
// Behaviours ported from the original client-side component: portfolio card
// flip, the project-intake chat panel, and the contact form submit.
// Guide search and paging are server-side, so they need no JavaScript.
'use strict';

// Server endpoint for the project-intake chat. The original page called the
// artifact-host API (window.claude.complete), which does not exist off that
// host. Until a server-side proxy is wired up, the assistant answers with the
// fallback reply below instead of making a request that cannot succeed.
var CHAT_ENDPOINT = null;

var CHAT_GREETING = "Hi! I'm the Spring Websites assistant. I can answer questions about our " +
    'services, or put together a project brief for the team. What kind of business is this for?';
var CHAT_FALLBACK = "Sorry — I can't connect just now. You can reach us directly at " +
    "hello@springwebsites.com, or use the contact form, and we'll reply within one business day.";

document.addEventListener('DOMContentLoaded', function () {
    initNav();
    initPortfolioFlip();
    initChat();
    initContactForm();
});

// ---------------------------------------------------------------------- nav

// The menu is a dropdown below 900px and a normal inline row above it, where
// the toggle is display:none. Keep this width in step with the 900px nav block
// in style.css. The open class is cleared on resize so a menu left open on a
// phone does not leak styling into the desktop layout.
function initNav() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var menu = document.querySelector('[data-nav-menu]');
    if (!toggle || !menu) return;

    var desktop = window.matchMedia('(min-width: 900px)');

    function setOpen(open) {
        menu.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        setOpen(!menu.classList.contains('is-open'));
    });

    // Following a link (including an on-page #anchor), or opening the chat
    // panel from the menu, should close the menu behind it. These listeners sit
    // on the same elements as the chat handler, so its stopPropagation on the
    // event does not suppress them.
    menu.querySelectorAll('a, button').forEach(function (item) {
        item.addEventListener('click', function () { setOpen(false); });
    });

    document.addEventListener('click', function (e) {
        if (!menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setOpen(false);
    });
    desktop.addEventListener('change', function (e) {
        if (e.matches) setOpen(false);
    });
}

// ---------------------------------------------------------------- portfolio

function initPortfolioFlip() {
    var cards = document.querySelectorAll('[data-flip-card]');
    if (!cards.length) return;

    function reset() {
        cards.forEach(function (card) {
            card.querySelector('[data-flip-inner]').style.transform = 'rotateY(0deg)';
        });
    }

    cards.forEach(function (card) {
        card.addEventListener('click', function (e) {
            e.stopPropagation();
            var inner = card.querySelector('[data-flip-inner]');
            var flipped = inner.style.transform === 'rotateY(180deg)';
            reset();
            if (!flipped) inner.style.transform = 'rotateY(180deg)';
        });
    });

    // Clicking anywhere else flips every card back.
    document.addEventListener('click', reset);
}

// --------------------------------------------------------------------- chat

function initChat() {
    var panel = document.querySelector('[data-chat-panel]');
    var overlay = document.querySelector('[data-chat-overlay]');
    if (!panel || !overlay) return;

    var list = panel.querySelector('[data-chat-messages]');
    var thinking = panel.querySelector('[data-chat-thinking]');
    var input = panel.querySelector('[data-chat-input]');
    var sendBtn = panel.querySelector('[data-chat-send]');
    var history = [];
    var busy = false;

    function open() {
        panel.hidden = false;
        overlay.hidden = false;
        if (!history.length) addMessage('assistant', CHAT_GREETING);
        input.focus();
    }

    function close() {
        panel.hidden = true;
        overlay.hidden = true;
    }

    function addMessage(role, text) {
        history.push({ role: role, text: text });
        var isUser = role === 'user';
        var el = document.createElement('div');
        el.textContent = text;
        el.style.cssText = 'align-self:' + (isUser ? 'flex-end' : 'flex-start') +
            ';max-width:85%;background:' + (isUser ? 'var(--c-deep)' : 'var(--c-card)') +
            ';color:' + (isUser ? 'var(--c-on-dark)' : 'var(--c-heading)') +
            ';border:1px solid ' + (isUser ? 'var(--c-deep)' : 'var(--c-border)') +
            ';border-radius:14px;padding:12px 16px;font-size:14.5px;line-height:1.55;white-space:pre-wrap';
        list.appendChild(el);
        list.scrollTop = list.scrollHeight;
    }

    function send() {
        var text = input.value.trim();
        if (!text || busy) return;

        addMessage('user', text);
        input.value = '';
        busy = true;
        thinking.hidden = false;
        list.scrollTop = list.scrollHeight;

        reply(text)
            .catch(function () { return CHAT_FALLBACK; })
            .then(function (answer) {
                thinking.hidden = true;
                busy = false;
                addMessage('assistant', answer);
            });
    }

    function reply(text) {
        if (!CHAT_ENDPOINT) {
            return Promise.resolve(CHAT_FALLBACK);
        }
        return fetch(CHAT_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages: history.map(function (m) { return { role: m.role, content: m.text }; })
            })
        }).then(function (res) {
            if (!res.ok) throw new Error('chat request failed');
            return res.json();
        }).then(function (data) {
            return data.reply || CHAT_FALLBACK;
        });
    }

    document.querySelectorAll('[data-chat-open]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            open();
        });
    });
    panel.querySelectorAll('[data-chat-close]').forEach(function (btn) {
        btn.addEventListener('click', close);
    });
    overlay.addEventListener('click', close);
    panel.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !panel.hidden) close();
    });

    sendBtn.addEventListener('click', send);
    input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            send();
        }
    });
}

// ------------------------------------------------------------- contact form

function initContactForm() {
    var form = document.querySelector('[data-contact-form]');
    if (!form) return;

    var GENERIC_ERROR = 'Something went wrong. Please try again.';

    var success = document.querySelector('[data-contact-success]');
    var errorPanel = document.querySelector('[data-contact-error]');
    var errorMessage = document.querySelector('[data-contact-error-message]');
    var retry = document.querySelector('[data-contact-retry]');
    var reset = document.querySelector('[data-contact-reset]');
    var button = form.querySelector('button[type="submit"]');
    var buttonLabel = button.textContent;

    function done() {
        button.disabled = false;
        button.textContent = buttonLabel;
    }

    // The form is only hidden, never cleared, so "Try again" brings back
    // exactly what the visitor typed.
    function showError(message) {
        errorMessage.textContent = message || GENERIC_ERROR;
        form.hidden = true;
        errorPanel.hidden = false;
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!form.reportValidity()) return;

        button.disabled = true;
        button.textContent = 'Sending…';

        fetch('/contact.php', {
            method: 'POST',
            body: new URLSearchParams(new FormData(form)),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        })
            .then(function (res) {
                // 422 and 502 still carry a JSON body with a readable message.
                return res.json().catch(function () { return {}; }).then(function (data) {
                    if (res.ok && data.status === 'success') {
                        form.hidden = true;
                        success.hidden = false;
                    } else {
                        showError(data.message);
                    }
                });
            })
            .catch(function () {
                showError(GENERIC_ERROR);
            })
            .then(done);
    });

    retry.addEventListener('click', function () {
        errorPanel.hidden = true;
        form.hidden = false;
        var first = form.querySelector('input:not([name="website"]), textarea');
        if (first) first.focus();
    });

    if (reset) {
        reset.addEventListener('click', function () {
            form.reset();
            form.hidden = false;
            success.hidden = true;
        });
    }
}
