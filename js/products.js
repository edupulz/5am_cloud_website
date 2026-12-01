/**
 * 5AM Cloud — Product Page Interactions & Reveal Animations
 */
(function () {
  'use strict';

  // Ensure product page descriptions animate cleanly with existing explainer-copy system
  const productCopyEls = document.querySelectorAll('.product-feature-card p');

  if (productCopyEls.length > 0) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
      productCopyEls.forEach((el) => el.classList.add('explainer-copy'));

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-animated');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: '0px 0px -24px 0px' }
      );

      productCopyEls.forEach((el) => observer.observe(el));
    }
  }

  // Interactive Stacked Challenge Card Deck
  const stack = document.querySelector('[data-challenge-stack]');
  if (stack) {
    const cards = Array.from(stack.querySelectorAll('.challenge-deck-card'));
    let activeIndex = 0;

    function updateDeck() {
      const total = cards.length;
      cards.forEach((card, idx) => {
        const pos = (idx - activeIndex + total) % total;
        card.classList.remove('is-pos-0', 'is-pos-1', 'is-pos-2', 'is-pos-3');
        card.classList.add(`is-pos-${pos}`);
        card.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
      });
    }

    function advanceDeck(step) {
      activeIndex = (activeIndex + step + cards.length) % cards.length;
      updateDeck();
    }

    cards.forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-deck-advance]')) {
          e.stopPropagation();
          advanceDeck(1);
          return;
        }
        if (idx !== activeIndex) {
          activeIndex = idx;
          updateDeck();
        }
      });
    });

    updateDeck();
  }

  // Tools Showcase Carousel (Section 03)
  const toolsStage = document.querySelector('[data-tools-stage]');
  if (toolsStage) {
    const cards = Array.from(toolsStage.querySelectorAll('.tools-showcase-card'));
    const prevBtn = document.querySelector('[data-tools-prev]');
    const nextBtn = document.querySelector('[data-tools-next]');
    const dotsWrap = document.querySelector('[data-tools-dots]');
    let activeIndex = 0;

    function buildDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = '';
      cards.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'tools-dot' + (idx === activeIndex ? ' is-active' : '');
        dot.setAttribute('aria-label', `Show tool ${idx + 1}`);
        dot.addEventListener('click', () => {
          activeIndex = idx;
          updateTools();
        });
        dotsWrap.appendChild(dot);
      });
    }

    function updateTools() {
      const total = cards.length;
      const prevIdx = (activeIndex - 1 + total) % total;
      const nextIdx = (activeIndex + 1) % total;

      cards.forEach((card, idx) => {
        card.classList.remove('is-active', 'is-prev', 'is-next');
        if (idx === activeIndex) {
          card.classList.add('is-active');
          card.setAttribute('aria-hidden', 'false');
        } else {
          card.setAttribute('aria-hidden', 'true');
          if (idx === prevIdx) card.classList.add('is-prev');
          if (idx === nextIdx) card.classList.add('is-next');
        }
      });

      if (dotsWrap) {
        dotsWrap.querySelectorAll('.tools-dot').forEach((dot, idx) => {
          dot.classList.toggle('is-active', idx === activeIndex);
        });
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        activeIndex = (activeIndex - 1 + cards.length) % cards.length;
        updateTools();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        activeIndex = (activeIndex + 1) % cards.length;
        updateTools();
      });
    }

    buildDots();
    updateTools();
  }
})();
