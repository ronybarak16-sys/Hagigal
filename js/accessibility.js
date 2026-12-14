/**
 * חגיגל — Accessibility & Reusable RTL Carousel Utilities
 * Focus trapping, background inertness, live-region announcements,
 * and shared continuous auto-advancing RTL carousel controller.
 */
(function (global) {
  'use strict';

  const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'video[controls]',
    'audio[controls]',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');

  function getFocusableElements(container) {
    if (!container) return [];
    return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el) => !el.hasAttribute('hidden') && el.offsetParent !== null
    );
  }

  function setBackgroundInert(activeContainer, isInert) {
    const regions = document.querySelectorAll(
      'body > header, body > main, body > footer, body > aside'
    );
    regions.forEach((el) => {
      if (el === activeContainer || el.contains(activeContainer)) return;
      if (isInert) {
        el.setAttribute('inert', '');
        el.setAttribute('aria-hidden', 'true');
      } else {
        el.removeAttribute('inert');
        el.removeAttribute('aria-hidden');
      }
    });
  }

  /**
   * Creates a reusable keyboard focus trap for modals and mobile drawers.
   */
  function createFocusTrap(container, onEscape) {
    let previousFocus = null;
    let isActive = false;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (typeof onEscape === 'function') onEscape();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusables = getFocusableElements(container);
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    return {
      activate(initialFocusEl) {
        if (!isActive) {
          previousFocus = document.activeElement;
          document.body.classList.add('has-modal-open');
          setBackgroundInert(container, true);
          document.addEventListener('keydown', handleKeyDown);
          isActive = true;
        }
        const focusables = getFocusableElements(container);
        const target = initialFocusEl || focusables[0];
        if (target && typeof target.focus === 'function') {
          target.focus();
        }
      },
      deactivate(restoreFocus = true) {
        if (!isActive) return;
        document.removeEventListener('keydown', handleKeyDown);
        document.body.classList.remove('has-modal-open');
        setBackgroundInert(container, false);
        isActive = false;
        if (restoreFocus && previousFocus && typeof previousFocus.focus === 'function') {
          previousFocus.focus();
        }
        previousFocus = null;
      },
    };
  }

  /**
   * Announces polite status updates to screen readers via a shared live region.
   */
  function announce(message) {
    const region = document.getElementById('sr-announcer');
    if (!region || !message) return;
    region.textContent = '';
    global.setTimeout(() => {
      region.textContent = message;
    }, 30);
  }

  /**
   * Shared continuous auto-advancing RTL carousel controller.
   */
  function initCarousel(options) {
    const {
      carouselEl,
      trackEl,
      viewportEl,
      prevBtn,
      nextBtn,
      dotsEl,
      totalItems,
      hasClones = false,
      intervalMs = 3600,
      dotLabelPrefix = 'מעבר לפריט',
      isBlocked = null,
    } = options || {};

    if (!trackEl || !totalItems || totalItems <= 0) return null;

    const SLIDE_RESET_FALLBACK_MS = 650;
    const SWIPE_THRESHOLD_PX = 40;

    if (dotsEl) {
      dotsEl.innerHTML = '';
      for (let i = 0; i < totalItems; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'gallery-carousel__dot';
        dot.setAttribute('data-slide-to', String(i));
        dot.setAttribute('aria-label', `${dotLabelPrefix} ${i + 1}`);
        dotsEl.appendChild(dot);
      }
    }

    const prefersReducedMotion =
      typeof global.matchMedia === 'function' &&
      global.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let trackIndex = 0;
    let activeIndex = 0;
    let isHoverPaused = false;
    let isFocusPaused = false;
    let isExternalPaused = false;
    let isTouchPaused = false;
    let isUserPaused = false;
    let autoplayTimer = null;
    let resetTimer = null;

    function getStepPx() {
      const firstCard = trackEl.children[0];
      if (!firstCard) return 0;
      const cardWidth = firstCard.offsetWidth || firstCard.getBoundingClientRect().width || 0;
      const style = global.getComputedStyle ? global.getComputedStyle(trackEl) : null;
      const gap = style ? parseFloat(style.columnGap || style.gap || '16') || 16 : 16;
      return cardWidth + gap;
    }

    function applyTransform(instant) {
      if (instant) {
        trackEl.classList.add('gallery-carousel__track--instant');
      } else {
        trackEl.classList.remove('gallery-carousel__track--instant');
      }
      const stepPx = getStepPx();
      // In RTL, items overflow left; positive translateX shifts track right to bring next items into view.
      trackEl.style.transform = `translateX(${trackIndex * stepPx}px)`;
      if (instant) {
        void trackEl.offsetWidth;
      }
    }

    function updateIndicators() {
      if (dotsEl) {
        Array.from(dotsEl.children).forEach((dot, idx) => {
          if (idx === activeIndex) {
            dot.setAttribute('aria-current', 'true');
          } else {
            dot.removeAttribute('aria-current');
          }
        });
      }
    }

    function stopAutoplayTimer() {
      if (autoplayTimer) {
        global.clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function syncAutoplay() {
      stopAutoplayTimer();
      const shouldRun =
        totalItems > 1 &&
        !prefersReducedMotion &&
        !isHoverPaused &&
        !isFocusPaused &&
        !isExternalPaused &&
        !isTouchPaused &&
        !isUserPaused &&
        !document.documentElement.classList.contains('a11y-no-animations') &&
        !document.hidden;

      if (shouldRun) {
        autoplayTimer = global.setInterval(() => {
          goToNext(false);
        }, intervalMs);
      }
    }

    function clearPendingReset() {
      if (resetTimer) {
        global.clearTimeout(resetTimer);
        resetTimer = null;
      }
    }

    function snapToStartIfAtClone() {
      clearPendingReset();
      if (trackIndex >= totalItems) {
        trackIndex = trackIndex % totalItems;
        applyTransform(true);
      }
    }

    function goToSlide(targetIndex, restartTimer) {
      if (totalItems <= 1) return;
      clearPendingReset();
      const normalized = ((targetIndex % totalItems) + totalItems) % totalItems;
      trackIndex = normalized;
      activeIndex = normalized;
      applyTransform(false);
      updateIndicators();
      if (restartTimer) syncAutoplay();
    }

    function goToNext(restartTimer) {
      if (totalItems <= 1) return;
      clearPendingReset();

      if (trackIndex >= totalItems) {
        trackIndex = trackIndex % totalItems;
        applyTransform(true);
      }

      if (hasClones && trackIndex === totalItems - 1) {
        trackIndex = totalItems;
        activeIndex = 0;
        applyTransform(false);
        updateIndicators();
        resetTimer = global.setTimeout(snapToStartIfAtClone, SLIDE_RESET_FALLBACK_MS);
      } else {
        trackIndex = (trackIndex + 1) % totalItems;
        activeIndex = trackIndex;
        applyTransform(false);
        updateIndicators();
      }

      if (restartTimer) syncAutoplay();
    }

    function goToPrev(restartTimer) {
      if (totalItems <= 1) return;
      clearPendingReset();

      if (trackIndex === 0 && hasClones) {
        trackIndex = totalItems;
        applyTransform(true);
        trackIndex = totalItems - 1;
        activeIndex = totalItems - 1;
        applyTransform(false);
        updateIndicators();
      } else {
        trackIndex = (trackIndex - 1 + totalItems) % totalItems;
        activeIndex = trackIndex;
        applyTransform(false);
        updateIndicators();
      }

      if (restartTimer) syncAutoplay();
    }

    trackEl.addEventListener('transitionend', (event) => {
      if (event.target === trackEl && event.propertyName === 'transform') {
        snapToStartIfAtClone();
      }
    });

    if (prevBtn) prevBtn.addEventListener('click', () => goToPrev(true));
    if (nextBtn) nextBtn.addEventListener('click', () => goToNext(true));

    if (dotsEl) {
      dotsEl.addEventListener('click', (event) => {
        const dot = event.target.closest('[data-slide-to]');
        if (!dot) return;
        const targetIdx = Number(dot.getAttribute('data-slide-to'));
        if (!Number.isNaN(targetIdx)) goToSlide(targetIdx, true);
      });
    }

    if (carouselEl) {
      carouselEl.addEventListener('mouseenter', () => {
        isHoverPaused = true;
        syncAutoplay();
      });
      carouselEl.addEventListener('mouseleave', () => {
        isHoverPaused = false;
        syncAutoplay();
      });
      carouselEl.addEventListener('focusin', () => {
        isFocusPaused = true;
        syncAutoplay();
      });
      carouselEl.addEventListener('focusout', (event) => {
        if (!carouselEl.contains(event.relatedTarget)) {
          isFocusPaused = false;
          syncAutoplay();
        }
      });
      carouselEl.addEventListener('keydown', (event) => {
        if (typeof isBlocked === 'function' && isBlocked()) return;
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          goToNext(true);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          goToPrev(true);
        }
      });
    }

    if (viewportEl) {
      let touchStartX = 0;
      let touchStartY = 0;

      viewportEl.addEventListener(
        'touchstart',
        (event) => {
          if (!event.touches || event.touches.length !== 1) return;
          touchStartX = event.touches[0].clientX;
          touchStartY = event.touches[0].clientY;
          isTouchPaused = true;
          syncAutoplay();
        },
        { passive: true }
      );

      viewportEl.addEventListener(
        'touchend',
        (event) => {
          if (event.changedTouches && event.changedTouches.length === 1) {
            const dx = event.changedTouches[0].clientX - touchStartX;
            const dy = event.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) > SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
              if (dx > 0) goToNext(false);
              else goToPrev(false);
            }
          }
          isTouchPaused = false;
          syncAutoplay();
        },
        { passive: true }
      );
    }

    // WCAG 2.2.2 (Pause, Stop, Hide): auto-advancing content must offer a persistent pause control.
    const controlsEl = carouselEl ? carouselEl.querySelector('.gallery-carousel__controls') : null;
    if (controlsEl && totalItems > 1 && !prefersReducedMotion) {
      const pauseBtn = document.createElement('button');
      pauseBtn.type = 'button';
      pauseBtn.className = 'gallery-carousel__pause';
      const renderPauseBtn = () => {
        pauseBtn.setAttribute('aria-pressed', String(isUserPaused));
        pauseBtn.textContent = isUserPaused ? '▶ הפעלת גלילה אוטומטית' : '❚❚ עצירת גלילה אוטומטית';
      };
      renderPauseBtn();
      pauseBtn.addEventListener('click', () => {
        isUserPaused = !isUserPaused;
        renderPauseBtn();
        syncAutoplay();
      });
      controlsEl.appendChild(pauseBtn);
    }

    document.addEventListener('visibilitychange', syncAutoplay);
    // Re-evaluate when the user toggles "stop animations" in the accessibility panel.
    document.addEventListener('hagigal:a11y-change', syncAutoplay);
    if (typeof global.addEventListener === 'function') {
      global.addEventListener('resize', () => applyTransform(true));
    }

    updateIndicators();
    applyTransform(true);
    syncAutoplay();

    return {
      syncAutoplay,
      setExternalPause(paused) {
        isExternalPaused = Boolean(paused);
        syncAutoplay();
      },
      goToNext,
      goToPrev,
      goToSlide,
    };
  }

  global.HagigalA11y = {
    createFocusTrap,
    announce,
  };
  global.HagigalCarousel = {
    initCarousel,
  };
})(window);
