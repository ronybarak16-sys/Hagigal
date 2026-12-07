/**
 * חגיגל — Continuous Auto-Advancing Gallery Carousel & Accessible Lightbox
 * Reads centralized media entries from HAGIGAL_CONTENT.gallery and uses HagigalCarousel.
 */
(function (global) {
  'use strict';

  const MAX_TAIL_CLONES = 3;

  function initGallery() {
    const carouselEl = document.getElementById('gallery-carousel');
    const trackEl = document.getElementById('gallery-track');
    const viewportEl = document.getElementById('gallery-viewport');
    const prevBtnCarousel = document.getElementById('gallery-prev');
    const nextBtnCarousel = document.getElementById('gallery-next');
    const dotsEl = document.getElementById('gallery-dots');

    const lightbox = document.getElementById('gallery-lightbox');
    const content = global.HAGIGAL_CONTENT;

    if (!trackEl || !content || !Array.isArray(content.gallery) || content.gallery.length === 0) {
      return;
    }

    const items = content.gallery;
    const cloneCount = items.length > 1 ? Math.min(MAX_TAIL_CLONES, items.length) : 0;
    renderCarouselSlides(trackEl, items, cloneCount);

    const carouselCtrl = global.HagigalCarousel
      ? global.HagigalCarousel.initCarousel({
          carouselEl,
          trackEl,
          viewportEl,
          prevBtn: prevBtnCarousel,
          nextBtn: nextBtnCarousel,
          dotsEl,
          totalItems: items.length,
          hasClones: cloneCount > 0,
          intervalMs: 3200,
          dotLabelPrefix: 'מעבר לתמונה',
          isBlocked: () => Boolean(lightbox && !lightbox.hidden),
        })
      : null;

    if (!lightbox) return;

    const stage = document.getElementById('lightbox-stage');
    const captionEl = document.getElementById('lightbox-caption');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');

    let currentLightboxIndex = 0;

    const focusTrap = global.HagigalA11y
      ? global.HagigalA11y.createFocusTrap(lightbox, closeLightbox)
      : null;

    function renderStage(item) {
      stage.innerHTML = '';

      if (item.type === 'video' && item.videoSrc) {
        const video = document.createElement('video');
        video.className = 'lightbox__media';
        video.controls = true;
        video.preload = 'metadata';
        if (item.posterSrc) video.poster = item.posterSrc;
        const source = document.createElement('source');
        source.src = item.videoSrc;
        video.appendChild(source);

        if (item.captionsSrc) {
          const trackNode = document.createElement('track');
          trackNode.kind = 'captions';
          trackNode.srclang = 'he';
          trackNode.label = 'עברית';
          trackNode.src = item.captionsSrc;
          trackNode.default = true;
          video.appendChild(trackNode);
        }

        stage.appendChild(video);
      } else {
        const img = document.createElement('img');
        img.className = 'lightbox__media';
        img.src = item.src;
        img.alt = item.alt || '';
        stage.appendChild(img);
      }

      captionEl.textContent = item.caption || item.alt || '';
    }

    function updateLightboxSlide(index) {
      currentLightboxIndex = (index + items.length) % items.length;
      renderStage(items[currentLightboxIndex]);
      if (global.HagigalA11y) {
        global.HagigalA11y.announce(captionEl.textContent);
      }
    }

    function openLightbox(index) {
      const wasHidden = lightbox.hidden;
      currentLightboxIndex = (index + items.length) % items.length;
      renderStage(items[currentLightboxIndex]);
      lightbox.hidden = false;
      if (carouselCtrl) carouselCtrl.setExternalPause(true);
      if (wasHidden && focusTrap) {
        focusTrap.activate(closeBtn);
      }
    }

    function closeLightbox() {
      const video = stage.querySelector('video');
      if (video) video.pause();
      lightbox.hidden = true;
      if (carouselCtrl) carouselCtrl.setExternalPause(false);
      if (focusTrap) focusTrap.deactivate(true);
    }

    function showPrev() {
      updateLightboxSlide(currentLightboxIndex - 1);
    }

    function showNext() {
      updateLightboxSlide(currentLightboxIndex + 1);
    }

    trackEl.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-gallery-index]');
      if (!btn) return;
      const idx = Number(btn.getAttribute('data-gallery-index'));
      if (!Number.isNaN(idx)) openLightbox(idx);
    });

    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', showPrev);
    nextBtn.addEventListener('click', showNext);

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        showPrev();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showNext();
      }
    });
  }

  function buildSlideCard(item, index, isClone) {
    const card = document.createElement('article');
    card.className = 'gallery-item';
    if (isClone) {
      card.setAttribute('aria-hidden', 'true');
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gallery-item__btn';
    button.setAttribute('data-gallery-index', String(index));
    if (isClone) {
      button.tabIndex = -1;
    } else {
      button.setAttribute(
        'aria-label',
        `הגדלת תמונה בגלריה: ${item.caption || item.alt}`
      );
    }

    const img = document.createElement('img');
    img.className = 'gallery-item__img';
    img.src = item.thumbSrc || item.src;
    img.alt = isClone ? '' : item.alt;
    img.loading = index < 4 ? 'eager' : 'lazy';
    img.decoding = 'async';
    button.appendChild(img);

    if (item.type === 'video') {
      const playBadge = document.createElement('span');
      playBadge.className = 'gallery-item__play';
      playBadge.setAttribute('aria-hidden', 'true');
      playBadge.innerHTML =
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="7,4 20,12 7,20"/></svg>';
      button.appendChild(playBadge);
    }

    if (item.caption && (item.isPlaceholder || item.showCardCaption)) {
      const caption = document.createElement('span');
      caption.className = 'gallery-item__caption';
      caption.textContent = item.caption;
      button.appendChild(caption);
    }

    card.appendChild(button);
    return card;
  }

  function renderCarouselSlides(trackEl, items, cloneCount) {
    trackEl.innerHTML = '';
    items.forEach((item, index) => {
      trackEl.appendChild(buildSlideCard(item, index, false));
    });
    for (let i = 0; i < cloneCount; i++) {
      trackEl.appendChild(buildSlideCard(items[i], i, true));
    }
  }

  global.HagigalGallery = { initGallery };
})(window);
