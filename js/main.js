/* ============================================================
   MAIN JS — Suja's Child Development Centre
   Ecolevision-inspired animations and interactions
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  try {
    initImageFallbacks();
    initDynamicConveyors();
    initSiteToast();
    initScrollReveal();
    initFooterFallAnimation();
    initHeader();
    initActiveNavLinks();
    initMobileNav();
    initSmoothScroll();
    initContactForm();
    initLightbox();
    initParallaxShapes();
    initHeroCardHover();
    initGalleryFilter();
    initStepsPopOnScroll();
    initMediaPlaceholders();
  } catch (err) {
    console.error('SCDC init error:', err);
  }
});

const LOGO_FALLBACK = 'assets/global/logo.svg';
const FOUNDER_FALLBACK = 'assets/pages/about/approach/founder-portrait.svg';

function initImageFallbacks() {
  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      const src = img.getAttribute('src') || '';
      const step = Number(img.dataset.fallbackStep || '0');

      if (src.includes('logo') && step === 0) {
        img.dataset.fallbackStep = '1';
        img.src = src.includes('global/logo.jpg') ? LOGO_FALLBACK : 'assets/global/logo.jpg';
        return;
      }
      if (src.includes('logo') && step === 1) {
        img.dataset.fallbackStep = '2';
        img.src = LOGO_FALLBACK;
        return;
      }
      if (src.includes('founder-portrait') && step === 0) {
        img.dataset.fallbackStep = '1';
        img.src = src.includes('founder-portrait.jpg') ? FOUNDER_FALLBACK : 'assets/pages/about/approach/founder-portrait.jpg';
        return;
      }
      if (src.includes('founder-portrait') && step === 1) {
        img.dataset.fallbackStep = '2';
        img.src = FOUNDER_FALLBACK;
        return;
      }

      img.classList.add('is-broken');
      if (!img.alt) img.alt = 'Image unavailable';
    });
  });
}

async function initDynamicConveyors() {
  const tracks = document.querySelectorAll('.marquee-content[data-asset-folder]');
  if (!tracks.length || window.location.protocol === 'file:') return;

  try {
    const res = await fetch('assets/manifest.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const manifest = await res.json();
    const folders = manifest && manifest.folders;
    if (!folders) return;

    const imgExts = /\.(svg|png|jpe?g|webp|avif|gif)$/i;

    tracks.forEach((track) => {
      const folder = track.getAttribute('data-asset-folder');
      const files = (folders[folder] || []).filter((f) => imgExts.test(f));
      if (!files.length) return;

      const existingSrcs = new Set(
        Array.from(track.querySelectorAll('img')).map((img) => img.getAttribute('src'))
      );

      // Only rebuild if manifest has files not already present in the static markup
      const hasNewFiles = files.some((f) => !existingSrcs.has(`${folder}/${f}`));
      if (!hasNewFiles) return;

      const isHomeMarquee = Boolean(track.closest('.home-marquee'));
      const buildItems = () =>
        files.map((file, idx) => {
          const src = `${folder}/${file}`;
          const label = file.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
          if (isHomeMarquee) {
            const div = document.createElement('div');
            div.className = 'marquee-img';
            if (idx % 4 === 1) div.classList.add('marquee-img--shape-blue');
            if (idx % 4 === 3) div.classList.add('marquee-img--shape-lime');
            const img = document.createElement('img');
            img.src = src;
            img.alt = label;
            img.loading = 'lazy';
            div.appendChild(img);
            return div;
          } else {
            const div = document.createElement('div');
            div.className = 'marquee-item';
            if (idx % 3 === 0) div.classList.add('marquee-item--blue');
            if (idx % 3 === 2) div.classList.add('marquee-item--lime');
            div.setAttribute('data-category', 'sensory');
            const img = document.createElement('img');
            img.src = src;
            img.alt = label;
            img.loading = 'lazy';
            const info = document.createElement('div');
            info.className = 'marquee-item__info';
            info.innerHTML = `<span class="marquee-item__pill">SCDC</span><p class="marquee-item__text">${label}</p>`;
            div.appendChild(img);
            div.appendChild(info);
            return div;
          }
        });

      track.innerHTML = '';
      // Render twice for seamless infinite marquee loop
      [...buildItems(), ...buildItems()].forEach((node) => track.appendChild(node));
    });

    initImageFallbacks();
  } catch (err) {
    // Gracefully fall back to static HTML marquee items
    console.debug('Manifest sync skipped:', err?.message || err);
  }
}

function initSiteToast() {
  if (document.querySelector('.site-toast')) return;
  const toast = document.createElement('div');
  toast.className = 'site-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
}

function showSiteToast(message) {
  const toast = document.querySelector('.site-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(showSiteToast._timer);
  showSiteToast._timer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 3200);
}

function initMediaPlaceholders() {
  document.querySelectorAll('.watch-btn, .gallery-video__play-v2, [data-video]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      showSiteToast('Session video will appear here once the centre uploads it.');
    });
  });
}

/* ══════════════════════════════════════════════════════════
   SCROLL REVEAL (IntersectionObserver with stagger)
   ══════════════════════════════════════════════════════════ */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal, .reveal--scale, .reveal--left, .reveal--right, .reveal--rotate');
  if (!reveals.length) return;

  // Respect prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    reveals.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Add stagger delay for children in stagger containers
        const parent = entry.target.closest('.reveal-stagger');
        if (parent) {
          const siblings = Array.from(parent.querySelectorAll('.reveal, .reveal--scale, .reveal--left, .reveal--right'));
          const index = siblings.indexOf(entry.target);
          entry.target.style.transitionDelay = `${index * 80}ms`;
        }

        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  reveals.forEach(el => observer.observe(el));
}

