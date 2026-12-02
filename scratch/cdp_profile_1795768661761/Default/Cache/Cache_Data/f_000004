/**
 * RINSHAN — Multimedia Specialist Portfolio
 * Production JavaScript Engine
 * Integrates: Lenis Smooth Scroll, GSAP 3, ScrollTrigger, NLE Timeline Engine,
 * WebGL Shaders, Custom Magnetic Cursor, Custom HTML5 Lightbox Player, & Dynamic Archive.
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ---------------------------------------------------------------------------
  // 01. PREFERS REDUCED MOTION & DEVICE DETECTION
  // ---------------------------------------------------------------------------
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

  // ---------------------------------------------------------------------------
  // 02. LENIS SMOOTH SCROLLING SETUP
  // ---------------------------------------------------------------------------
  let lenis = null;
  if (!prefersReducedMotion && typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
      infinite: false,
    });
    window.lenis = lenis;

    // Synchronize Lenis with GSAP ScrollTrigger
    if (typeof ScrollTrigger !== 'undefined' && typeof gsap !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  // Smooth scroll helper for anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId && targetId !== '#' && document.querySelector(targetId)) {
        e.preventDefault();
        const targetEl = document.querySelector(targetId);
        if (lenis) {
          lenis.scrollTo(targetEl, { offset: -60 });
        } else {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
        closeMobileNav();
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 03. SHORT CINEMATIC PRELOADER
  // ---------------------------------------------------------------------------
  const preloader = document.getElementById('preloader');
  const preloaderCounter = document.getElementById('preloader-counter');
  const preloaderFill = document.getElementById('preloader-bar-fill');

  function runPreloader() {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 9) + 4;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        if (preloaderCounter) preloaderCounter.textContent = '100%';
        if (preloaderFill) preloaderFill.style.width = '100%';

        setTimeout(() => {
          if (preloader) {
            preloader.classList.add('loaded');
            revealHero();
          }
        }, 280);
      } else {
        if (preloaderCounter) preloaderCounter.textContent = `${progress}%`;
        if (preloaderFill) preloaderFill.style.width = `${progress}%`;
      }
    }, 30);
  }

  runPreloader();

  // ---------------------------------------------------------------------------
  // 04. HERO HEADLINE LINE-BY-LINE REVEAL (GSAP)
  // ---------------------------------------------------------------------------
  function revealHero() {
    if (!document.querySelector('.hero-headline-line')) return;
    if (prefersReducedMotion || typeof gsap === 'undefined') {
      document.querySelectorAll('.hero-headline-line').forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });

    heroTl.from('.hero-headline-line', {
      yPercent: 130,
      opacity: 0,
      duration: 1.2,
      stagger: 0.16,
      rotateX: -10,
    })
    .from('.hero-top-ribbon', {
      y: -20,
      opacity: 0,
      duration: 0.8,
    }, '-=0.8')
    .from('.hero-roles', {
      y: 20,
      opacity: 0,
      duration: 0.8,
    }, '-=0.6')
    .from('.hero-cta-cluster .magnetic-wrap', {
      y: 30,
      opacity: 0,
      duration: 0.8,
      stagger: 0.12,
    }, '-=0.6')
    .from('.hero-bottom-ribbon', {
      y: 20,
      opacity: 0,
      duration: 0.8,
    }, '-=0.6');
  }

  // ---------------------------------------------------------------------------
  // 05. SCROLL PROGRESS BAR & NAV VISIBILITY
  // ---------------------------------------------------------------------------
  const progressBar = document.getElementById('scroll-progress');
  const siteHeader = document.getElementById('site-header');
  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (currentScrollY / docHeight) * 100 : 0;

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }

    // Nav hide on scroll down / show on scroll up
    if (siteHeader) {
      if (currentScrollY > 100) {
        if (currentScrollY > lastScrollY && currentScrollY - lastScrollY > 8) {
          siteHeader.classList.add('nav-hidden');
        } else if (lastScrollY - currentScrollY > 8) {
          siteHeader.classList.remove('nav-hidden');
        }
      } else {
        siteHeader.classList.remove('nav-hidden');
      }
    }

    lastScrollY = currentScrollY;
  }, { passive: true });

  // ---------------------------------------------------------------------------
  // 06. MOBILE NAVIGATION DRAWER
  // ---------------------------------------------------------------------------
  const navMobileToggle = document.getElementById('nav-mobile-toggle');
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');

  function openMobileNav() {
    if (navMobileToggle && mobileNavDrawer) {
      navMobileToggle.classList.add('active');
      navMobileToggle.setAttribute('aria-expanded', 'true');
      mobileNavDrawer.classList.add('open');
      if (lenis) lenis.stop();
    }
  }

  function closeMobileNav() {
    if (navMobileToggle && mobileNavDrawer) {
      navMobileToggle.classList.remove('active');
      navMobileToggle.setAttribute('aria-expanded', 'false');
      mobileNavDrawer.classList.remove('open');
      if (lenis) lenis.start();
    }
  }

  if (navMobileToggle) {
    navMobileToggle.addEventListener('click', () => {
      const isOpen = navMobileToggle.classList.contains('active');
      if (isOpen) {
        closeMobileNav();
      } else {
        openMobileNav();
      }
    });
  }

  document.querySelectorAll('.mobile-nav-item').forEach((item) => {
    item.addEventListener('click', closeMobileNav);
  });

  // ---------------------------------------------------------------------------
  // 07. CUSTOM CINEMATIC CURSOR
  // ---------------------------------------------------------------------------
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');

  if (!isTouchDevice && cursorDot && cursorRing) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });

    function updateCursorRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;

      requestAnimationFrame(updateCursorRing);
    }
    requestAnimationFrame(updateCursorRing);

    function bindCursorHovers() {
      const interactiveTargets = document.querySelectorAll('a, button, input, textarea, .filter-btn, .service-row, .contact-card, .timeline-clip');
      interactiveTargets.forEach((target) => {
        target.addEventListener('mouseenter', () => document.body.classList.add('is-hovering'));
        target.addEventListener('mouseleave', () => document.body.classList.remove('is-hovering'));
      });

      const projectCards = document.querySelectorAll('.project-card');
      projectCards.forEach((card) => {
        card.addEventListener('mouseenter', () => document.body.classList.add('is-card-hover'));
        card.addEventListener('mouseleave', () => document.body.classList.remove('is-card-hover'));
      });
    }

    bindCursorHovers();
    window.bindCursorHovers = bindCursorHovers;

    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '1';
    });
  }

  // ---------------------------------------------------------------------------
  // 08. MAGNETIC BUTTON EFFECT
  // ---------------------------------------------------------------------------
  if (!isTouchDevice && !prefersReducedMotion) {
    const magneticElements = document.querySelectorAll('.magnetic-wrap');
    magneticElements.forEach((el) => {
      el.addEventListener('mousemove', function (e) {
        const rect = this.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const deltaX = (e.clientX - centerX) * 0.35;
        const deltaY = (e.clientY - centerY) * 0.35;

        if (typeof gsap !== 'undefined') {
          gsap.to(this, {
            x: deltaX,
            y: deltaY,
            duration: 0.3,
            ease: 'power2.out',
          });
        }
      });

      el.addEventListener('mouseleave', function () {
        if (typeof gsap !== 'undefined') {
          gsap.to(this, {
            x: 0,
            y: 0,
            duration: 0.6,
            ease: 'elastic.out(1, 0.4)',
          });
        }
      });
    });
  }

  // ---------------------------------------------------------------------------
  // 09. SECTION SCROLL REVEALS & PARALLAX (GSAP SCROLLTRIGGER)
  // ---------------------------------------------------------------------------
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
    gsap.registerPlugin(ScrollTrigger);
    window.ScrollTrigger = ScrollTrigger;
    window.gsap = gsap;

    document.querySelectorAll('.reveal-section').forEach((section) => {
      const header = section.querySelector('.section-slate-header');
      const children = section.querySelectorAll('.reveal-child');

      if (header) {
        gsap.fromTo(header,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: header,
              start: 'top 90%',
              once: true,
            },
          }
        );
      }

      children.forEach((child, index) => {
        gsap.fromTo(child,
          { y: 35, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            delay: (index % 4) * 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: child,
              start: 'top 92%',
              once: true,
            },
          }
        );
      });
    });

    // Project Cards: Clip-path Image Reveal & Parallax
    function initCardAnimations() {
      document.querySelectorAll('.project-card').forEach((card) => {
        const mediaBox = card.querySelector('.project-media-box');
        const thumb = card.querySelector('.project-thumb');

        if (mediaBox && !mediaBox.dataset.animated) {
          mediaBox.dataset.animated = 'true';
          gsap.fromTo(mediaBox, 
            { clipPath: 'inset(100% 0% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 1.1,
              ease: 'power3.inOut',
              scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none none',
              },
            }
          );
        }

        if (thumb && !thumb.dataset.parallax) {
          thumb.dataset.parallax = 'true';
          gsap.fromTo(thumb, 
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }
      });
    }

    initCardAnimations();
    window.initCardAnimations = initCardAnimations;
  }

  // ---------------------------------------------------------------------------
  // 10. PROJECT VIDEO PREVIEWS (HOVER-ONLY LAZY LOADING)
  // ---------------------------------------------------------------------------
  function attachHoverVideoPreviews() {
    document.querySelectorAll('.project-card').forEach((card) => {
      const video = card.querySelector('.project-video-preview');
      if (video) {
        const previewSrc = video.getAttribute('data-preview-src');

        card.addEventListener('mouseenter', () => {
          if (previewSrc && (!video.src || video.src === '')) {
            video.src = previewSrc;
            video.load();
          }
          video.currentTime = 0;
          const playPromise = video.play();
          if (playPromise !== undefined) {
            playPromise.catch(() => {});
          }
        });

        card.addEventListener('mouseleave', () => {
          video.pause();
        });
      }
    });
  }

  attachHoverVideoPreviews();
  window.attachHoverVideoPreviews = attachHoverVideoPreviews;

  // ---------------------------------------------------------------------------
  // 11. DYNAMIC RENDERING OF WORKS (FOR works.html)
  // ---------------------------------------------------------------------------
  const allWorksGrid = document.getElementById('all-works-grid');
  const worksCountLabel = document.getElementById('works-count-label');

  // Calculates 4-card repeating cycle positions and handles solitary trailing cards
  function updateWorksGridPositions(container) {
    const grid = container || document.getElementById('all-works-grid');
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('.project-card')).filter((card) => {
      return card.style.display !== 'none' && !card.classList.contains('hidden');
    });

    const total = cards.length;
    cards.forEach((card, index) => {
      const pos = index % 4;
      card.setAttribute('data-pos', String(pos));

      // Clean existing column classes
      card.classList.remove('col-8', 'col-4', 'col-5', 'col-7', 'col-12');

      const mediaBox = card.querySelector('.project-media-box');
      if (mediaBox) {
        mediaBox.classList.remove('aspect-widescreen', 'aspect-portrait', 'aspect-anamorphic', 'aspect-tall');
      }

      // If total count is odd and this is the solitary last card in its row, span full width
      if (total % 2 === 1 && index === total - 1) {
        card.setAttribute('data-last-single', 'true');
        card.classList.add('col-12');
        if (mediaBox) mediaBox.classList.add('aspect-anamorphic');
      } else {
        card.removeAttribute('data-last-single');
        if (pos === 0) {
          card.classList.add('col-8');
          if (mediaBox) mediaBox.classList.add('aspect-widescreen');
        } else if (pos === 1) {
          card.classList.add('col-4');
          if (mediaBox) mediaBox.classList.add('aspect-portrait');
        } else if (pos === 2) {
          card.classList.add('col-5');
          if (mediaBox) mediaBox.classList.add('aspect-portrait');
        } else if (pos === 3) {
          card.classList.add('col-7');
          if (mediaBox) mediaBox.classList.add('aspect-widescreen');
        }
      }
    });
  }
  window.updateWorksGridPositions = updateWorksGridPositions;

  if (allWorksGrid && typeof portfolioWorks !== 'undefined') {
    allWorksGrid.innerHTML = portfolioWorks.map((work, index) => {
      const specsBadges = (work.specs || []).map(spec => `<span class="badge-pill">${spec}</span>`).join(' ');

      return `
        <article class="project-card reveal-child" data-id="${work.id}" data-category="${work.category}" tabindex="0">
          <div class="project-media-box">
            <img src="${work.thumbnail}" alt="${work.title}" class="project-thumb" loading="lazy" />
            ${work.videoSrc ? `<video class="project-video-preview" muted loop playsinline preload="none" data-preview-src="${work.videoSrc}"></video>` : ''}
            <div class="project-scrim"></div>

            <div class="project-badges">
              ${specsBadges}
            </div>

            <div class="project-hover-trigger">
              <div class="play-bubble">
                <span class="material-symbols-outlined text-[28px]">${work.videoSrc || work.youtubeId ? 'play_arrow' : 'visibility'}</span>
              </div>
            </div>
          </div>

          <div class="project-info-bar">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="label-caps text-primary">${work.categoryLabel}</span>
                <span class="technical-code text-secondary-muted">• ${work.year}</span>
              </div>
              <h3 class="project-title">${work.title}</h3>
            </div>

            <div class="flex items-center gap-4">
              <span class="technical-code text-secondary-muted hidden sm:inline-block">${work.duration}</span>
              <div class="w-8 h-8 rounded-full bg-surface-high flex items-center justify-center text-secondary">
                <span class="material-symbols-outlined text-[18px]">${work.videoSrc || work.youtubeId ? 'play_arrow' : 'visibility'}</span>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    updateWorksGridPositions(allWorksGrid);

    if (worksCountLabel) {
      worksCountLabel.textContent = `${portfolioWorks.length} PROJECTS CATALOGUED`;
    }

    if (window.bindCursorHovers) window.bindCursorHovers();
    if (window.attachHoverVideoPreviews) window.attachHoverVideoPreviews();
    if (window.initCardAnimations) window.initCardAnimations();
  }

  // ---------------------------------------------------------------------------
  // 12. PORTFOLIO FILTER TABS (WORKS.HTML & INDEX.HTML)
  // ---------------------------------------------------------------------------
  const filterButtons = document.querySelectorAll('.filter-btn');
  const noWorksMsg = document.getElementById('no-works-msg');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filterValue = btn.getAttribute('data-filter');
      const cards = allWorksGrid ? allWorksGrid.querySelectorAll('.project-card') : document.querySelectorAll('.project-card');
      let visibleCount = 0;
      const visibleCards = [];

      cards.forEach((card) => {
        const category = card.getAttribute('data-category') || '';
        if (filterValue === 'all' || category.includes(filterValue)) {
          card.style.display = 'flex';
          visibleCount++;
          visibleCards.push(card);
        } else {
          card.style.display = 'none';
        }
      });

      if (allWorksGrid) {
        updateWorksGridPositions(allWorksGrid);
      }

      if (visibleCards.length > 0 && typeof gsap !== 'undefined') {
        gsap.fromTo(visibleCards, 
          { opacity: 0, y: 15, scale: 0.98 }, 
          { opacity: 1, y: 0, scale: 1, duration: 0.35, stagger: 0.04, ease: 'power2.out' }
        );
      }

      if (noWorksMsg) {
        if (visibleCount === 0) {
          noWorksMsg.classList.remove('hidden');
        } else {
          noWorksMsg.classList.add('hidden');
        }
      }

      if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.refresh();
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 13. "THE TIMELINE" PINNED SCROLL-DRIVEN NLE ANIMATION (03 / PROCESS)
  // ---------------------------------------------------------------------------
  const timelineSection = document.getElementById('timeline');
  const timelinePlayhead = document.getElementById('timeline-playhead');
  const timelineTimecode = document.getElementById('timeline-timecode');
  const timelineClips = document.querySelectorAll('.timeline-clip');

  if (timelineSection && timelinePlayhead && typeof ScrollTrigger !== 'undefined' && typeof gsap !== 'undefined') {
    if (!prefersReducedMotion) {
      // Pin timeline section and drive playhead across width
      ScrollTrigger.create({
        trigger: timelineSection,
        pin: true,
        start: 'top top',
        end: '+=1600',
        scrub: 0.8,
        onUpdate: (self) => {
          const progress = self.progress; // 0 to 1
          const playheadPct = progress * 100;

          // Scrub the playhead from 0% to 100% of the tracks area
          timelinePlayhead.style.left = `${playheadPct}%`;

          // Format Timecode: 00:00:00:00 to 00:03:00:00 (3 mins @ 24fps)
          const totalFrames = Math.floor(progress * 3 * 60 * 24);
          const frames = totalFrames % 24;
          const totalSeconds = Math.floor(totalFrames / 24);
          const seconds = totalSeconds % 60;
          const minutes = Math.floor(totalSeconds / 60);

          const ff = frames < 10 ? `0${frames}` : `${frames}`;
          const ss = seconds < 10 ? `0${seconds}` : `${seconds}`;
          const mm = minutes < 10 ? `0${minutes}` : `${minutes}`;
          if (timelineTimecode) {
            timelineTimecode.textContent = `00:${mm}:${ss}:${ff}`;
          }

          // Light up clips as playhead passes them
          timelineClips.forEach((clip) => {
            const triggerPct = parseFloat(clip.getAttribute('data-trigger-pct')) || 0;
            if (playheadPct >= triggerPct) {
              clip.classList.add('is-active');
            } else {
              clip.classList.remove('is-active');
            }
          });
        },
      });
    } else {
      // Prefers reduced motion: light up clips statically
      timelineClips.forEach(clip => clip.classList.add('is-active'));
      if (timelineTimecode) timelineTimecode.textContent = '00:01:30:12';
    }
  }

  // ---------------------------------------------------------------------------
  // 14. STATS COUNTER UP ANIMATION (TRUE CV STATS)
  // ---------------------------------------------------------------------------
  const statNumbers = document.querySelectorAll('.stat-number');
  if (typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
    statNumbers.forEach((statEl) => {
      const targetVal = parseInt(statEl.getAttribute('data-target'), 10);
      const suffix = statEl.getAttribute('data-suffix') || '';

      if (!isNaN(targetVal)) {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: targetVal,
          duration: 2.0,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: statEl,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
          onUpdate: () => {
            statEl.textContent = `${Math.floor(obj.val)}${suffix}`;
          },
        });
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 15. CUSTOM LIGHTBOX PLAYER (DYNAMIC VIDEO SHAPE AUTO-DETECTION & IMAGE SUPPORT)
  // ---------------------------------------------------------------------------
  const videoModal = document.getElementById('video-modal');
  const videoModalInner = document.getElementById('video-modal-inner');
  const videoModalClose = document.getElementById('video-modal-close');
  const html5PlayerContainer = document.getElementById('html5-player-container');
  const lightboxVideo = document.getElementById('lightbox-video');
  const lightboxImage = document.getElementById('lightbox-image');
  const videoCenterPlay = document.getElementById('video-center-play');
  const videoPlayBtn = document.getElementById('video-play-btn');
  const videoMuteBtn = document.getElementById('video-mute-btn');
  const videoFullscreenBtn = document.getElementById('video-fullscreen-btn');
  const videoScrubber = document.getElementById('video-scrubber');
  const videoProgressFill = document.getElementById('video-progress-fill');
  const videoBuffered = document.getElementById('video-buffered');
  const videoCurrTime = document.getElementById('video-curr-time');
  const videoDurTime = document.getElementById('video-dur-time');
  const videoModalFrame = document.getElementById('video-modal-frame');

  function formatTime(seconds) {
    if (isNaN(seconds) || seconds === Infinity) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  // Dynamically size the lightbox based on real videoWidth & videoHeight
  function applyVideoDimensions(video) {
    if (!video || !videoModalInner) return;
    const vWidth = video.videoWidth;
    const vHeight = video.videoHeight;
    if (!vWidth || !vHeight) return;

    const aspect = vWidth / vHeight;
    const isPortrait = vHeight > vWidth;

    const winW = window.innerWidth;
    const winH = window.innerHeight;

    if (isPortrait) {
      // Portrait 9:16 video: tall player that fits the screen height comfortably,
      // leaving top room for the close button, centered with no side bars.
      videoModalInner.classList.add('is-portrait');
      videoModalInner.classList.remove('is-landscape', 'is-vertical');

      const maxH = Math.min(winH * 0.82, winH - 95);
      const maxW = winW * 0.90;

      let targetH = maxH;
      let targetW = targetH * aspect;

      if (targetW > maxW) {
        targetW = maxW;
        targetH = targetW / aspect;
      }

      targetW = Math.round(targetW);
      targetH = Math.round(targetH);

      videoModalInner.style.width = `${targetW}px`;
      videoModalInner.style.height = `${targetH}px`;
      videoModalInner.style.maxWidth = '90vw';
      videoModalInner.style.maxHeight = '85vh';
      videoModalInner.style.aspectRatio = `${vWidth} / ${vHeight}`;
    } else {
      // Landscape video: wide player, max about 90vw by 80vh.
      videoModalInner.classList.add('is-landscape');
      videoModalInner.classList.remove('is-portrait', 'is-vertical');

      const maxW = Math.min(winW * 0.90, 1200);
      const maxH = Math.min(winH * 0.80, winH - 95);

      let targetW = maxW;
      let targetH = targetW / aspect;

      if (targetH > maxH) {
        targetH = maxH;
        targetW = targetH * aspect;
      }

      targetW = Math.round(targetW);
      targetH = Math.round(targetH);

      videoModalInner.style.width = `${targetW}px`;
      videoModalInner.style.height = `${targetH}px`;
      videoModalInner.style.maxWidth = '90vw';
      videoModalInner.style.maxHeight = '80vh';
      videoModalInner.style.aspectRatio = `${vWidth} / ${vHeight}`;
    }
  }

  // Sizing for high-resolution static artwork/image works
  function applyImageDimensions(img) {
    if (!img || !videoModalInner) return;
    const iWidth = img.naturalWidth || 1200;
    const iHeight = img.naturalHeight || 800;
    const aspect = iWidth / iHeight;
    const isPortrait = iHeight > iWidth;
    const winW = window.innerWidth;
    const winH = window.innerHeight;

    const maxH = Math.min(winH * (isPortrait ? 0.82 : 0.80), winH - 95);
    const maxW = Math.min(winW * 0.90, isPortrait ? 600 : 1200);

    let targetW = maxW;
    let targetH = targetW / aspect;

    if (targetH > maxH) {
      targetH = maxH;
      targetW = targetH * aspect;
    }

    targetW = Math.round(targetW);
    targetH = Math.round(targetH);

    videoModalInner.style.width = `${targetW}px`;
    videoModalInner.style.height = `${targetH}px`;
    videoModalInner.style.maxWidth = '90vw';
    videoModalInner.style.maxHeight = '85vh';
    videoModalInner.style.aspectRatio = `${iWidth} / ${iHeight}`;

    if (isPortrait) {
      videoModalInner.classList.add('is-portrait');
      videoModalInner.classList.remove('is-landscape');
    } else {
      videoModalInner.classList.add('is-landscape');
      videoModalInner.classList.remove('is-portrait');
    }
  }

  function openVideoModal(workOrId) {
    if (!videoModal) return;

    let work = null;
    if (typeof portfolioWorks !== 'undefined') {
      work = portfolioWorks.find(w => w.id === workOrId);
    }

    const videoSrc = work ? work.videoSrc : (typeof workOrId === 'string' && workOrId.endsWith('.mp4') ? workOrId : '');
    const youtubeId = work ? work.youtubeId : '';
    const imageSrc = work ? (work.poster || work.thumbnail) : '';

    // Playback strategy
    if (videoSrc) {
      // Local HTML5 video
      if (lightboxImage) {
        lightboxImage.classList.add('hidden');
        lightboxImage.src = '';
      }
      if (videoModalFrame) {
        videoModalFrame.classList.add('hidden');
        videoModalFrame.src = '';
      }
      if (html5PlayerContainer && lightboxVideo) {
        html5PlayerContainer.classList.remove('hidden');

        // Automatically detect real video shape on loadedmetadata
        lightboxVideo.onloadedmetadata = () => {
          applyVideoDimensions(lightboxVideo);
        };

        lightboxVideo.src = videoSrc;
        lightboxVideo.load();
        lightboxVideo.currentTime = 0;

        // If metadata already available
        if (lightboxVideo.videoWidth > 0) {
          applyVideoDimensions(lightboxVideo);
        }

        lightboxVideo.play().then(() => {
          html5PlayerContainer.classList.remove('is-paused');
          if (videoPlayBtn) videoPlayBtn.innerHTML = '<span class="material-symbols-outlined text-[22px]">pause</span>';
        }).catch(() => {
          html5PlayerContainer.classList.add('is-paused');
          if (videoPlayBtn) videoPlayBtn.innerHTML = '<span class="material-symbols-outlined text-[22px]">play_arrow</span>';
        });
      }
    } else if (youtubeId) {
      // YouTube NoCookie fallback embed (defaults to 16:9 widescreen)
      if (html5PlayerContainer && lightboxVideo) {
        lightboxVideo.pause();
        lightboxVideo.removeAttribute('src');
        html5PlayerContainer.classList.add('hidden');
      }
      if (lightboxImage) {
        lightboxImage.classList.add('hidden');
        lightboxImage.src = '';
      }
      if (videoModalFrame) {
        videoModalFrame.classList.remove('hidden');
        videoModalFrame.src = `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`;
        if (videoModalInner) {
          videoModalInner.classList.add('is-landscape');
          videoModalInner.classList.remove('is-portrait', 'is-vertical');
          const maxW = Math.min(window.innerWidth * 0.90, 1100);
          const maxH = Math.min(window.innerHeight * 0.80, window.innerHeight - 95);
          let targetW = maxW;
          let targetH = targetW / (16 / 9);
          if (targetH > maxH) {
            targetH = maxH;
            targetW = targetH * (16 / 9);
          }
          videoModalInner.style.width = `${Math.round(targetW)}px`;
          videoModalInner.style.height = `${Math.round(targetH)}px`;
          videoModalInner.style.maxWidth = '90vw';
          videoModalInner.style.maxHeight = '80vh';
          videoModalInner.style.aspectRatio = '16 / 9';
        }
      }
    } else if (imageSrc) {
      // Static image artwork
      if (html5PlayerContainer && lightboxVideo) {
        lightboxVideo.pause();
        lightboxVideo.removeAttribute('src');
        html5PlayerContainer.classList.add('hidden');
      }
      if (videoModalFrame) {
        videoModalFrame.src = '';
        videoModalFrame.classList.add('hidden');
      }
      if (lightboxImage) {
        lightboxImage.classList.remove('hidden');
        lightboxImage.onload = () => {
          applyImageDimensions(lightboxImage);
        };
        lightboxImage.src = imageSrc;
        if (lightboxImage.naturalWidth > 0) {
          applyImageDimensions(lightboxImage);
        }
      }
    }

    videoModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
  }

  function closeVideoModal() {
    if (!videoModal) return;

    if (lightboxVideo) {
      lightboxVideo.pause();
      lightboxVideo.onloadedmetadata = null;
      lightboxVideo.removeAttribute('src');
      lightboxVideo.load();
    }
    if (videoModalFrame) {
      videoModalFrame.src = '';
      videoModalFrame.classList.add('hidden');
    }
    if (lightboxImage) {
      lightboxImage.src = '';
      lightboxImage.onload = null;
      lightboxImage.classList.add('hidden');
    }

    if (videoModalInner) {
      videoModalInner.style.width = '';
      videoModalInner.style.height = '';
      videoModalInner.style.maxWidth = '';
      videoModalInner.style.maxHeight = '';
      videoModalInner.style.aspectRatio = '';
      videoModalInner.classList.remove('is-portrait', 'is-landscape', 'is-vertical');
    }

    videoModal.classList.remove('open');
    document.body.style.overflow = '';
    if (lenis) lenis.start();
  }

  // Recalculate dimensions on window resize if modal is open
  window.addEventListener('resize', () => {
    if (videoModal && videoModal.classList.contains('open')) {
      if (lightboxVideo && !html5PlayerContainer.classList.contains('hidden') && lightboxVideo.videoWidth > 0) {
        applyVideoDimensions(lightboxVideo);
      } else if (lightboxImage && !lightboxImage.classList.contains('hidden') && lightboxImage.naturalWidth > 0) {
        applyImageDimensions(lightboxImage);
      } else if (videoModalFrame && !videoModalFrame.classList.contains('hidden')) {
        const maxW = Math.min(window.innerWidth * 0.90, 1100);
        const maxH = Math.min(window.innerHeight * 0.80, window.innerHeight - 95);
        let targetW = maxW;
        let targetH = targetW / (16 / 9);
        if (targetH > maxH) {
          targetH = maxH;
          targetW = targetH * (16 / 9);
        }
        videoModalInner.style.width = `${Math.round(targetW)}px`;
        videoModalInner.style.height = `${Math.round(targetH)}px`;
      }
    }
  });

  // HTML5 Video Controls Interaction
  if (lightboxVideo) {
    function togglePlay() {
      if (lightboxVideo.paused) {
        lightboxVideo.play();
        if (html5PlayerContainer) html5PlayerContainer.classList.remove('is-paused');
        if (videoPlayBtn) videoPlayBtn.innerHTML = '<span class="material-symbols-outlined text-[22px]">pause</span>';
      } else {
        lightboxVideo.pause();
        if (html5PlayerContainer) html5PlayerContainer.classList.add('is-paused');
        if (videoPlayBtn) videoPlayBtn.innerHTML = '<span class="material-symbols-outlined text-[22px]">play_arrow</span>';
      }
    }

    if (videoPlayBtn) videoPlayBtn.addEventListener('click', togglePlay);
    if (videoCenterPlay) videoCenterPlay.addEventListener('click', togglePlay);
    lightboxVideo.addEventListener('click', togglePlay);

    lightboxVideo.addEventListener('timeupdate', () => {
      const current = lightboxVideo.currentTime;
      const duration = lightboxVideo.duration;

      if (videoCurrTime) videoCurrTime.textContent = formatTime(current);
      if (videoDurTime && !isNaN(duration)) videoDurTime.textContent = formatTime(duration);

      if (videoProgressFill && duration > 0) {
        const pct = (current / duration) * 100;
        videoProgressFill.style.width = `${pct}%`;
      }

      // Buffered range
      if (videoBuffered && lightboxVideo.buffered.length > 0 && duration > 0) {
        const bufferedEnd = lightboxVideo.buffered.end(lightboxVideo.buffered.length - 1);
        const buffPct = (bufferedEnd / duration) * 100;
        videoBuffered.style.width = `${buffPct}%`;
      }
    });

    lightboxVideo.addEventListener('ended', () => {
      if (html5PlayerContainer) html5PlayerContainer.classList.add('is-paused');
      if (videoPlayBtn) videoPlayBtn.innerHTML = '<span class="material-symbols-outlined text-[22px]">replay</span>';
    });

    // Scrubber click / drag
    if (videoScrubber) {
      videoScrubber.addEventListener('click', (e) => {
        const rect = videoScrubber.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const pct = Math.max(0, Math.min(1, clickX / rect.width));
        if (lightboxVideo.duration) {
          lightboxVideo.currentTime = pct * lightboxVideo.duration;
        }
      });
    }

    // Volume / Mute
    if (videoMuteBtn) {
      videoMuteBtn.addEventListener('click', () => {
        lightboxVideo.muted = !lightboxVideo.muted;
        if (lightboxVideo.muted) {
          videoMuteBtn.innerHTML = '<span class="material-symbols-outlined text-[20px]">volume_off</span>';
        } else {
          videoMuteBtn.innerHTML = '<span class="material-symbols-outlined text-[20px]">volume_up</span>';
        }
      });
    }

    // Fullscreen
    if (videoFullscreenBtn && html5PlayerContainer) {
      videoFullscreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          if (html5PlayerContainer.requestFullscreen) {
            html5PlayerContainer.requestFullscreen();
          } else if (html5PlayerContainer.webkitRequestFullscreen) {
            html5PlayerContainer.webkitRequestFullscreen();
          }
        } else {
          if (document.exitFullscreen) {
            document.exitFullscreen();
          }
        }
      });
    }
  }

  // Attach card click handlers for modal
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.project-card');
    if (card) {
      const workId = card.getAttribute('data-id');
      if (workId) {
        openVideoModal(workId);
      }
    }
  });

  window.openVideoModal = openVideoModal;
  window.closeVideoModal = closeVideoModal;

  if (videoModalClose) {
    videoModalClose.addEventListener('click', closeVideoModal);
  }

  if (videoModal) {
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) {
        closeVideoModal();
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && videoModal && videoModal.classList.contains('open')) {
      closeVideoModal();
    }
  });

  // ---------------------------------------------------------------------------
  // 16. REAL-TIME DUAL CLOCKS (KERALA & DUBAI)
  // ---------------------------------------------------------------------------
  function updateClocks() {
    const now = new Date();
    const kochiEl = document.getElementById('kochi-clock');
    const dubaiEl = document.getElementById('dubai-clock');

    const kochiOptions = { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };
    const dubaiOptions = { timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };

    if (kochiEl) kochiEl.textContent = new Intl.DateTimeFormat('en-GB', kochiOptions).format(now);
    if (dubaiEl) dubaiEl.textContent = new Intl.DateTimeFormat('en-GB', dubaiOptions).format(now);

    const timecodeMs = document.getElementById('hero-tc-ms');
    if (timecodeMs) {
      const ms = Math.floor((now.getMilliseconds() / 1000) * 24);
      timecodeMs.textContent = ms < 10 ? `0${ms}` : `${ms}`;
    }
  }

  updateClocks();
  setInterval(updateClocks, 1000);

  // ---------------------------------------------------------------------------
  // 17. CONTACT FORM TRANSMISSION & FEEDBACK
  // ---------------------------------------------------------------------------
  const inquiryForm = document.getElementById('inquiry-form');
  const formStatus = document.getElementById('form-status');

  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = inquiryForm.querySelector('button[type="submit"]');
      const originalText = btn.innerHTML;

      btn.disabled = true;
      btn.innerHTML = `<span class="material-symbols-outlined animate-spin" style="font-size:18px;">progress_activity</span> Transmitting Inquiry...`;

      setTimeout(() => {
        btn.innerHTML = `<span class="material-symbols-outlined" style="font-size:18px;color:#0a0a0a;">check_circle</span> Message Sent`;
        btn.style.backgroundColor = '#4ade80';

        if (formStatus) {
          formStatus.textContent = 'Transmission received. Rinshan will review your inquiry within 24 hours.';
          formStatus.style.display = 'block';
        }

        setTimeout(() => {
          inquiryForm.reset();
          btn.disabled = false;
          btn.innerHTML = originalText;
          btn.style.backgroundColor = '';
        }, 4000);
      }, 1100);
    });
  }

  // Copy email button with toast feedback
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      const emailToCopy = copyEmailBtn.getAttribute('data-copy-email') || 'rinshanrinu20@gmail.com';
      navigator.clipboard.writeText(emailToCopy).then(() => {
        const icon = copyEmailBtn.querySelector('.material-symbols-outlined');
        if (icon) {
          icon.textContent = 'done';
          icon.style.color = '#ff4d1f';
          setTimeout(() => {
            icon.textContent = 'content_copy';
            icon.style.color = '';
          }, 2000);
        }
      });
    });
  }

  // ---------------------------------------------------------------------------
  // 18. WEBGL AMBIENT MIST & PARTICLE SHADER
  // ---------------------------------------------------------------------------
  const shaderCanvas = document.getElementById('hero-shader-canvas');
  if (shaderCanvas && !prefersReducedMotion) {
    (function initShader() {
      function syncSize() {
        const w = shaderCanvas.clientWidth || window.innerWidth;
        const h = shaderCanvas.clientHeight || window.innerHeight;
        if (shaderCanvas.width !== w || shaderCanvas.height !== h) {
          shaderCanvas.width = w;
          shaderCanvas.height = h;
        }
      }
      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(syncSize).observe(shaderCanvas);
      }
      syncSize();

      const gl = shaderCanvas.getContext('webgl') || shaderCanvas.getContext('experimental-webgl');
      if (!gl) return;

      const vs = `attribute vec2 a_position;
varying vec2 v_texCoord;
void main() {
  v_texCoord = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

      const fs = `precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
varying vec2 v_texCoord;

float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    vec2 shift = vec2(100.0);
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
    for (int i = 0; i < 4; ++i) {
        v += a * noise(p);
        p = rot * p * 2.0 + shift;
        a *= 0.5;
    }
    return v;
}

void main() {
    vec2 st = gl_FragCoord.xy / u_resolution.xy;
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
    
    vec2 mouse = u_mouse / u_resolution.xy;
    if (length(u_mouse) < 1.0) {
        mouse = vec2(0.5, 0.5);
    }
    vec2 mouseUv = (u_mouse - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);

    float distMouse = length(uv - mouseUv);
    float mouseGlow = smoothstep(0.7, 0.0, distMouse);
    float mouseWave = sin(distMouse * 18.0 - u_time * 2.5) * 0.03 * mouseGlow;

    vec2 moveUv = uv + vec2(mouseWave);
    float timeSlow = u_time * 0.15;
    
    float n1 = fbm(moveUv * 2.2 + vec2(timeSlow * 0.4, -timeSlow * 0.2));
    float n2 = fbm(moveUv * 4.0 - vec2(timeSlow * 0.6, timeSlow * 0.3) + vec2(n1 * 1.2));
    
    float particles = 0.0;
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        vec2 pGrid = uv * (14.0 + fi * 8.0) + vec2(sin(u_time * 0.3 + fi), cos(u_time * 0.25 + fi * 1.5));
        vec2 id = floor(pGrid);
        vec2 gv = fract(pGrid) - 0.5;
        
        float h = hash(id + fi * 31.7);
        if (h > 0.68) {
            float sparkDist = length(gv);
            float spark = smoothstep(0.12, 0.01, sparkDist);
            float pulse = sin(u_time * 2.0 + h * 6.28) * 0.5 + 0.5;
            particles += spark * pulse * (0.4 + 0.6 * mouseGlow);
        }
    }

    float grain = (hash(st * 450.0 + fract(u_time * 12.0)) - 0.5) * 0.06;

    vec3 colBase = vec3(0.039, 0.039, 0.043);
    vec3 colDeepMist = vec3(0.08, 0.04, 0.02);
    vec3 colAccent = vec3(1.0, 0.302, 0.122); // #FF4D1F Electric Orange
    vec3 colAmberLight = vec3(1.0, 0.55, 0.25);

    vec3 color = colBase;
    color = mix(color, colDeepMist, n1 * 0.85);
    
    float orangeEnergy = (pow(mouseGlow, 1.8) * 0.55) + (n2 * mouseGlow * 0.4);
    color += colAccent * orangeEnergy;

    float diagonalSweep = smoothstep(-0.5, 0.8, uv.x + uv.y);
    color += colAccent * (n1 * 0.12 * diagonalSweep);

    color += colAmberLight * particles * 0.85;

    float vignette = 1.0 - smoothstep(0.4, 1.4, length(uv));
    color *= vignette;
    color += grain;

    gl_FragColor = vec4(color, 1.0);
}`;

      function compileShader(type, src) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      }

      const prog = gl.createProgram();
      gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, vs));
      gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(prog);
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);

      const pos = gl.getAttribLocation(prog, 'a_position');
      gl.enableVertexAttribArray(pos);
      gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

      const uTime = gl.getUniformLocation(prog, 'u_time');
      const uRes = gl.getUniformLocation(prog, 'u_resolution');
      const uMouse = gl.getUniformLocation(prog, 'u_mouse');

      let mouse = { x: shaderCanvas.width / 2, y: shaderCanvas.height / 2 };

      window.addEventListener('mousemove', (event) => {
        const rect = shaderCanvas.getBoundingClientRect();
        if (rect.width && rect.height) {
          const nx = (event.clientX - rect.left) / rect.width;
          const ny = 1.0 - (event.clientY - rect.top) / rect.height;
          mouse.x = nx * shaderCanvas.width;
          mouse.y = ny * shaderCanvas.height;
        }
      });

      let isVisible = true;
      document.addEventListener('visibilitychange', () => {
        isVisible = !document.hidden;
      });

      function render(t) {
        if (isVisible) {
          if (typeof ResizeObserver === 'undefined') syncSize();
          gl.viewport(0, 0, shaderCanvas.width, shaderCanvas.height);
          if (uTime) gl.uniform1f(uTime, t * 0.001);
          if (uRes) gl.uniform2f(uRes, shaderCanvas.width, shaderCanvas.height);
          if (uMouse) gl.uniform2f(uMouse, mouse.x, mouse.y);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        requestAnimationFrame(render);
      }
      render(0);
    })();
  }
});
