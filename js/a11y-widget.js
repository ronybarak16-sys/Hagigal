/**
 * חגיגל — Accessibility settings panel (popup).
 * Works on every page: expects a trigger button #a11y-toggle and
 * js/a11y-prefs.js loaded in <head>.
 */
(function (global) {
  'use strict';

  const Prefs = global.HagigalA11yPrefs;
  if (!Prefs) return;

  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const TOGGLES = [
    { key: 'highContrast', label: 'ניגודיות גבוהה', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"></path></svg>' },
    { key: 'highlightLinks', label: 'הדגשת קישורים', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"></path><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"></path></svg>' },
    { key: 'readableFont', label: 'גופן קריא', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 20 10 4h1l6 16"></path><path d="M6.5 14h8"></path><path d="M17 20h4"></path></svg>' },
    { key: 'noAnimations', label: 'עצירת אנימציות', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><path d="M10 9v6M14 9v6"></path></svg>' },
  ];

  function buildPanel() {
    const panel = document.createElement('div');
    panel.id = 'a11y-panel';
    panel.className = 'a11y-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'a11y-panel-title');
    panel.hidden = true;

    const toggleButtons = TOGGLES.map(
      (t) => `
        <button type="button" class="a11y-panel__toggle" data-a11y-toggle="${t.key}" aria-pressed="false">
          <span class="a11y-panel__toggle-icon" aria-hidden="true">${t.icon}</span>
          <span>${t.label}</span>
        </button>`
    ).join('');

    panel.innerHTML = `
      <div class="a11y-panel__head">
        <h2 id="a11y-panel-title" class="a11y-panel__title">הגדרות נגישות</h2>
        <button type="button" class="a11y-panel__close" data-a11y-close aria-label="סגירת הגדרות נגישות">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true" focusable="false">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <div class="a11y-panel__section" role="group" aria-labelledby="a11y-font-label">
        <span id="a11y-font-label" class="a11y-panel__label">גודל טקסט</span>
        <div class="a11y-panel__stepper">
          <button type="button" class="a11y-panel__step" data-a11y-font="-1" aria-label="הקטנת גודל הטקסט">−</button>
          <output class="a11y-panel__value" data-a11y-font-value aria-live="polite">100%</output>
          <button type="button" class="a11y-panel__step" data-a11y-font="1" aria-label="הגדלת גודל הטקסט">+</button>
        </div>
      </div>

      <div class="a11y-panel__grid">${toggleButtons}</div>

      <button type="button" class="a11y-panel__reset" data-a11y-reset>איפוס הגדרות</button>

      <a class="a11y-panel__statement" href="accessibility.html">הצהרת נגישות</a>
    `;
    return panel;
  }

  function init() {
    const trigger = document.getElementById('a11y-toggle');
    if (!trigger) return;

    const panel = buildPanel();
    document.body.appendChild(panel);

    trigger.setAttribute('aria-controls', panel.id);
    trigger.setAttribute('aria-expanded', 'false');

    let settings = Prefs.load();

    const fontValueEl = panel.querySelector('[data-a11y-font-value]');
    const fontDownBtn = panel.querySelector('[data-a11y-font="-1"]');
    const fontUpBtn = panel.querySelector('[data-a11y-font="1"]');

    function render() {
      fontValueEl.textContent = `${settings.fontScale}%`;
      // aria-disabled (not disabled) keeps focus on the button at the range limits.
      fontDownBtn.setAttribute('aria-disabled', String(settings.fontScale <= Prefs.FONT_MIN));
      fontUpBtn.setAttribute('aria-disabled', String(settings.fontScale >= Prefs.FONT_MAX));
      panel.querySelectorAll('[data-a11y-toggle]').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(Boolean(settings[btn.getAttribute('data-a11y-toggle')])));
      });
    }

    function commit() {
      Prefs.apply(settings);
      Prefs.save(settings);
      render();
      document.dispatchEvent(new CustomEvent('hagigal:a11y-change', { detail: { ...settings } }));
    }

    panel.addEventListener('click', (event) => {
      const fontBtn = event.target.closest('[data-a11y-font]');
      if (fontBtn) {
        if (fontBtn.getAttribute('aria-disabled') === 'true') return;
        const dir = Number(fontBtn.getAttribute('data-a11y-font'));
        settings.fontScale = Prefs.clampScale(settings.fontScale + dir * Prefs.FONT_STEP);
        commit();
        return;
      }
      const toggleBtn = event.target.closest('[data-a11y-toggle]');
      if (toggleBtn) {
        const key = toggleBtn.getAttribute('data-a11y-toggle');
        settings[key] = !settings[key];
        commit();
        return;
      }
      if (event.target.closest('[data-a11y-reset]')) {
        settings = { ...Prefs.DEFAULTS };
        commit();
        return;
      }
      if (event.target.closest('[data-a11y-close]')) {
        close(true);
      }
    });

    function getFocusables() {
      return Array.from(panel.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null);
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close(true);
        return;
      }
      if (event.key !== 'Tab') return;
      const items = getFocusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!panel.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    function onOutsidePointer(event) {
      if (panel.contains(event.target) || trigger.contains(event.target)) return;
      // Don't steal focus from a control the user just clicked outside the panel.
      const clickedFocusable = event.target.closest && event.target.closest(FOCUSABLE);
      close(!clickedFocusable);
    }

    function isOpen() {
      return !panel.hidden;
    }

    function open() {
      if (isOpen()) return;
      settings = Prefs.load();
      render();
      panel.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      document.addEventListener('keydown', onKeyDown, true);
      document.addEventListener('pointerdown', onOutsidePointer, true);
      const items = getFocusables();
      (items[0] || panel).focus();
    }

    function close(restoreFocus) {
      if (!isOpen()) return;
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('pointerdown', onOutsidePointer, true);
      if (restoreFocus) trigger.focus();
    }

    trigger.addEventListener('click', () => {
      if (isOpen()) close(true);
      else open();
    });

    // Keep tabs in sync if settings change in another open tab of the site.
    global.addEventListener('storage', () => {
      settings = Prefs.load();
      Prefs.apply(settings);
      render();
      document.dispatchEvent(new CustomEvent('hagigal:a11y-change', { detail: { ...settings } }));
    });

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