/* ══════════════════════════════════════════════════════════
   FOOTER FALLING ANIMATION (IntersectionObserver)
   ══════════════════════════════════════════════════════════ */
function initFooterFallAnimation() {
  const footerShapes = document.querySelectorAll('.anim-fall-footer');
  if (!footerShapes.length) return;

  // Respect prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    footerShapes.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  footerShapes.forEach(el => observer.observe(el));
}

/* ══════════════════════════════════════════════════════════
   HEADER (scroll behavior with smooth transitions & footer hide)
   ══════════════════════════════════════════════════════════ */
function initHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  const footer = document.querySelector('.footer');
  const scrollThreshold = 50;
  let ticking = false;

  function updateHeader() {
    const scrollY = window.scrollY;

    if (scrollY > scrollThreshold) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }

    // Hide navbar when user reaches footer in desktop view (>= 900px)
    if (footer && window.innerWidth >= 900) {
      const footerRect = footer.getBoundingClientRect();
      if (footerRect.top <= window.innerHeight) {
        header.classList.add('is-hidden-footer');
      } else {
        header.classList.remove('is-hidden-footer');
      }
    } else {
      header.classList.remove('is-hidden-footer');
    }

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    if (!ticking) {
      requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }, { passive: true });

  updateHeader();
}

/* ══════════════════════════════════════════════════════════
   NAV ACTIVE STATE HIGHLIGHT (Header & Footer)
   ══════════════════════════════════════════════════════════ */
function initActiveNavLinks() {
  let path = window.location.pathname.split('/').pop().toLowerCase();
  if (!path || path === '') path = 'index.html';

  // Desktop Header Nav Links
  const navLinks = document.querySelectorAll('.header__nav .nav-link');
  navLinks.forEach(link => {
    const href = (link.getAttribute('href') || '').toLowerCase();
    if (href === path) {
      link.classList.add('is-active');
    }
  });

  // Desktop Header Location/Contact Button
  const contactBtn = document.querySelector('.header__location-btn');
  if (contactBtn && path === 'contact.html') {
    contactBtn.classList.add('is-active');
  }

  // Footer Nav Links (highlight primary page link in column 1 + legal links only)
  const footerLinks = document.querySelectorAll('.footer__nav-col:first-child .footer__nav-link, .footer__legal a');
  footerLinks.forEach(link => {
    const href = (link.getAttribute('href') || '').toLowerCase();
    if (href === path) {
      link.classList.add('is-active');
    }
  });
}

