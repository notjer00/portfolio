(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ========================================
  // SCROLL REVEAL
  // ========================================
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  if (!prefersReduced) {
    document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
  }

  // ========================================
  // NAVBAR — SCROLL EFFECT
  // ========================================
  const navbar = document.getElementById('navbar');

  const handleNavScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  };

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  // ========================================
  // NAVBAR — ACTIVE SECTION TRACKING
  // ========================================
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (sections.length && navLinks.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: prefersReduced ? '0px' : '-40% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // ========================================
  // MOBILE MENU TOGGLE
  // ========================================
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      menuToggle.classList.toggle('open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ========================================
  // SMOOTH SCROLL (fallback for Safari)
  // ========================================
  function getNavbarHeight() {
    return document.getElementById('navbar').getBoundingClientRect().height;
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const section = document.querySelector(targetId);
      if (!section) return;

      e.preventDefault();
      const heading = section.querySelector('h1, h2, h3, .section-label, .section-title');
      const target = heading || section;
      const navbarH = getNavbarHeight();
      const gap = 20;
      const y = target.getBoundingClientRect().top + window.scrollY - navbarH - gap;
      window.scrollTo({ top: Math.max(0, y), behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  });

  // ========================================
  // PROJECT SCREENSHOTS LIGHTBOX (POS + MT. APO)
  // ========================================
  const posLightbox = document.getElementById('posLightbox');
  if (posLightbox && !window.__posLightboxBound) {
    window.__posLightboxBound = true;

    const galleries = {
      pos: {
        label: 'ELEVATION POS • SCREEN TOUR',
        subtitle: 'ELEVATION POS & Inventory Management',
        alt: 'ELEVATION POS',
        screens: [
          { src: 'assets/pos-preview.png',  title: 'Analytics Dashboard & 7-Day Sales' },
          { src: 'assets/pos-checkout.png', title: 'POS Checkout, Variants & SKU Barcode Terminal' },
          { src: 'assets/pos-reports.png',  title: 'Sales Reports, CSV Export & Commission Breakdown' },
          { src: 'assets/pos-users.png',    title: 'Role-Based Access Control (Superadmin, Admin, Cashier)' }
        ]
      },
      mtapo: {
        label: 'MT. APO • SCREEN TOUR',
        subtitle: 'Web-Based Mt. Apo Tour Reservation System',
        alt: 'Mt. Apo Tour Reservation System',
        prototype: 'https://www.figma.com/proto/SBjsOncnBGLCncfsWYR0Ne/Mt-Apo-Tour-Reservation-Prototype?node-id=0-1&p=f&t=FZZzVSW5ACxFpTzH-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1%3A3',
        screens: [
          { src: 'assets/mt-apo-preview.png', title: 'Tour Organizer Operations & Match Review Dashboard' },
          { src: 'assets/mt-apo-landing.png', title: "Arn'z Mountain Tour Portal & Onboarding" },
          { src: 'assets/mt-apo-climber.png', title: 'Climber Dashboard & 2027 Climbing Schedule' },
          { src: 'assets/mt-apo-admin.png',   title: 'System Administration, Packages & Trail Routes' }
        ]
      },
      lto: {
        label: 'LTO LTMS • SCREEN TOUR',
        subtitle: 'LTO LTMS Portal UI/UX Redesign',
        alt: 'LTO LTMS Portal',
        prototype: 'https://www.figma.com/proto/H0VaBSIfs1XYtqycVtTJpR/LTO?node-id=97-20&starting-point-node-id=97%3A20',
        screens: [
          { src: 'assets/lto-dashboard.png', title: 'Dashboard Overview & Application Tracker' },
          { src: 'assets/lto-login.png',     title: 'LTMS Gatepass Sign-In & Office Advisory' },
          { src: 'assets/lto-register.png',  title: '5-Step License Renewal Application Flow' }
        ]
      }
    };

    const image = document.getElementById('posLightboxImage');
    const title = document.getElementById('posLightboxTitle');
    const counter = document.getElementById('posLightboxCounter');
    const dotsWrap = document.getElementById('posLightboxDots');
    const labelEl = document.getElementById('screensLightboxLabel');
    const subtitleEl = document.getElementById('screensLightboxSubtitle');
    let index = 0;
    let activeGallery = galleries.pos;

    const buildDots = () => {
      dotsWrap.innerHTML = '';
      activeGallery.screens.forEach((screen, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Go to screen ${i + 1}: ${screen.title}`);
        dot.className = `h-1.5 rounded-full transition-all cursor-pointer ${i === index ? 'w-7 theme-cta' : 'w-2 bg-zinc-500/40'}`;
        dot.addEventListener('click', () => show(i));
        dotsWrap.appendChild(dot);
      });
    };

    const render = (animate) => {
      const screen = activeGallery.screens[index];
      if (labelEl) labelEl.textContent = activeGallery.label;
      if (subtitleEl) subtitleEl.textContent = activeGallery.subtitle;
      title.textContent = screen.title;
      counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(activeGallery.screens.length).padStart(2, '0')}`;
      buildDots();

      if (animate) {
        image.classList.add('is-changing');
        setTimeout(() => {
          image.src = screen.src;
          image.alt = `${activeGallery.alt} — ${screen.title}`;
          image.classList.remove('is-changing');
        }, 140);
      } else {
        image.src = screen.src;
        image.alt = `${activeGallery.alt} — ${screen.title}`;
      }
    };

    const show = (i) => {
      const total = activeGallery.screens.length;
      index = (i + total) % total;
      render(true);
    };

    const open = (galleryKey, i = 0) => {
      const gallery = galleries[galleryKey];
      if (!gallery) return;
      activeGallery = gallery;
      const total = gallery.screens.length;
      index = ((i % total) + total) % total;
      render(false);
      posLightbox.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      if (window.lucide) window.lucide.createIcons();
    };

    const close = () => {
      posLightbox.classList.add('hidden');
      document.body.style.overflow = '';
    };

    window.openPosLightbox = (i = 0) => open('pos', i);
    window.openMtApoLightbox = (i = 0) => open('mtapo', i);
    window.openLtoLightbox = (i = 0) => open('lto', i);

    document.getElementById('posLightboxClose').addEventListener('click', close);
    document.getElementById('posLightboxPrev').addEventListener('click', () => show(index - 1));
    document.getElementById('posLightboxNext').addEventListener('click', () => show(index + 1));

    posLightbox.addEventListener('click', (e) => {
      if (e.target === posLightbox) close();
    });

    document.addEventListener('keydown', (e) => {
      const isOpen = !posLightbox.classList.contains('hidden');
      if (!isOpen) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(index - 1);
      else if (e.key === 'ArrowRight') show(index + 1);
    });
  }
})();
