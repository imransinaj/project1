/**
 * ============================================================================
 * IMRAN SINAJ — PERSONAL PORTFOLIO INTERACTIVITY
 * Pure Vanilla JavaScript (ES6+), Zero External JS Dependencies
 * ============================================================================
 */

(function () {
  'use strict';

  // Mark JS availability for progressive-enhancement reveal styles
  document.documentElement.classList.remove('no-js');

  /**
   * Central editable settings for quick customization.
   * Update contactEmail when you replace the placeholder email in index.html.
   */
  const PORTFOLIO_CONFIG = {
    contactEmail: 'imran.sinaj@example.com',
    typingPhrases: [
      'Building Meaningful Digital Experiences',
      'Designing Clean & Responsive Interfaces',
      'Solving Real-World Problems with Code',
      'B.Tech Student • Continuous Learner'
    ],
    typingSpeedMs: 58,
    deletingSpeedMs: 32,
    phrasePauseMs: 1800
  };

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = () => motionQuery.matches;

  /* --------------------------------------------------------------------------
     UTILITY: Toast Notifications
  -------------------------------------------------------------------------- */
  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.hidden = false;

    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

  /* --------------------------------------------------------------------------
     1. PAGE LOADING ANIMATION (PRELOADER)
  -------------------------------------------------------------------------- */
  function initPreloader() {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;

    const hidePreloader = () => {
      if (preloader.classList.contains('is-hidden')) return;
      preloader.classList.add('is-hidden');
      window.setTimeout(() => {
        preloader.style.display = 'none';
      }, 550);
    };

    if (prefersReducedMotion()) {
      hidePreloader();
      return;
    }

    if (document.readyState === 'complete') {
      window.setTimeout(hidePreloader, 320);
    } else {
      window.addEventListener('load', () => window.setTimeout(hidePreloader, 380), { once: true });
      // Fallback so external font latency never stalls the page
      window.setTimeout(hidePreloader, 2200);
    }
  }

  /* --------------------------------------------------------------------------
     2. NAVIGATION, MOBILE DRAWER & ACTIVE LINK HIGHLIGHTING
  -------------------------------------------------------------------------- */
  function initNavigation() {
    const header = document.getElementById('site-header');
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const allNavLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
    const sections = Array.from(document.querySelectorAll('main section[id]'));

    const setMenuOpen = (isOpen) => {
      if (!toggleBtn || !mobileNav) return;
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      mobileNav.setAttribute('aria-hidden', String(!isOpen));
      mobileNav.classList.toggle('is-open', isOpen);
      document.body.classList.toggle('menu-open', isOpen);
    };

    if (toggleBtn && mobileNav) {
      toggleBtn.addEventListener('click', () => {
        const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
        setMenuOpen(!expanded);
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && mobileNav.classList.contains('is-open')) {
          setMenuOpen(false);
          toggleBtn.focus();
        }
      });

      document.addEventListener('click', (event) => {
        if (
          mobileNav.classList.contains('is-open') &&
          !mobileNav.contains(event.target) &&
          !toggleBtn.contains(event.target)
        ) {
          setMenuOpen(false);
        }
      });
    }

    // Smooth scrolling for internal anchor links
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        if (anchor.dataset.placeholder === 'true') return;

        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;

        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        event.preventDefault();
        setMenuOpen(false);

        targetEl.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start'
        });
      });
    });

    // Update header state + active nav highlight on scroll
    const updateActiveSection = () => {
      const scrollY = window.scrollY;
      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 24);
      }

      const probeY = scrollY + (header ? header.offsetHeight + 120 : 180);
      let currentId = sections[0] ? sections[0].id : 'home';

      for (const section of sections) {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        if (probeY >= top && probeY < top + height) {
          currentId = section.id;
          break;
        }
      }

      // Ensure final section activates cleanly at bottom of page
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40 && sections.length) {
        currentId = sections[sections.length - 1].id;
      }

      allNavLinks.forEach((link) => {
        const matches = link.dataset.section === currentId;
        link.classList.toggle('active', matches);
      });
    };

    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            updateActiveSection();
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );

    updateActiveSection();
  }

  /* --------------------------------------------------------------------------
     3. TYPING TEXT ANIMATION
  -------------------------------------------------------------------------- */
  function initTypingEffect() {
    const target = document.getElementById('typing-text');
    if (!target) return;

    const phrases = PORTFOLIO_CONFIG.typingPhrases;
    if (!phrases.length || prefersReducedMotion()) {
      target.textContent = phrases[0] || '';
      return;
    }

    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = true;

    const tick = () => {
      if (prefersReducedMotion()) {
        target.textContent = phrases[0];
        return;
      }

      const currentPhrase = phrases[phraseIndex];

      if (isDeleting) {
        charIndex -= 1;
        target.textContent = currentPhrase.slice(0, charIndex);

        if (charIndex <= 0) {
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          window.setTimeout(tick, 320);
          return;
        }
        window.setTimeout(tick, PORTFOLIO_CONFIG.deletingSpeedMs);
      } else {
        charIndex += 1;
        target.textContent = currentPhrase.slice(0, charIndex);

        if (charIndex >= currentPhrase.length) {
          isDeleting = true;
          window.setTimeout(tick, PORTFOLIO_CONFIG.phrasePauseMs);
          return;
        }
        window.setTimeout(tick, PORTFOLIO_CONFIG.typingSpeedMs);
      }
    };

    window.setTimeout(tick, PORTFOLIO_CONFIG.phrasePauseMs);
  }

  /* --------------------------------------------------------------------------
     4. HERO PARTICLE CONSTELLATION (VANILLA JS CANVAS)
  -------------------------------------------------------------------------- */
  function initParticles() {
    const canvas = document.getElementById('hero-particles');
    const heroSection = document.getElementById('home');
    if (!canvas || !heroSection) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    let isHeroVisible = true;
    const pointer = { x: null, y: null, radius: 130 };
    const palette = ['rgba(59, 130, 246, 0.75)', 'rgba(139, 92, 246, 0.72)', 'rgba(6, 182, 212, 0.75)'];

    const createParticles = () => {
      const area = width * height;
      const count = Math.min(72, Math.max(24, Math.floor(area / 20000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        size: Math.random() * 1.8 + 1.1,
        color: palette[Math.floor(Math.random() * palette.length)]
      }));
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = heroSection.clientWidth;
      height = heroSection.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const drawFrame = (animate) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (animate) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x <= 0 || p.x >= width) p.vx *= -1;
          if (p.y <= 0 || p.y >= height) p.vy *= -1;

          if (pointer.x !== null && pointer.y !== null) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0 && dist < pointer.radius) {
              const force = (pointer.radius - dist) / pointer.radius;
              p.x -= (dx / dist) * force * 0.9;
              p.y -= (dy / dist) * force * 0.9;
            }
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 125) {
            const alpha = (1 - dist / 125) * 0.2;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(96, 165, 250, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
    };

    const loop = () => {
      if (!isHeroVisible || document.hidden || prefersReducedMotion()) {
        rafId = null;
        return;
      }
      drawFrame(true);
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (prefersReducedMotion()) {
        drawFrame(false);
        return;
      }
      if (!rafId && isHeroVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    resizeCanvas();
    startLoop();

    window.addEventListener('resize', () => {
      resizeCanvas();
      if (prefersReducedMotion()) drawFrame(false);
    });

    heroSection.addEventListener('mousemove', (event) => {
      const rect = heroSection.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    });

    heroSection.addEventListener('mouseleave', () => {
      pointer.x = null;
      pointer.y = null;
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) startLoop();
    });

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0].isIntersecting;
          if (isHeroVisible) startLoop();
        },
        { threshold: 0.05 }
      );
      heroObserver.observe(heroSection);
    }
  }

  /* --------------------------------------------------------------------------
     5. SCROLL REVEAL, TIMELINE & SKILL BAR ANIMATIONS
  -------------------------------------------------------------------------- */
  function fillSkillCardBar(card) {
    const fill = card.querySelector('.progress-fill');
    const progress = Number(card.dataset.progress || 0);
    if (fill) {
      fill.style.width = `${Math.max(0, Math.min(100, progress))}%`;
    }
  }

  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal-up, .reveal-scale');
    const timeline = document.getElementById('education-timeline');
    const skillCards = document.querySelectorAll('.skill-card');

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      if (timeline) timeline.classList.add('is-animated');
      skillCards.forEach(fillSkillCardBar);
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.dataset.delay || 0);
          window.setTimeout(() => {
            el.classList.add('is-visible');
          }, delay);
          observer.unobserve(el);
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

    if (timeline) {
      const timelineObserver = new IntersectionObserver(
        (entries, observer) => {
          if (entries[0].isIntersecting) {
            timeline.classList.add('is-animated');
            observer.unobserve(timeline);
          }
        },
        { threshold: 0.2 }
      );
      timelineObserver.observe(timeline);
    }

    const skillObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          fillSkillCardBar(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );

    skillCards.forEach((card) => skillObserver.observe(card));
  }

  /* --------------------------------------------------------------------------
     6. SKILLS CATEGORY FILTERING
  -------------------------------------------------------------------------- */
  function initSkillFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const skillGroups = document.querySelectorAll('.skill-group');
    if (!filterButtons.length || !skillGroups.length) return;

    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const selected = button.dataset.filter;

        filterButtons.forEach((btn) => {
          const isActive = btn === button;
          btn.classList.toggle('active', isActive);
          btn.setAttribute('aria-selected', String(isActive));
        });

        skillGroups.forEach((group) => {
          const matches = selected === 'all' || group.dataset.category === selected;
          group.classList.toggle('is-hidden', !matches);

          if (matches) {
            group.classList.add('is-visible');
            group.querySelectorAll('.skill-card').forEach(fillSkillCardBar);
          }
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     7. PLACEHOLDER LINK PREVIEW MODAL
  -------------------------------------------------------------------------- */
  function initPlaceholderModal() {
    const modal = document.getElementById('placeholder-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const okBtn = document.getElementById('modal-ok-btn');
    const titleEl = document.getElementById('modal-title');
    const typeEl = document.getElementById('modal-link-type');
    const urlEl = document.getElementById('modal-sample-url');
    const triggers = document.querySelectorAll('[data-placeholder="true"]');

    if (!modal || !triggers.length) return;

    let lastFocusedEl = null;

    const openModal = (trigger) => {
      lastFocusedEl = trigger;
      const projectName = trigger.dataset.project || 'Portfolio Item';
      const linkType = trigger.dataset.linkType || 'Placeholder Link';
      const sampleUrl = trigger.dataset.sampleUrl || 'https://example.com';

      if (titleEl) titleEl.textContent = `${projectName} — ${linkType}`;
      if (typeEl) typeEl.textContent = `Editable ${linkType}`;
      if (urlEl) urlEl.textContent = sampleUrl;

      modal.hidden = false;
      document.body.classList.add('modal-open');
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = () => {
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
    };

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        event.preventDefault();
        openModal(trigger);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (okBtn) okBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  }

  /* --------------------------------------------------------------------------
     8. CONTACT FORM (MAILTO) & COPY EMAIL
  -------------------------------------------------------------------------- */
  function initContactForm() {
    const copyBtn = document.getElementById('copy-email-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const emailText = copyBtn.dataset.copy || PORTFOLIO_CONFIG.contactEmail;
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(emailText);
          } else {
            const tempInput = document.createElement('input');
            tempInput.value = emailText;
            document.body.appendChild(tempInput);
            tempInput.select();
            document.execCommand('copy');
            tempInput.remove();
          }
          showToast(`Copied "${emailText}" to clipboard`);
        } catch (_err) {
          showToast(`Email: ${emailText}`);
        }
      });
    }

    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const subjectInput = document.getElementById('contact-subject');
    const messageInput = document.getElementById('contact-message');
    const statusEl = document.getElementById('form-status');

    const fields = [
      {
        input: nameInput,
        errorEl: document.getElementById('error-name'),
        validate: (val) => (val.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).')
      },
      {
        input: emailInput,
        errorEl: document.getElementById('error-email'),
        validate: (val) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? '' : 'Please enter a valid email address.'
      },
      {
        input: subjectInput,
        errorEl: document.getElementById('error-subject'),
        validate: (val) => (val.trim().length >= 3 ? '' : 'Please enter a brief subject.')
      },
      {
        input: messageInput,
        errorEl: document.getElementById('error-message'),
        validate: (val) => (val.trim().length >= 10 ? '' : 'Please enter a message (at least 10 characters).')
      }
    ];

    fields.forEach(({ input, errorEl, validate }) => {
      if (!input) return;
      input.addEventListener('input', () => {
        const err = validate(input.value);
        input.classList.toggle('is-invalid', Boolean(err));
        if (errorEl) errorEl.textContent = err;
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let hasError = false;

      fields.forEach(({ input, errorEl, validate }) => {
        if (!input) return;
        const err = validate(input.value);
        input.classList.toggle('is-invalid', Boolean(err));
        if (errorEl) errorEl.textContent = err;
        if (err) hasError = true;
      });

      if (hasError) {
        if (statusEl) {
          statusEl.className = 'form-status is-error';
          statusEl.textContent = 'Please fix the highlighted fields before sending.';
        }
        return;
      }

      const senderName = nameInput.value.trim();
      const senderEmail = emailInput.value.trim();
      const subject = subjectInput.value.trim();
      const bodyText = [
        `Name: ${senderName}`,
        `Email: ${senderEmail}`,
        '',
        'Message:',
        messageInput.value.trim()
      ].join('\n');

      const mailtoHref = `mailto:${encodeURIComponent(
        PORTFOLIO_CONFIG.contactEmail
      )}?subject=${encodeURIComponent(`[Portfolio] ${subject}`)}&body=${encodeURIComponent(bodyText)}`;

      if (statusEl) {
        statusEl.className = 'form-status is-success';
        statusEl.textContent =
          'Opening your email client with your pre-filled message. Note: replace the placeholder email or connect a form service for direct delivery.';
      }

      showToast('Launching email client via mailto...');
      window.location.href = mailtoHref;
    });
  }

  /* --------------------------------------------------------------------------
     9. SUBTLE DESKTOP CUSTOM CURSOR
  -------------------------------------------------------------------------- */
  function initCustomCursor() {
    const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!supportsHover || prefersReducedMotion()) return;

    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    if (!dot || !ring) return;

    document.body.classList.add('has-custom-cursor');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafActive = false;

    const render = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;

      if (Math.abs(mouseX - ringX) > 0.2 || Math.abs(mouseY - ringY) > 0.2) {
        window.requestAnimationFrame(render);
      } else {
        rafActive = false;
      }
    };

    document.addEventListener('mousemove', (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      document.body.classList.add('cursor-visible');
      if (!rafActive) {
        rafActive = true;
        window.requestAnimationFrame(render);
      }
    });

    document.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-visible');
    });

    const interactiveSelector = 'a, button, input, textarea, .project-card, .service-card, .skill-card';
    document.addEventListener('mouseover', (event) => {
      if (event.target.closest(interactiveSelector)) {
        document.body.classList.add('cursor-hover');
      }
    });

    document.addEventListener('mouseout', (event) => {
      if (event.target.closest(interactiveSelector)) {
        document.body.classList.remove('cursor-hover');
      }
    });
  }

  /* --------------------------------------------------------------------------
     10. FOOTER DYNAMIC YEAR & BACK-TO-TOP
  -------------------------------------------------------------------------- */
  function initFooter() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth'
        });
      });
    }
  }

  /* --------------------------------------------------------------------------
     INITIALIZATION
  -------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initNavigation();
    initTypingEffect();
    initParticles();
    initScrollReveal();
    initSkillFilters();
    initPlaceholderModal();
    initContactForm();
    initCustomCursor();
    initFooter();
  });
})();