/* ══════════════════════════════════════════════════════════
   MOBILE NAVIGATION (Ecolevision clip-path curtain reveal)
   ══════════════════════════════════════════════════════════ */
function initMobileNav() {
  const toggleBtn = document.querySelector('.header__menu-btn, .header__menu-toggle');
  const closeBtn = document.querySelector('.mobile-nav__close');
  const mobileNav = document.querySelector('.mobile-nav');
  const body = document.body;

  if (!toggleBtn || !mobileNav) return;

  function openNav() {
    mobileNav.classList.add('is-open');
    mobileNav.setAttribute('aria-hidden', 'false');
    body.style.overflow = 'hidden';
    toggleBtn.setAttribute('aria-expanded', 'true');

    // Focus first link after animation
    setTimeout(() => {
      const firstLink = mobileNav.querySelector('.mobile-nav-link');
      if (firstLink) firstLink.focus();
    }, 500);
  }

  function closeNav() {
    mobileNav.classList.remove('is-open');
    mobileNav.setAttribute('aria-hidden', 'true');
    body.style.overflow = '';
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.focus();
  }

  toggleBtn.addEventListener('click', openNav);
  if (closeBtn) closeBtn.addEventListener('click', closeNav);

  // Close on link click
  mobileNav.querySelectorAll('.mobile-nav-link, .mobile-nav-sublink').forEach(link => {
    link.addEventListener('click', () => {
      setTimeout(closeNav, 100);
    });
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) {
      closeNav();
    }
  });

  // Close on CTA button click
  mobileNav.querySelectorAll('.btn, .mobile-nav__pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setTimeout(closeNav, 100);
    });
  });
}

