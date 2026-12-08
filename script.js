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

  // ========================================
  // CIRCULAR RADIAL THEME-TOGGLE WIPE
  // ========================================
  const themeBtn = document.getElementById('themeToggleBtn');
  if (themeBtn && !themeBtn.dataset.radialWipeBound) {
    themeBtn.dataset.radialWipeBound = 'true';

    const rootEl = document.documentElement;
    const sun = document.getElementById('sunIcon');
    const moon = document.getElementById('moonIcon');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const applyTheme = (theme) => {
      const isLight = theme === 'light';
      rootEl.classList.toggle('light', isLight);
      rootEl.classList.toggle('dark', !isLight);
      if (sun) sun.classList.toggle('hidden', isLight);
      if (moon) moon.classList.toggle('hidden', !isLight);
      try {
        localStorage.setItem('jeremy_portfolio_theme', theme);
      } catch (err) {
        /* ignore storage errors */
      }
    };

    const radialWipe = (nextTheme, x, y) => {
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      if (document.startViewTransition && !motionQuery.matches) {
        const transition = document.startViewTransition(() => applyTheme(nextTheme));
        transition.ready.then(() => {
          rootEl.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`
              ]
            },
            {
              duration: 520,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)'
            }
          );
        });
        return;
      }

      if (motionQuery.matches) {
        applyTheme(nextTheme);
        return;
      }

      const targetBg = nextTheme === 'light' ? '#EDEDEF' : '#121215';
      const curtain = document.createElement('div');
      curtain.setAttribute('aria-hidden', 'true');
      curtain.style.cssText =
        `position:fixed;inset:0;z-index:9999;pointer-events:none;background:${targetBg};` +
        `clip-path:circle(0px at ${x}px ${y}px);`;
      document.body.appendChild(curtain);

      const anim = curtain.animate(
        [
          { clipPath: `circle(0px at ${x}px ${y}px)` },
          { clipPath: `circle(${endRadius}px at ${x}px ${y}px)` }
        ],
        { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );

      anim.addEventListener('finish', () => {
        applyTheme(nextTheme);
        curtain.remove();
      });
    };

    themeBtn.addEventListener('click', (event) => {
      const nextTheme = rootEl.classList.contains('dark') ? 'light' : 'dark';
      const rect = themeBtn.getBoundingClientRect();
      const x = event.clientX || rect.left + rect.width / 2;
      const y = event.clientY || rect.top + rect.height / 2;
      radialWipe(nextTheme, x, y);
    });
  }

  // ========================================
  // SCROLL-TRIGGERED TYPEWRITER HEADINGS
  // ========================================
  const typewriterHeadings = document.querySelectorAll('section h2');
  if (typewriterHeadings.length) {
    const ensureCursor = (heading) => {
      let cursor = heading.querySelector('.typing-cursor');
      if (!cursor) {
        cursor = document.createElement('span');
        cursor.className = 'typing-cursor';
        cursor.setAttribute('aria-hidden', 'true');
        heading.appendChild(cursor);
      }
      return cursor;
    };

    if (prefersReduced) {
      typewriterHeadings.forEach((heading) => {
        ensureCursor(heading).style.animation = 'none';
      });
    } else {
      const setupHeading = (heading) => {
        const textNodes = [];
        const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
            if (node.parentElement && node.parentElement.classList.contains('typing-cursor')) {
              return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
          }
        });

        let node;
        while ((node = walker.nextNode())) {
          textNodes.push({ node, full: node.nodeValue.replace(/\s+/g, ' ').trim() });
          node.nodeValue = '';
        }

        const cursor = ensureCursor(heading);
        cursor.style.animation = 'none';
        cursor.style.opacity = '0';

        heading.__typewriter = { textNodes, cursor, started: false };
      };

      const typeHeading = (heading) => {
        const state = heading.__typewriter;
        if (!state || state.started) return;
        state.started = true;

        const chars = [];
        state.textNodes.forEach((entry, entryIndex) => {
          entry.full.split('').forEach((char) => chars.push({ entryIndex, char }));
        });

        state.cursor.style.animation = '';
        state.cursor.style.opacity = '';

        let index = 0;
        const tick = () => {
          if (index >= chars.length) return;
          const { entryIndex, char } = chars[index];
          state.textNodes[entryIndex].node.nodeValue += char;
          index += 1;
          const delay = /[.!?•]/.test(char) ? 140 : 36;
          window.setTimeout(tick, delay);
        };

        window.setTimeout(tick, 180);
      };

      if (!('IntersectionObserver' in window)) {
        typewriterHeadings.forEach(typeHeading);
      } else {
        const typeObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              typeHeading(entry.target);
              typeObserver.unobserve(entry.target);
            }
          });
        }, { threshold: 0.35, rootMargin: '0px 0px -60px 0px' });

        typewriterHeadings.forEach((heading) => {
          setupHeading(heading);
          typeObserver.observe(heading);
        });
      }
    }
  }

  // ========================================
  // BATCH 2 — 3D COVERFLOW CAROUSEL ENHANCEMENTS
  // ========================================
  const coverflowStage = document.getElementById('carouselStage');
  const coverflowPrev = document.getElementById('prevProjectBtn');
  const coverflowNext = document.getElementById('nextProjectBtn');

  if (coverflowStage && !coverflowStage.dataset.coverflowBound) {
    coverflowStage.dataset.coverflowBound = 'true';
    coverflowStage.classList.add('carousel-stage');

    if (coverflowPrev && coverflowNext) {
      coverflowStage.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          coverflowPrev.click();
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          coverflowNext.click();
        }
      });

      let swipeStartX = 0;
      let swipeStartY = 0;
      let swiping = false;

      coverflowStage.addEventListener('touchstart', (event) => {
        swipeStartX = event.changedTouches[0].screenX;
        swipeStartY = event.changedTouches[0].screenY;
        swiping = true;
      }, { passive: true });

      coverflowStage.addEventListener('touchend', (event) => {
        if (!swiping) return;
        swiping = false;
        const dx = event.changedTouches[0].screenX - swipeStartX;
        const dy = event.changedTouches[0].screenY - swipeStartY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          (dx < 0 ? coverflowNext : coverflowPrev).click();
        }
      }, { passive: true });
    }
  }

  // ========================================
  // BATCH 2 — 4x4 TECH-STACK MATRIX STAGGER REVEAL
  // ========================================
  const matrixTiles = Array.from(document.querySelectorAll('#techGrid .tech-tile'));
  if (matrixTiles.length && !matrixTiles[0].dataset.revealBound) {
    matrixTiles.forEach((tile, index) => {
      tile.dataset.revealBound = 'true';
      tile.style.setProperty('--reveal-delay', `${index * 45}ms`);
      tile.style.transitionDelay = `${index * 45}ms`;
    });

    const revealTile = (tile) => {
      tile.classList.add('is-visible');
      window.setTimeout(() => {
        tile.style.transitionDelay = '0ms';
      }, 900);
    };

    const revealAllTilesInstantly = () => {
      matrixTiles.forEach((tile) => {
        tile.style.transitionDelay = '0ms';
        tile.style.transition = 'none';
        tile.classList.add('is-visible');
      });
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          matrixTiles.forEach((tile) => {
            tile.style.transition = '';
          });
        }, 80);
      });
    };

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealAllTilesInstantly();
    } else {
      const matrixObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealTile(entry.target);
            matrixObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.01, rootMargin: '0px 0px -20px 0px' });

      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      matrixTiles.forEach((tile) => {
        const rect = tile.getBoundingClientRect();
        if (rect.top < viewportHeight && rect.bottom > 0) {
          tile.style.transitionDelay = '0ms';
          revealTile(tile);
        } else {
          matrixObserver.observe(tile);
        }
      });

      window.setTimeout(() => {
        if (matrixTiles.some((tile) => !tile.classList.contains('is-visible'))) {
          revealAllTilesInstantly();
        }
      }, 550);
    }
  }
// ========================================
  // BATCH 3 — 3D TILT & FLIP TRAIT CARD
  // ========================================
  const traitButton = document.getElementById('traitCycleBtn');
  const traitInner = document.getElementById('traitCardInner');
  if (traitButton && traitInner && !traitButton.dataset.trait3dBound) {
    traitButton.dataset.trait3dBound = 'true';

    const traitItems = [
      { title: 'Problem Solver', sub: 'Breaking complex requirements into clean modular logic.' },
      { title: 'Detail-Oriented', sub: 'Validating database integrity, edge cases, and UI alignment.' },
      { title: 'Reliable', sub: 'Shipping steady, tested work and following through on commitments.' },
      { title: 'System Builder', sub: 'Connecting front-end flows, APIs, and databases into coherent systems.' },
      { title: 'Curious', sub: 'Exploring new tools, patterns, and ML workflows to solve real problems.' }
    ];
    const traitTitleEl = document.getElementById('traitValue');
    const traitSubEl = document.getElementById('traitSub');
    const traitDotEls = document.querySelectorAll('.trait-dot');
    let traitIndex = 0;
    let tiltX = 0;
    let tiltY = 0;
    let flip = 0;
    let flipping = false;

    const paintDots = () => {
      traitDotEls.forEach((dot, idx) => {
        dot.className = idx === traitIndex
          ? 'trait-dot w-5 h-1 rounded-full theme-cta transition-all'
          : 'trait-dot w-2 h-1 rounded-full bg-zinc-500/40 transition-all';
      });
    };

    const paintContent = () => {
      const item = traitItems[traitIndex];
      if (traitTitleEl) traitTitleEl.textContent = item.title;
      if (traitSubEl) traitSubEl.textContent = item.sub;
      paintDots();
    };

    const applyTransform = () => {
      traitInner.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY + flip}deg)`;
    };

    traitButton.addEventListener('mousemove', (event) => {
      if (prefersReduced || flipping) return;
      const rect = traitButton.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      tiltY = px * 14;
      tiltX = -py * 12;
      traitInner.style.transition = 'transform 0.12s ease-out';
      applyTransform();
    });

    traitButton.addEventListener('mouseleave', () => {
      if (flipping) return;
      tiltX = 0;
      tiltY = 0;
      traitInner.style.transition = 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)';
      applyTransform();
    });

    traitButton.addEventListener('click', () => {
      if (flipping) return;
      traitIndex = (traitIndex + 1) % traitItems.length;
      if (prefersReduced) {
        paintContent();
        return;
      }
      flipping = true;
      traitButton.classList.add('is-flipping');
      tiltX = 0;
      tiltY = 0;
      flip = 90;
      traitInner.style.transition = 'transform 0.2s ease-in';
      applyTransform();
      window.setTimeout(() => {
        paintContent();
        flip = 0;
        traitInner.style.transition = 'transform 0.24s ease-out';
        applyTransform();
      }, 190);
      window.setTimeout(() => {
        flipping = false;
        traitButton.classList.remove('is-flipping');
        traitInner.style.transition = 'transform 0.18s ease-out';
      }, 440);
    });
  }

  // ========================================
  // BATCH 3 — FLOATING MINIMIZABLE MESSAGE DRAWER
  // ========================================
  const messageWindow = document.getElementById('macMessageWindow');
  if (messageWindow && !messageWindow.dataset.drawerBound) {
    messageWindow.dataset.drawerBound = 'true';

    const dockBar = document.getElementById('minimizedDockBar');
    const openBtn = document.getElementById('openMessageWindowBtn');
    const minimizeBtn = document.getElementById('minimizeMsgBtn');
    const expandBtn = document.getElementById('expandMsgBtn');
    const closeBtn = document.getElementById('closeMsgBtn');

    const setDrawerState = (state) => {
      const isOpen = state === 'open';
      const isMinimized = state === 'minimized';
      messageWindow.classList.toggle('hidden', !isOpen);
      messageWindow.classList.remove('is-open');
      if (dockBar) {
        dockBar.classList.toggle('hidden', !isMinimized);
        dockBar.classList.toggle('flex', isMinimized);
      }
      if (openBtn) openBtn.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        void messageWindow.offsetWidth;
        messageWindow.classList.add('is-open');
        if (window.lucide) window.lucide.createIcons();
      }
      if (isMinimized && window.lucide) window.lucide.createIcons();
    };

    if (openBtn) openBtn.addEventListener('click', () => setDrawerState('open'));
    if (minimizeBtn) minimizeBtn.addEventListener('click', () => setDrawerState('minimized'));
    if (dockBar) dockBar.addEventListener('click', () => setDrawerState('open'));
    if (closeBtn) closeBtn.addEventListener('click', () => setDrawerState('closed'));
    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        messageWindow.classList.toggle('max-w-md');
        messageWindow.classList.toggle('max-w-xl');
      });
    }
  }

  // ========================================
  // BATCH 3 — SCROLL REVEALS + HOVER ZOOM
  // ========================================
  if (!window.__portfolioRevealBound && !prefersReduced) {
    window.__portfolioRevealBound = true;

    const revealTargets = Array.from(
      document.querySelectorAll('#milestones .theme-card, #contact .theme-card')
    ).filter((el) => el.tagName !== 'SPAN');

    document.querySelectorAll('#journey .space-y-16 > .grid').forEach((el) => revealTargets.push(el));

    revealTargets.forEach((el, index) => {
      el.classList.add('scroll-reveal', 'zoom-card');
      el.style.setProperty('--reveal-index', String(index % 6));
      el.querySelectorAll('img, .theme-elevated').forEach((inner) => {
        if (inner.tagName === 'IMG' && inner.closest('.theme-elevated')) return;
        inner.classList.add('zoom-target');
      });
    });

    if ('IntersectionObserver' in window) {
      const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add('is-visible');
          scrollObserver.unobserve(el);
          window.setTimeout(() => {
            el.classList.remove('scroll-reveal', 'is-visible');
          }, 1100);
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

      revealTargets.forEach((el) => scrollObserver.observe(el));
    } else {
      revealTargets.forEach((el) => el.classList.remove('scroll-reveal'));
    }
  }

  // ========================================
  // BATCH 3 — LEFT-EDGE KUDOS PILL
  // ========================================
  const kudosBtn = document.getElementById('kudosPill');
  if (kudosBtn && !kudosBtn.dataset.kudosBound) {
    kudosBtn.dataset.kudosBound = 'true';

    const kudosCountEl = document.getElementById('kudosCount');
    const kudosPlusEl = document.getElementById('kudosPlus');
    const KUDOS_STORAGE_KEY = 'jeremy_portfolio_kudos';
    let kudosTotal = 0;

    try {
      kudosTotal = parseInt(window.localStorage.getItem(KUDOS_STORAGE_KEY) || '0', 10) || 0;
    } catch (err) {
      kudosTotal = 0;
    }

    if (kudosCountEl) kudosCountEl.textContent = String(kudosTotal);

    kudosBtn.addEventListener('click', () => {
      kudosTotal += 1;
      if (kudosCountEl) kudosCountEl.textContent = String(kudosTotal);
      try {
        window.localStorage.setItem(KUDOS_STORAGE_KEY, String(kudosTotal));
      } catch (err) {
        /* ignore storage errors */
      }

      if (kudosPlusEl) {
        kudosPlusEl.classList.remove('is-popping');
        void kudosPlusEl.offsetWidth;
        kudosPlusEl.classList.add('is-popping');
      }

      kudosBtn.classList.remove('is-bumped');
      void kudosBtn.offsetWidth;
      kudosBtn.classList.add('is-bumped');

      window.setTimeout(() => {
        kudosBtn.classList.remove('is-bumped');
        if (kudosPlusEl) kudosPlusEl.classList.remove('is-popping');
      }, 950);
    });
  }
})();
