/**
 * 5am Cloud — Corporate Website Interactions
 */

(function () {
  'use strict';

  /* --------------------------------------------------------------------------
     Start at Top on Page Refresh
     -------------------------------------------------------------------------- */
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  function scrollToTopImmediate() {
    const html = document.documentElement;
    const prevBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      html.style.scrollBehavior = prevBehavior;
    });
  }

  const navEntry = performance.getEntriesByType?.('navigation')?.[0];
  const isReload = navEntry ? navEntry.type === 'reload' : performance.navigation?.type === 1;

  if (isReload || !window.location.hash) {
    scrollToTopImmediate();
    window.addEventListener('load', scrollToTopImmediate);
  }

  /**
   * Configurable individual product URLs.
   * Currently points to the shared application portal.
   * Replace any entry below when dedicated product routes become available.
   */
  const PRODUCT_URLS = {
    'portal': 'https://app.5amcloud.com/web/index.html',
    'sports-academy': 'products/sports-management-software.html',
    'smart-school': 'products/school-management-software.html',
    'project-manager-pro': null,
    'inventory-tracker': null,
    'hr-suite': null,
    'advanced-analytics': null
  };

  function applyProductUrls() {
    const productLinks = document.querySelectorAll('[data-product-link]');
    productLinks.forEach((link) => {
      const key = link.getAttribute('data-product-link');
      if (key && PRODUCT_URLS[key]) {
        link.setAttribute('href', PRODUCT_URLS[key]);
      }
    });
  }

  /* --------------------------------------------------------------------------
     Sticky Header & Active Navigation
     -------------------------------------------------------------------------- */
  const header = document.getElementById('site-header');
  const navLinks = document.querySelectorAll('.nav-link');
  const trackedSections = Array.from(document.querySelectorAll('main section[id]'));
  let lastScrollY = window.scrollY;

  function updateHeaderState() {
    if (!header) return;
    const currentScrollY = Math.max(0, window.scrollY);

    if (currentScrollY > 24) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    if (currentScrollY <= 80) {
      header.classList.remove('is-hidden');
      lastScrollY = currentScrollY;
      return;
    }

    const delta = currentScrollY - lastScrollY;
    if (delta > 6) {
      header.classList.add('is-hidden');
      if (typeof setMobileMenuOpen === 'function') {
        setMobileMenuOpen(false);
      }
      document.querySelectorAll('.nav-dropdown.is-open').forEach((dd) => {
        dd.classList.remove('is-open');
        const trigger = dd.querySelector('.nav-dropdown-trigger');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      });
      lastScrollY = currentScrollY;
    } else if (delta < -6) {
      header.classList.remove('is-hidden');
      lastScrollY = currentScrollY;
    }
  }

  function updateActiveNavLink() {
    if (!document.getElementById('home')) return;
    const scrollPos = window.scrollY + 140;
    let currentId = 'home';

    for (const section of trackedSections) {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    }

    // Map intermediate sections to their closest nav anchor
    if (currentId === 'approach' || currentId === 'industries' || currentId === 'faq') {
      currentId = 'why-us';
    }

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', () => {
    updateHeaderState();
    updateActiveNavLink();
  }, { passive: true });

  /* --------------------------------------------------------------------------
     Mobile Hamburger Menu
     -------------------------------------------------------------------------- */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileNavLinks = document.querySelectorAll('.mobile-menu a[href^="#"]');

  function setMobileMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileMenu.classList.toggle('open', isOpen);
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!isOpen);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });

    document.addEventListener('click', (event) => {
      if (!header.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     Scroll Reveal Animations
     -------------------------------------------------------------------------- */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* --------------------------------------------------------------------------
     FAQ Accordion
     -------------------------------------------------------------------------- */
  function initFaqAccordion() {
    const faqButtons = document.querySelectorAll('.faq-question');

    faqButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const isExpanded = button.getAttribute('aria-expanded') === 'true';
        const answerId = button.getAttribute('aria-controls');
        const answerEl = answerId ? document.getElementById(answerId) : null;

        // Close other open items for a clean accordion experience
        faqButtons.forEach((otherBtn) => {
          if (otherBtn !== button) {
            otherBtn.setAttribute('aria-expanded', 'false');
            otherBtn.closest('.faq-item')?.classList.remove('is-open');
            const otherId = otherBtn.getAttribute('aria-controls');
            const otherAnswer = otherId ? document.getElementById(otherId) : null;
            if (otherAnswer) otherAnswer.hidden = true;
          }
        });

        button.setAttribute('aria-expanded', String(!isExpanded));
        button.closest('.faq-item')?.classList.toggle('is-open', !isExpanded);
        if (answerEl) {
          answerEl.hidden = isExpanded;
        }
      });
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setMobileMenuOpen(false);
    }
  });

  /* --------------------------------------------------------------------------
     Kinetic Button Letter Hover
     -------------------------------------------------------------------------- */
  function initKineticButtons() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const buttons = document.querySelectorAll('.btn:not(.btn-coming-soon), .contact-detail-text strong');
    buttons.forEach((btn) => {
      const textNodes = Array.from(btn.childNodes).filter(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0
      );
      if (textNodes.length === 0) return;

      const labelText = textNodes.map((n) => n.textContent.trim()).join(' ');
      if (!btn.hasAttribute('aria-label')) {
        btn.setAttribute('aria-label', labelText);
      }

      textNodes.forEach((node) => {
        const raw = node.textContent.trim();
        const wrapper = document.createElement('span');
        wrapper.className = 'btn-kinetic';
        wrapper.setAttribute('aria-hidden', 'true');

        Array.from(raw).forEach((char, idx) => {
          const span = document.createElement('span');
          span.className = 'btn-char';
          span.style.setProperty('--char-index', String(idx));
          span.textContent = char === ' ' ? '\u00A0' : char;
          wrapper.appendChild(span);
        });

        node.parentNode.replaceChild(wrapper, node);
      });
    });
  }

  /* --------------------------------------------------------------------------
     Hero Title Scattered-to-Assembled Kinetic Animation
     -------------------------------------------------------------------------- */
  function initHeroTitleAnimation() {
    const heroHeading = document.getElementById('hero-heading');
    if (!heroHeading || heroHeading.classList.contains('hero-sunrise-title')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const childNodes = Array.from(heroHeading.childNodes);
    const fullText = heroHeading.textContent.trim();
    heroHeading.setAttribute('aria-label', fullText);
    heroHeading.textContent = '';

    // Deterministic scatter offsets per character for a balanced kinetic burst
    const yOffsets = [-34, 28, -22, 36, -30, 20, -26, 32];
    const xOffsets = [-10, 8, -14, 12, -8, 10, -12, 6];
    const rotOffsets = [-14, 12, -9, 16, -11, 8, -15, 10];

    let charIndex = 0;

    function createWordSpan(word, isHighlight) {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'hero-word';
      wordSpan.setAttribute('aria-hidden', 'true');

      if (isHighlight) {
        const charSpan = document.createElement('span');
        charSpan.className = 'hero-char hero-highlight';
        const p = charIndex % yOffsets.length;
        charSpan.style.setProperty('--char-index', String(charIndex));
        charSpan.style.setProperty('--start-y', `${yOffsets[p]}px`);
        charSpan.style.setProperty('--start-x', `${xOffsets[p]}px`);
        charSpan.style.setProperty('--start-rot', `${rotOffsets[p]}deg`);
        charSpan.textContent = word;
        wordSpan.appendChild(charSpan);
        charIndex += Math.min(word.length, 3);
      } else {
        Array.from(word).forEach((char) => {
          const charSpan = document.createElement('span');
          charSpan.className = 'hero-char';
          const p = charIndex % yOffsets.length;
          charSpan.style.setProperty('--char-index', String(charIndex));
          charSpan.style.setProperty('--start-y', `${yOffsets[p]}px`);
          charSpan.style.setProperty('--start-x', `${xOffsets[p]}px`);
          charSpan.style.setProperty('--start-rot', `${rotOffsets[p]}deg`);
          charSpan.textContent = char;
          wordSpan.appendChild(charSpan);
          charIndex += 1;
        });
      }

      return wordSpan;
    }

    childNodes.forEach((node) => {
      const isHighlight = node.nodeType === Node.ELEMENT_NODE && node.classList.contains('hero-highlight');
      const text = node.textContent;
      if (!text) return;

      const tokens = text.split(/(\s+)/);
      tokens.forEach((token) => {
        if (!token) return;
        if (/^\s+$/.test(token)) {
          heroHeading.appendChild(document.createTextNode(' '));
        } else {
          heroHeading.appendChild(createWordSpan(token, isHighlight));
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     Explainer Text Animations (h2, h3, and Content)
     -------------------------------------------------------------------------- */
  function initExplainerTextAnimations() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const headings = document.querySelectorAll('main h2, main h3, .product-headline');
    headings.forEach((heading) => {
      const text = heading.textContent.trim();
      if (!text) return;

      heading.setAttribute('aria-label', text);
      heading.textContent = '';

      const words = text.split(/\s+/);
      words.forEach((word, idx) => {
        const mask = document.createElement('span');
        mask.className = 'explainer-word-mask';
        mask.setAttribute('aria-hidden', 'true');

        const inner = document.createElement('span');
        inner.className = 'explainer-word';
        inner.style.setProperty('--word-index', String(idx));
        inner.textContent = word;

        mask.appendChild(inner);
        heading.appendChild(mask);

        if (idx < words.length - 1) {
          heading.appendChild(document.createTextNode(' '));
        }
      });
    });

    const copySelector = [
      'main .eyebrow',
      'main .hero-subtitle',
      'main .section-description',
      'main .about-copy p',
      'main .about-purpose-text',
      'main .purpose-pillar-card p',
      'main .process-step-item p',
      'main .highlight-item p',
      'main .product-description',
      'main .feature-card p',
      'main .industry-card p',
      'main .cta-description'
    ].join(', ');

    const copyEls = document.querySelectorAll(copySelector);
    copyEls.forEach((el) => {
      el.classList.add('explainer-copy');
      if (el.classList.contains('eyebrow')) {
        el.style.setProperty('--copy-delay', '40ms');
      } else if (el.classList.contains('hero-subtitle')) {
        el.style.setProperty('--copy-delay', '380ms');
      } else {
        const siblingIndex = Array.from(el.parentElement?.children || []).indexOf(el);
        const delay = Math.min(140 + Math.max(0, siblingIndex) * 70, 420);
        el.style.setProperty('--copy-delay', `${delay}ms`);
      }
    });

    const targets = [...headings, ...copyEls];
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-animated'));
      return;
    }

    const textObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-animated');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach((el) => textObserver.observe(el));
  }

  /* --------------------------------------------------------------------------
     Products Carousel Frame
     -------------------------------------------------------------------------- */
  function initProductsCarousel() {
    const track = document.getElementById('products-track');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const dotsContainer = document.getElementById('carousel-dots');
    if (!track || !prevBtn || !nextBtn || !dotsContainer) return;

    const cards = Array.from(track.querySelectorAll('.product-card'));
    if (cards.length === 0) return;

    let currentIndex = 0;

    function getVisibleCount() {
      if (window.innerWidth >= 640) return 2;
      return 1;
    }

    function getMaxIndex() {
      return Math.max(0, cards.length - getVisibleCount());
    }

    function buildDots() {
      const maxIndex = getMaxIndex();
      dotsContainer.innerHTML = '';
      for (let i = 0; i <= maxIndex; i += 1) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `Show product slide ${i + 1}`);
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
      }
    }

    function updateCarousel() {
      const maxIndex = getMaxIndex();
      currentIndex = Math.max(0, Math.min(currentIndex, maxIndex));

      const offset = cards[currentIndex].offsetLeft - cards[0].offsetLeft;
      track.style.transform = `translateX(-${offset}px)`;

      prevBtn.disabled = currentIndex === 0;
      nextBtn.disabled = currentIndex >= maxIndex;

      const dots = dotsContainer.querySelectorAll('.carousel-dot');
      dots.forEach((dot, idx) => {
        const isActive = idx === currentIndex;
        dot.classList.toggle('is-active', isActive);
        dot.setAttribute('aria-selected', String(isActive));
      });
    }

    function goTo(index) {
      currentIndex = index;
      updateCarousel();
    }

    prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
    nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

    // Touch swipe support
    let touchStartX = 0;
    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 40) {
        goTo(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    }, { passive: true });

    // Sync hero ecosystem node clicks to slide to the targeted product card
    document.querySelectorAll('.eco-node[href^="#product-"]').forEach((node) => {
      node.addEventListener('click', () => {
        const targetId = node.getAttribute('href').slice(1);
        const cardIdx = cards.findIndex((c) => c.id === targetId);
        if (cardIdx !== -1) {
          goTo(Math.min(cardIdx, getMaxIndex()));
        }
      });
    });

    let lastMaxIndex = getMaxIndex();
    window.addEventListener('resize', () => {
      const newMax = getMaxIndex();
      if (newMax !== lastMaxIndex) {
        lastMaxIndex = newMax;
        buildDots();
      }
      updateCarousel();
    });

    buildDots();
    updateCarousel();
  }

  function initValueCardsToggle() {
    const valueCards = document.querySelectorAll('.value-card');
    if (!valueCards.length) return;

    valueCards.forEach((card) => {
      card.addEventListener('click', () => {
        if (window.matchMedia('(hover: hover)').matches) return;
        const wasActive = card.classList.contains('is-active');
        valueCards.forEach((c) => c.classList.remove('is-active'));
        if (!wasActive) card.classList.add('is-active');
      });
    });
  }

  /* --------------------------------------------------------------------------
     Initialize
     -------------------------------------------------------------------------- */
  applyProductUrls();
  initProductsCarousel();
  initHeroTitleAnimation();
  initExplainerTextAnimations();
  initKineticButtons();
  initValueCardsToggle();
  updateHeaderState();
  updateActiveNavLink();
  initScrollReveal();
  initFaqAccordion();
})();
