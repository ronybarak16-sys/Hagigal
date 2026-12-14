/**
 * חגיגל — Accessibility preferences bootstrap.
 * Loaded synchronously in <head> (no defer) so saved settings are applied
 * to <html> before the first paint: no flash of unstyled/unscaled content.
 * Stores only display preferences — never personal data.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'hagigal-a11y-settings';
  var DEFAULTS = {
    fontScale: 100,
    highContrast: false,
    highlightLinks: false,
    readableFont: false,
    noAnimations: false,
  };
  var FONT_MIN = 80;
  var FONT_MAX = 150;
  var FONT_STEP = 10;
  var CLASS_MAP = {
    highContrast: 'a11y-high-contrast',
    highlightLinks: 'a11y-highlight-links',
    readableFont: 'a11y-readable-font',
    noAnimations: 'a11y-no-animations',
  };

  function clampScale(value) {
    var n = Math.round(Number(value) / FONT_STEP) * FONT_STEP;
    if (!isFinite(n)) return DEFAULTS.fontScale;
    return Math.min(FONT_MAX, Math.max(FONT_MIN, n));
  }

  function load() {
    var settings = {};
    var key;
    for (key in DEFAULTS) settings[key] = DEFAULTS[key];
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var saved = JSON.parse(raw);
        for (key in DEFAULTS) {
          if (saved && Object.prototype.hasOwnProperty.call(saved, key)) {
            settings[key] = key === 'fontScale' ? clampScale(saved[key]) : saved[key] === true;
          }
        }
      }
    } catch (_err) {
      // Storage unavailable (privacy mode / blocked): fall back to defaults.
    }
    return settings;
  }

  function save(settings) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (_err) {
      // Ignore: settings still apply for the current page view.
    }
  }

  function apply(settings) {
    var root = document.documentElement;
    for (var key in CLASS_MAP) {
      if (settings[key]) root.classList.add(CLASS_MAP[key]);
      else root.classList.remove(CLASS_MAP[key]);
    }
    // All site typography and spacing is rem-based, so scaling the root font size scales the whole site.
    root.style.fontSize = settings.fontScale === 100 ? '' : settings.fontScale + '%';
    root.style.setProperty('--a11y-font-scale', String(settings.fontScale / 100));
  }

  global.HagigalA11yPrefs = {
    DEFAULTS: DEFAULTS,
    FONT_MIN: FONT_MIN,
    FONT_MAX: FONT_MAX,
    FONT_STEP: FONT_STEP,
    load: load,
    save: save,
    apply: apply,
    clampScale: clampScale,
  };

  apply(load());
})(window);
