/**
 * חגיגל — Main Application Script
 * Hydrates centralized config values, initializes navigation drawer,
 * activity-to-form prefill, testimonials auto-advancing RTL slider, WhatsApp links, and footer year.
 */
(function (global) {
  'use strict';

  const MAX_TESTIMONIAL_CLONES = 3;

  function getScrollBehavior() {
    return global.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  function initMobileDrawer() {
    const toggleBtn = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    const closeBtn = document.getElementById('drawer-close');
    const backdrop = document.getElementById('drawer-backdrop');

    if (!toggleBtn || !drawer || !closeBtn) return;

    const focusTrap = global.HagigalA11y
      ? global.HagigalA11y.createFocusTrap(drawer, () => closeDrawer({ restoreFocus: true }))
      : null;

    function openDrawer() {
      drawer.hidden = false;
      toggleBtn.setAttribute('aria-expanded', 'true');
      if (focusTrap) focusTrap.activate(closeBtn);
    }

    function closeDrawer(options = {}) {
      const { restoreFocus = true } = options;
      drawer.hidden = true;
      toggleBtn.setAttribute('aria-expanded', 'false');
      if (focusTrap) focusTrap.deactivate(restoreFocus);
    }

    toggleBtn.addEventListener('click', openDrawer);
    closeBtn.addEventListener('click', () => closeDrawer({ restoreFocus: true }));
    if (backdrop) {
      backdrop.addEventListener('click', () => closeDrawer({ restoreFocus: true }));
    }

    drawer.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        const targetSelector = link.getAttribute('href');
        closeDrawer({ restoreFocus: false });
        if (targetSelector && targetSelector.length > 1) {
          const targetEl = document.querySelector(targetSelector);
          if (targetEl) {
            if (!targetEl.hasAttribute('tabindex')) {
              targetEl.setAttribute('tabindex', '-1');
            }
            targetEl.focus({ preventScroll: true });
          }
        }
      });
    });
  }

  function initActivityPrefill() {
    const triggers = document.querySelectorAll('[data-select-activity]');
    const contactForm = document.getElementById('contact-form');
    const locationInput = document.getElementById('eventLocation');
    const nameInput = document.getElementById('parentName');

    if (!triggers.length || !contactForm) return;

    const labelMap = {
      sports: 'יום הולדת/ יום גיבוש ספורטיבי',
      football: 'יום הולדת כדורגל',
    };

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const value = trigger.getAttribute('data-select-activity');
        if (value) {
          contactForm.setAttribute('data-selected-activity', value);
          if (global.HagigalA11y && labelMap[value]) {
            global.HagigalA11y.announce(`נבחר ${labelMap[value]} לפנייה בטופס יצירת הקשר.`);
          }
        }
        const targetFocus = nameInput || locationInput;
        if (targetFocus) {
          global.setTimeout(() => {
            targetFocus.focus({ preventScroll: true });
          }, 350);
        }
      });
    });
  }

  function initWhatsAppLinks() {
    const content = global.HAGIGAL_CONTENT;
    if (!content || !content.whatsapp) return;

    const wa = content.whatsapp;
    const cleanPhone = (wa.phoneE164 || '').replace(/[^\d]/g, '');
    const isReady = Boolean(wa.isConfigured && cleanPhone.length >= 9);
    const waUrl = isReady
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(wa.prefillMessage || '')}`
      : '#contact';

    const links = document.querySelectorAll('[data-whatsapp-link]');
    const toast = document.getElementById('wa-placeholder-toast');
    const toastClose = document.getElementById('wa-toast-close');

    if (toastClose && toast) {
      toastClose.addEventListener('click', () => {
        toast.hidden = true;
      });
    }

    links.forEach((link) => {
      link.setAttribute('href', waUrl);

      if (isReady) {
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      } else {
        link.removeAttribute('target');
        link.removeAttribute('rel');
        link.addEventListener('click', (event) => {
          event.preventDefault();
          if (toast) {
            toast.hidden = false;
            if (global.HagigalA11y) {
              global.HagigalA11y.announce(
                'מספר הוואטסאפ של חגיגל טרם הוגדר. ניתן להשאיר פרטים בטופס יצירת הקשר.'
              );
            }
          }
          const contactSection = document.getElementById('contact');
          if (contactSection) {
            contactSection.scrollIntoView({ behavior: getScrollBehavior() });
          }
        });
      }
    });
  }

  function buildTestimonialCard(item, index, isClone) {
    const card = document.createElement('article');
    // Alternate 3 color accents consistently (including wrap clones) via modulo 3 class
    const accentVariant = (index % 3) + 1;
    card.className = `testimonial-card testimonial-card--accent-${accentVariant}`;
    if (isClone) {
      card.setAttribute('aria-hidden', 'true');
    }

    const topRow = document.createElement('div');
    topRow.className = 'testimonial-card__top';

    const quoteIcon = document.createElement('span');
    quoteIcon.className = 'testimonial-card__quote-icon';
    quoteIcon.setAttribute('aria-hidden', 'true');
    quoteIcon.innerHTML =
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M10 7H5a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h3v2a2 2 0 0 1-2 2H4v2h2a4 4 0 0 0 4-4V7zm11 0h-5a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h3v2a2 2 0 0 1-2 2h-2v2h2a4 4 0 0 0 4-4V7z"/></svg>';
    topRow.appendChild(quoteIcon);

    if (typeof item.rating === 'number' && item.rating >= 1 && item.rating <= 5) {
      const stars = document.createElement('div');
      stars.className = 'testimonial-card__stars';
      stars.setAttribute('aria-label', `דירוג ${item.rating} מתוך 5`);
      stars.textContent = '★'.repeat(item.rating);
      topRow.appendChild(stars);
    }

    card.appendChild(topRow);

    const quote = document.createElement('blockquote');
    quote.className = 'testimonial-card__quote';
    quote.textContent = `״${item.quote}״`;
    card.appendChild(quote);

    const author = document.createElement('div');
    author.className = 'testimonial-card__author';

    const avatar = document.createElement('span');
    avatar.className = 'testimonial-card__avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = (item.parentName || 'ח').trim().charAt(0);
    author.appendChild(avatar);

    const authorText = document.createElement('div');
    authorText.className = 'testimonial-card__meta';
    const authorLabel = document.createElement('span');
    authorLabel.className = 'testimonial-card__name';
    authorLabel.textContent = item.city
      ? `${item.parentName}, ${item.city}`
      : item.contextLabel
        ? `${item.parentName} • ${item.contextLabel}`
        : item.parentName;
    authorText.appendChild(authorLabel);

    author.appendChild(authorText);
    card.appendChild(author);

    return card;
  }

  function initTestimonials() {
    const container = document.getElementById('testimonials-container');
    const section = document.getElementById('testimonials');
    const content = global.HAGIGAL_CONTENT;

    if (!container || !section || !content || !content.testimonials) return;

    const { publishMode, items } = content.testimonials;

    if (publishMode === 'hidden') {
      section.hidden = true;
      return;
    }

    if (publishMode === 'live' && Array.isArray(items) && items.length > 0) {
      const trackEl = document.getElementById('testimonials-track');
      const carouselEl = document.getElementById('testimonials-carousel');
      const viewportEl = document.getElementById('testimonials-viewport');
      const prevBtn = document.getElementById('testimonials-prev');
      const nextBtn = document.getElementById('testimonials-next');
      const dotsEl = document.getElementById('testimonials-dots');

      if (!trackEl) return;

      const cloneCount = items.length > 1 ? Math.min(MAX_TESTIMONIAL_CLONES, items.length) : 0;
      trackEl.innerHTML = '';

      items.forEach((item, index) => {
        trackEl.appendChild(buildTestimonialCard(item, index, false));
      });
      for (let i = 0; i < cloneCount; i++) {
        trackEl.appendChild(buildTestimonialCard(items[i], i, true));
      }

      if (global.HagigalCarousel) {
        global.HagigalCarousel.initCarousel({
          carouselEl,
          trackEl,
          viewportEl,
          prevBtn,
          nextBtn,
          dotsEl,
          totalItems: items.length,
          hasClones: cloneCount > 0,
          intervalMs: 5200,
          dotLabelPrefix: 'מעבר להמלצה',
        });
      }
      return;
    }

    // Fallback dev placeholder when no verified testimonials exist
    container.innerHTML = `
      <div class="testimonials-placeholder" role="note" aria-label="מצב פיתוח לאזור המלצות">
        <span class="testimonials-placeholder__tag">מצב פיתוח — ללא ביקורות מומצאות</span>
        <h3>אזור זה שמור להמלצות אמיתיות מהורים</h3>
        <p>
          כדי לשמור על אמינות ושקיפות מלאה, לא מוצגות באתר המלצות פיקטיביות.
          לאחר קבלת אישור מפורש מהורים, ניתן להוסיף המלצות אמיתיות בקובץ
          <span dir="ltr"><code>js/content.js</code></span>
          ולשנות את <code>publishMode</code> ל-<code>'live'</code> (או ל-<code>'hidden'</code> להסתרה זמנית).
        </p>
      </div>
    `;
  }

  function hydrateBusinessPlaceholders() {
    const content = global.HAGIGAL_CONTENT;
    if (!content) return;

    const biz = content.business || {};
    document.querySelectorAll('[data-biz-field]').forEach((el) => {
      const key = el.getAttribute('data-biz-field');
      if (key && biz[key]) {
        el.textContent = biz[key];
      }
    });

    if (biz.phoneTelHref && biz.phoneDisplay) {
      document.querySelectorAll('[data-tel-link]').forEach((el) => {
        el.setAttribute('href', biz.phoneTelHref);
        el.textContent = biz.phoneDisplay;
      });
    }

    if (biz.email) {
      document.querySelectorAll('[data-mailto-link]').forEach((el) => {
        el.setAttribute('href', `mailto:${biz.email}`);
        el.textContent = biz.email;
      });
    }

    const formCfg = content.form || {};
    document.querySelectorAll('[data-form-field]').forEach((el) => {
      const key = el.getAttribute('data-form-field');
      if (key && formCfg[key]) {
        el.textContent = formCfg[key];
      }
    });

    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  function initLoadConfetti() {
    if (!document.body || !document.getElementById('hero')) return null;

    if (
      typeof global.matchMedia === 'function' &&
      global.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return null;
    }

    if (document.documentElement.classList.contains('a11y-no-animations')) return null;

    if (typeof global.requestAnimationFrame !== 'function') return null;

    const canvas = document.createElement('canvas');
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    canvas.id = 'confetti-canvas';
    canvas.className = 'confetti-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('tabindex', '-1');
    document.body.appendChild(canvas);

    const COLORS = ['#FFD43B', '#65D430', '#FF7A2F', '#0EA5E9', '#EC4899', '#FFFFFF'];
    const PARTICLE_COUNT = 76;
    const FADE_START_MS = 2200;
    const TOTAL_DURATION_MS = 3400;

    let viewportW = Math.max(global.innerWidth || 0, 320);
    let viewportH = Math.max(global.innerHeight || 0, 480);

    function handleResize() {
      viewportW = Math.max(global.innerWidth || 0, 320);
      viewportH = Math.max(global.innerHeight || 0, 480);
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.round(viewportW * dpr);
      canvas.height = Math.round(viewportH * dpr);
      if (typeof ctx.setTransform === 'function') {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    handleResize();
    global.addEventListener('resize', handleResize);

    const particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * viewportW,
        y: -20 - Math.random() * (viewportH * 0.45),
        w: 7 + Math.random() * 6,
        h: 10 + Math.random() * 8,
        color: COLORS[i % COLORS.length],
        vx: (Math.random() - 0.5) * 2.4,
        vy: 2.8 + Math.random() * 3.4,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.04 + Math.random() * 0.04,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.16,
        isCircle: i % 5 === 0,
      });
    }

    let rafId = null;
    let hardStopTimer = null;
    let cleanedUp = false;
    let startTime = null;

    function cleanup() {
      if (cleanedUp) return;
      cleanedUp = true;
      if (rafId !== null && typeof global.cancelAnimationFrame === 'function') {
        global.cancelAnimationFrame(rafId);
      }
      if (hardStopTimer !== null) {
        global.clearTimeout(hardStopTimer);
      }
      global.removeEventListener('resize', handleResize);
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    }

    function step(now) {
      if (cleanedUp) return;
      const currentTime = typeof now === 'number' ? now : Date.now();
      if (startTime === null) {
        startTime = currentTime;
      }
      const elapsed = currentTime - startTime;

      if (elapsed >= TOTAL_DURATION_MS) {
        cleanup();
        return;
      }

      const globalAlpha =
        elapsed > FADE_START_MS
          ? Math.max(0, 1 - (elapsed - FADE_START_MS) / (TOTAL_DURATION_MS - FADE_START_MS))
          : 1;

      ctx.clearRect(0, 0, viewportW, viewportH);

      let anyVisible = false;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.swayPhase += p.swaySpeed;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.9;
        p.y += p.vy;
        p.vy = Math.min(p.vy + 0.04, 6.4);
        p.rotation += p.rotationSpeed;

        if (p.y <= viewportH + 40) {
          anyVisible = true;
          ctx.save();
          ctx.globalAlpha = globalAlpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          if (p.isCircle) {
            ctx.beginPath();
            ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          }
          ctx.restore();
        }
      }

      if (!anyVisible || globalAlpha <= 0) {
        cleanup();
        return;
      }

      rafId = global.requestAnimationFrame(step);
    }

    hardStopTimer = global.setTimeout(cleanup, TOTAL_DURATION_MS + 200);
    rafId = global.requestAnimationFrame(step);
    return cleanup;
  }

  global.HagigalConfetti = {
    initLoadConfetti,
  };

  function initSocialLinks() {
    const content = global.HAGIGAL_CONTENT;
    if (!content || !Array.isArray(content.social)) return;

    const byId = {};
    content.social.forEach((item) => {
      if (item && item.id) {
        byId[item.id] = item;
      }
    });

    document.querySelectorAll('[data-social-id]').forEach((link) => {
      const id = link.getAttribute('data-social-id');
      const cfg = id ? byId[id] : null;
      if (!cfg || !cfg.isConfigured || !cfg.url) return;

      link.setAttribute('href', cfg.url);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
      if (cfg.ariaLabel) {
        link.setAttribute('aria-label', cfg.ariaLabel);
      }
    });
  }

  function initAboutTabs() {
    if (typeof document.querySelector !== 'function') return;
    const root = document.querySelector('[data-about-tabs]');
    if (!root) return;

    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));
    if (!tabs.length || !panels.length) return;

    function activateTab(nextTab, shouldFocus) {
      const targetId = nextTab.getAttribute('aria-controls');
      tabs.forEach((tab) => {
        const isActive = tab === nextTab;
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
        tab.setAttribute('tabindex', isActive ? '0' : '-1');
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
      if (shouldFocus && typeof nextTab.focus === 'function') {
        nextTab.focus();
      }
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        activateTab(tab, false);
      });

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowLeft') {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowRight') {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          activateTab(tabs[nextIndex], true);
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    hydrateBusinessPlaceholders();
    initMobileDrawer();
    initActivityPrefill();
    initAboutTabs();
    initWhatsAppLinks();
    initSocialLinks();
    initTestimonials();

    if (global.HagigalGallery) {
      global.HagigalGallery.initGallery();
    }
    if (global.HagigalForm) {
      global.HagigalForm.initContactForm();
    }

    initLoadConfetti();
  });
})(window);
