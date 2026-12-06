/**
 * Alamsyah Portfolio — UI Interactions, Theme Switcher, Scroll Animations & Modal
 */

(function () {
  'use strict';

  // 1. Dynamic footer year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Theme Toggle (Dark / Light)
  const themeToggle = document.getElementById('themeToggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('alamsyah-theme', theme);
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'light' ? '#F8FAFC' : '#090B10');
    }
    window.dispatchEvent(new CustomEvent('alamsyah:themechange', { detail: { theme } }));
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      setTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // 3. Scroll Progress Bar & Sticky Header State
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgress');
  let scrollTicking = false;

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }
    if (header) {
      header.classList.toggle('scrolled', scrollTop > 16);
    }
    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        requestAnimationFrame(updateScrollUI);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateScrollUI();

  // 4. Mobile Navigation Drawer
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenuClose = document.getElementById('mobileMenuClose');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileBackdrop = document.getElementById('mobileBackdrop');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function openMobileMenu() {
    if (!mobileDrawer || !mobileBackdrop) return;
    mobileBackdrop.hidden = false;
    requestAnimationFrame(() => {
      mobileBackdrop.classList.add('open');
      mobileDrawer.classList.add('open');
    });
    mobileDrawer.setAttribute('aria-hidden', 'false');
    mobileMenuBtn?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    if (!mobileDrawer || !mobileBackdrop) return;
    mobileBackdrop.classList.remove('open');
    mobileDrawer.classList.remove('open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (!mobileDrawer.classList.contains('open')) {
        mobileBackdrop.hidden = true;
      }
    }, 260);
  }

  mobileMenuBtn?.addEventListener('click', openMobileMenu);
  mobileMenuClose?.addEventListener('click', closeMobileMenu);
  mobileBackdrop?.addEventListener('click', closeMobileMenu);
  mobileNavLinks.forEach((link) => link.addEventListener('click', closeMobileMenu));

  // 5. Active Navigation Scroll-Spy
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link');
  const sections = Array.from(navLinks)
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
            });
          }
        });
      },
      { rootMargin: '-32% 0px -55% 0px' }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }

  // 6. Scroll Reveal Animations
  const revealEls = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.getAttribute('data-delay') || 0);
          if (delay > 0) {
            el.style.transitionDelay = `${delay}ms`;
          }
          el.classList.add('is-visible');
          observer.unobserve(el);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // 7. Subtle Card Cursor Glow (Desktop Fine Pointers Only)
  if (window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion) {
    const cards = document.querySelectorAll('.card');
    cards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      });
    });
  }

  // 8. YouTube Demo Video Modal
  const videoModal = document.getElementById('videoModal');
  const videoBackdrop = document.getElementById('videoModalBackdrop');
  const closeVideoBtn = document.getElementById('closeVideoModal');
  const openVideoBtn = document.getElementById('openVideoModal');
  const previewVideoTrigger = document.getElementById('previewVideoTrigger');
  const youtubeFrame = document.getElementById('youtubeFrame');
  const YOUTUBE_EMBED_URL = 'https://www.youtube.com/embed/8cgXI85lH3w?autoplay=1&rel=0';

  function openVideoModal() {
    if (!videoModal || !youtubeFrame) return;
    youtubeFrame.src = YOUTUBE_EMBED_URL;
    videoModal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeVideoBtn?.focus();
  }

  function closeVideoModal() {
    if (!videoModal || !youtubeFrame) return;
    videoModal.hidden = true;
    youtubeFrame.src = '';
    document.body.style.overflow = '';
  }

  openVideoBtn?.addEventListener('click', openVideoModal);
  previewVideoTrigger?.addEventListener('click', openVideoModal);
  closeVideoBtn?.addEventListener('click', closeVideoModal);
  videoBackdrop?.addEventListener('click', closeVideoModal);

  // 9. Live Website Metadata Preview Sync (Open Graph image & favicon via Microlink, cached 24h)
  const META_CACHE_TTL = 24 * 60 * 60 * 1000;
  const projectCards = document.querySelectorAll('.project-card[data-preview-url]');

  function applyLiveMetadata(card, meta) {
    const media = card.querySelector('.preview-media');
    const img = card.querySelector('.preview-og-img');
    const favicon = card.querySelector('.site-favicon');

    if (meta.logo && favicon) {
      favicon.src = meta.logo;
      favicon.style.display = '';
    }

    if (meta.image && img && media) {
      const isSvgLogo = /\.svg(\?|$)/i.test(meta.image);
      const probe = new Image();
      probe.onload = () => {
        img.src = meta.image;
        if (meta.title) img.alt = meta.title;
        media.classList.remove('is-fallback');
        media.classList.toggle('is-logo-mode', isSvgLogo);
      };
      probe.src = meta.image;
    }
  }

  projectCards.forEach((card) => {
    const targetUrl = card.getAttribute('data-preview-url');
    if (!targetUrl) return;

    const cacheKey = `alamsyah-og:${targetUrl}`;
    try {
      const cachedRaw = localStorage.getItem(cacheKey);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && Date.now() - cached.ts < META_CACHE_TTL) {
          applyLiveMetadata(card, cached.data);
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    fetch(`https://api.microlink.io/?url=${encodeURIComponent(targetUrl)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!json || json.status !== 'success' || !json.data) return;
        const meta = {
          title: json.data.title || '',
          image: json.data.image?.url || '',
          logo: json.data.logo?.url || '',
        };
        applyLiveMetadata(card, meta);
        try {
          localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: meta }));
        } catch {
          // Ignore storage quota errors
        }
      })
      .catch(() => {
        // Keep initial preloaded OG image / fallback gracefully
      });
  });

  // 10. Copy Email Button in Let's Connect
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyEmailLabel = document.getElementById('copyEmailLabel');

  if (copyEmailBtn) {
    let resetTimer = null;
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-email') || '';
      if (!email) return;

      let ok = false;
      try {
        await navigator.clipboard.writeText(email);
        ok = true;
      } catch {
        const tmp = document.createElement('textarea');
        tmp.value = email;
        tmp.setAttribute('readonly', '');
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        try {
          ok = document.execCommand('copy');
        } catch {
          ok = false;
        }
        document.body.removeChild(tmp);
      }

      if (ok && copyEmailLabel) {
        copyEmailBtn.classList.add('copied');
        copyEmailLabel.textContent = 'Copied!';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyEmailBtn.classList.remove('copied');
          copyEmailLabel.textContent = 'Copy email';
        }, 2000);
      }
    });
  }

  // Close overlays on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (videoModal && !videoModal.hidden) {
      closeVideoModal();
    }
    if (mobileDrawer?.classList.contains('open')) {
      closeMobileMenu();
    }
  });
})();
