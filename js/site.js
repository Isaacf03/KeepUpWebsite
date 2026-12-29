import { KEEPUP_CONFIG, detectPlatform } from './config.js';

function initSite() {
  // Hydrate support & legal email links
  document.querySelectorAll('[data-support-email]').forEach((el) => {
    const email = KEEPUP_CONFIG.supportEmail;
    el.textContent = email;
    if (el.tagName === 'A') {
      el.setAttribute('href', `mailto:${email}`);
    }
  });

  document.querySelectorAll('[data-legal-email]').forEach((el) => {
    const email = KEEPUP_CONFIG.legalEmail;
    el.textContent = email;
    if (el.tagName === 'A') {
      el.setAttribute('href', `mailto:${email}`);
    }
  });

  document.querySelectorAll('[data-deletion-email]').forEach((el) => {
    const email = KEEPUP_CONFIG.deletionEmail;
    if (el.tagName === 'A') {
      const subject = encodeURIComponent('KeepUp Account Deletion Request');
      const body = encodeURIComponent(
        'Please permanently delete my KeepUp account.\n\nSign-in method (Google / Apple / Email): \nAccount email or @username: \n',
      );
      el.setAttribute('href', `mailto:${email}?subject=${subject}&body=${body}`);
      if (el.hasAttribute('data-show-email')) {
        el.textContent = email;
      }
    } else {
      el.textContent = email;
    }
  });

  document.querySelectorAll('[data-copy-deletion-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = KEEPUP_CONFIG.deletionEmail;
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(email);
        btn.textContent = 'Copied!';
      } catch {
        btn.textContent = email;
      }
      window.setTimeout(() => {
        btn.textContent = original;
      }, 2000);
    });
  });

  document.querySelectorAll('[data-effective-date]').forEach((el) => {
    el.textContent = KEEPUP_CONFIG.legalEffectiveDate;
  });

  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // Mobile menu toggle
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.querySelector('[data-mobile-nav]');
  if (menuBtn && mobileNav) {
    const closeMenu = () => {
      menuBtn.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    };

    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  // Smart download button behavior on mobile devices
  const platform = detectPlatform();
  document.querySelectorAll('[data-smart-download]').forEach((link) => {
    if (platform === 'ios' && KEEPUP_CONFIG.appleAppStoreLive) {
      link.setAttribute('href', KEEPUP_CONFIG.appleAppStoreUrl);
    } else if (platform === 'android' && KEEPUP_CONFIG.googlePlayStoreLive) {
      link.setAttribute('href', KEEPUP_CONFIG.googlePlayStoreUrl);
    }
  });

  // Gentle scroll reveal for sections
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length > 0 && 'IntersectionObserver' in window) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
      );
      revealEls.forEach((el) => observer.observe(el));
    }
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSite);
} else {
  initSite();
}
