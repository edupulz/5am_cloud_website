/**
 * 5AM Cloud — Products Dropdown & Mobile Submenu Navigation
 */
(function () {
  'use strict';

  const dropdown = document.querySelector('.nav-dropdown');
  const trigger = document.querySelector('.nav-dropdown-trigger');
  const mobileToggle = document.querySelector('.mobile-nav-toggle');
  const mobileSubmenu = document.getElementById('mobile-products-submenu');

  // Desktop dropdown: click/keyboard toggle + Escape + outside click
  if (dropdown && trigger) {
    function setDropdownOpen(isOpen) {
      dropdown.classList.toggle('is-open', isOpen);
      trigger.setAttribute('aria-expanded', String(isOpen));
    }

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const isOpen = dropdown.classList.contains('is-open');
      setDropdownOpen(!isOpen);
    });

    dropdown.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        trigger.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target)) {
        setDropdownOpen(false);
      }
    });
  }

  // Mobile / Tablet expandable Products submenu
  if (mobileToggle && mobileSubmenu) {
    mobileToggle.addEventListener('click', () => {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileSubmenu.hidden = isExpanded;
    });
  }

  // Highlight active product link in desktop dropdown & mobile submenu
  const currentPath = window.location.pathname;
  const productLinks = document.querySelectorAll('.nav-dropdown-item, .mobile-submenu-item');
  let hasActiveProduct = false;

  productLinks.forEach((link) => {
    const href = link.getAttribute('href') || '';
    const fileName = href.split('/').pop();
    if (fileName && currentPath.endsWith(fileName)) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
      hasActiveProduct = true;
    }
  });

  if (hasActiveProduct && trigger) {
    trigger.classList.add('active');
  }
})();