/* ══════════════════════════════════════════════════════════
   SMOOTH SCROLL & ACTIVE NAV STATE
   ══════════════════════════════════════════════════════════ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const headerHeight = document.querySelector('.header')?.offsetHeight || 80;
      const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight - 20;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });

      // Update active nav state
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('is-active'));
      const matchingNav = document.querySelector(`.nav-link[href="${targetId}"]`);
      if (matchingNav) matchingNav.classList.add('is-active');

      // Focus form if clicking Book Consultation
      if (this.textContent.toLowerCase().includes('book') || targetId === '#contact-section') {
        setTimeout(() => {
          const nameInput = document.getElementById('contactName');
          if (nameInput) nameInput.focus();
        }, 700);
      }
    });
  });

  // Active nav on scroll
  const sections = document.querySelectorAll('section[id], div[id]');
  if (sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('is-active'));
          const link = document.querySelector(`.nav-link[href="#${id}"]`);
          if (link) link.classList.add('is-active');
        }
      });
    }, { threshold: 0.2, rootMargin: '-100px 0px -40% 0px' });

    sections.forEach(s => navObserver.observe(s));
  }
}

/* ══════════════════════════════════════════════════════════
   CONTACT FORM (Zero-Backend WhatsApp + Email)
   ══════════════════════════════════════════════════════════ */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    name:    form.querySelector('#contactName'),
    email:   form.querySelector('#contactEmail'),
    phone:   form.querySelector('#contactPhone'),
    message: form.querySelector('#contactMessage'),
    child:   form.querySelector('#contactChild')
  };

  const whatsappBtn = form.querySelector('#sendWhatsApp');
  const emailBtn    = form.querySelector('#sendEmail');

  if (!fields.name || !fields.phone || !fields.message) {
    console.warn('Contact form is missing required fields.');
    return;
  }

  function fieldValue(field) {
    return field && field.value ? field.value.trim() : '';
  }

  function validate(requireEmail) {
    let valid = true;

    Object.values(fields).forEach(f => {
      if (f) {
        f.classList.remove('is-error');
        const errEl = f.parentElement && f.parentElement.querySelector('.error-message');
        if (errEl) errEl.style.display = 'none';
      }
    });

    if (!fieldValue(fields.name)) {
      showError(fields.name, 'Please enter your full name');
      valid = false;
    }

    const phone = fieldValue(fields.phone).replace(/[^\d]/g, '');
    if (!fieldValue(fields.phone)) {
      showError(fields.phone, 'Please enter your phone / WhatsApp number');
      valid = false;
    } else if (phone.length < 10) {
      showError(fields.phone, 'Please enter a valid 10-digit phone number');
      valid = false;
    }

    const emailVal = fieldValue(fields.email);
    if (requireEmail && !emailVal) {
      showError(fields.email, 'Please enter your email address');
      valid = false;
    } else if (emailVal && !isValidEmail(emailVal)) {
      showError(fields.email, 'Please enter a valid email address');
      valid = false;
    }

    if (!fieldValue(fields.message)) {
      showError(fields.message, 'Please describe your child\'s requirements');
      valid = false;
    }

    return valid;
  }

  function showError(field, message) {
    field.classList.add('is-error');
    // Add shake animation
    field.style.animation = 'shake 0.4s ease';
    setTimeout(() => field.style.animation = '', 400);

    let errEl = field.parentElement.querySelector('.error-message');
    if (errEl) {
      errEl.textContent = message;
      errEl.style.display = 'block';
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function compileMessage() {
    const name    = fieldValue(fields.name);
    const email   = fieldValue(fields.email);
    const phone   = fieldValue(fields.phone);
    const message = fieldValue(fields.message);
    const child   = fieldValue(fields.child);

    return `Hello Suja's Child Development Centre,

I would like to make an enquiry / book a consultation:

*Name:* ${name}
*Email:* ${email || 'Not provided'}
*Phone:* ${phone}
*Child's age:* ${child || 'Not provided'}
*Message:*
${message}`;
  }

  function compilePlainMessage() {
    const name    = fieldValue(fields.name);
    const email   = fieldValue(fields.email);
    const phone   = fieldValue(fields.phone);
    const message = fieldValue(fields.message);
    const child   = fieldValue(fields.child);

    return `Hello Suja's Child Development Centre,

I would like to make an enquiry / book a consultation:

Name: ${name}
Email: ${email || 'Not provided'}
Phone: ${phone}
Child's age: ${child || 'Not provided'}
Message:
${message}`;
  }

  // WhatsApp button
  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (!validate(false)) return;

      const msg = encodeURIComponent(compileMessage());
      const url = `https://wa.me/918682870313?text=${msg}`;
      const opened = window.open(url, '_blank', 'noopener,noreferrer');
      if (!opened) {
        window.location.href = url;
      }
      showSiteToast('Opening WhatsApp with your enquiry.');
    });
  }

  // Email button
  if (emailBtn) {
    emailBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (!validate(true)) return;

      const name = fields.name.value.trim();
      const subject = encodeURIComponent(`Consultation Enquiry - ${name} | Suja's Child Development Centre`);
      const body = encodeURIComponent(compilePlainMessage());
      window.location.href = `mailto:sujascdc0313@gmail.com?subject=${subject}&body=${body}`;
      showSiteToast('Opening your email app with a drafted message.');
    });
  }

  // Clear error on input
  Object.values(fields).forEach(f => {
    if (f) {
      f.addEventListener('input', () => {
        f.classList.remove('is-error');
        const errEl = f.parentElement.querySelector('.error-message');
        if (errEl) errEl.style.display = 'none';
      });
    }
  });
}

/* ══════════════════════════════════════════════════════════
   LIGHTBOX for Clinic Board
   ══════════════════════════════════════════════════════════ */
function initLightbox() {
  const trigger = document.getElementById('openBoardLightbox');
  const modal = document.getElementById('boardLightboxModal');
  const closeBtn = document.getElementById('closeBoardLightbox');

  if (!trigger || !modal) return;

  function openModal() {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    trigger.focus();
  }

  trigger.addEventListener('click', openModal);
  trigger.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal();
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}

/* ══════════════════════════════════════════════════════════
   PARALLAX ORGANIC SHAPES (subtle mouse/scroll movement)
   ══════════════════════════════════════════════════════════ */
function initParallaxShapes() {
  const shapes = document.querySelectorAll('.hero__shape');
  if (!shapes.length) return;

  // Skip on reduced motion or touch devices
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('ontouchstart' in window) return;

  let mouseX = 0;
  let mouseY = 0;
  let currentX = 0;
  let currentY = 0;
  let frame = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function animate() {
    currentX += (mouseX - currentX) * 0.05;
    currentY += (mouseY - currentY) * 0.05;

    shapes.forEach((shape, i) => {
      const factor = (i + 1) * 8;
      const x = currentX * factor;
      const y = currentY * factor;
      shape.style.transform = `translate(${x}px, ${y}px)`;
    });

    frame = requestAnimationFrame(animate);
  }

  animate();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
    } else {
      frame = requestAnimationFrame(animate);
    }
  });
}

/* ══════════════════════════════════════════════════════════
   HERO CARD HOVER (enhanced spring physics)
   ══════════════════════════════════════════════════════════ */
function initHeroCardHover() {
  const cards = document.querySelectorAll('.hero__photo--1, .hero__photo--2, .hero__photo--3');
  if (!cards.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const rotations = {
    'hero__photo--1': 'rotate(15deg)',
    'hero__photo--2': 'rotate(-5deg)',
    'hero__photo--3': 'rotate(3deg)'
  };

  cards.forEach((card) => {
    let bounds;
    const classList = Array.from(card.classList);
    const photoClass = classList.find(c => c.startsWith('hero__photo--'));
    const originalRotation = rotations[photoClass] || '';

    function rotateCard(e) {
      bounds = card.getBoundingClientRect();
      const mouseX = e.clientX;
      const mouseY = e.clientY;
      const centerX = bounds.left + bounds.width / 2;
      const centerY = bounds.top + bounds.height / 2;
      const percentX = (mouseX - centerX) / (bounds.width / 2);
      const percentY = (mouseY - centerY) / (bounds.height / 2);

      const rotateX = percentY * -5;
      const rotateY = percentX * 5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
    }

    function resetCard() {
      card.style.transform = originalRotation;
    }

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease-out';
    });

    card.addEventListener('mousemove', rotateCard);

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
      resetCard();
    });
  });
}

/* ══════════════════════════════════════════════════════════
   GALLERY CATEGORY FILTER
   ══════════════════════════════════════════════════════════ */
function initGalleryFilter() {
  const filterBtns = document.querySelectorAll('.gallery-filter-btn');
  const marqueeItems = document.querySelectorAll('.marquee-item[data-category]');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetCategory = btn.getAttribute('data-filter');

      // Update active button state
      filterBtns.forEach(b => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      // Filter or highlight marquee items
      marqueeItems.forEach(item => {
        const itemCat = item.getAttribute('data-category');
        if (targetCategory === 'all' || itemCat === targetCategory) {
          item.classList.remove('is-dimmed');
          if (targetCategory !== 'all') {
            item.classList.add('is-highlighted');
          } else {
            item.classList.remove('is-highlighted');
          }
        } else {
          item.classList.add('is-dimmed');
          item.classList.remove('is-highlighted');
        }
      });
    });
  });
}

/* ══════════════════════════════════════════════════════════
   1 2 3 NUMBERS POP-IN ON SCROLL
   ══════════════════════════════════════════════════════════ */
function initStepsPopOnScroll() {
  const container = document.querySelector('.steps-pop-container');
  if (!container) return;

  const chars = container.querySelectorAll('.step-pop-char');
  if (!chars.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    container.classList.add('is-visible');
    chars.forEach(c => c.classList.add('is-popped'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        container.classList.add('is-visible');
        chars.forEach((char, index) => {
          setTimeout(() => {
            char.classList.add('is-popped');
          }, (index + 1) * 160);
        });
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.18,
    rootMargin: '0px 0px -40px 0px'
  });

  observer.observe(container);
}

/* ══════════════════════════════════════════════════════════
   CSS KEYFRAME INJECTION (shake animation for form errors)
   ══════════════════════════════════════════════════════════ */
if (document.head) {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-8px); }
      40% { transform: translateX(8px); }
      60% { transform: translateX(-6px); }
      80% { transform: translateX(6px); }
    }
  `;
  document.head.appendChild(style);
}
