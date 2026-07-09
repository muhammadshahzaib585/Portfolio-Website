/* ============================================================
   PORTFOLIO — script.js
   Handles: Navbar, Typing Effect, Scroll Animations,
            Counter Animations, Skill Bar Animations,
            Mobile Menu
   ============================================================ */

/* ── 1. NAVBAR ─────────────────────────────────────────────── */
(function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');

  // Scroll shadow
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
    updateActiveNavLink();
  }, { passive: true });

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('active');
    hamburger.setAttribute('aria-expanded', isOpen);
    mobileNav.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close mobile nav on outside click
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target) && !mobileNav.contains(e.target)) {
      closeMobileNav();
    }
  });
})();

function closeMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');
  hamburger.classList.remove('active');
  hamburger.setAttribute('aria-expanded', 'false');
  mobileNav.classList.remove('open');
  document.body.style.overflow = '';
}

/* ── Active Nav Link on Scroll ─────────────────────────────── */
function updateActiveNavLink() {
  const sections = ['hero', 'about', 'skills', 'services', 'portfolio', 'resume', 'contact'];
  const navMap   = { hero: 'nav-home', about: 'nav-about', skills: 'nav-skills', services: 'nav-services', portfolio: 'nav-portfolio', resume: 'nav-resume', contact: 'nav-contact' };

  let current = 'hero';
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 100) {
      current = id;
    }
  });

  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  const activeEl = document.getElementById(navMap[current]);
  if (activeEl) activeEl.classList.add('active');
}


/* ── 2. TYPING EFFECT ──────────────────────────────────────── */
(function initTyping() {
  const el = document.getElementById('typed-text');
  if (!el) return;

  const phrases = [
    'Full-Stack Developer',
    'MERN Stack Enthusiast',
    'Python & ML Learner',
    'Open Source Builder',
    'CS Student @ COMSATS',
    'Internship @ Fentix Tech',
  ];

  let phraseIdx = 0;
  let charIdx   = 0;
  let deleting  = false;
  let pauseTimer = null;

  function type() {
    const current = phrases[phraseIdx];

    if (!deleting) {
      el.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) {
        // Pause at full word before deleting
        deleting = true;
        pauseTimer = setTimeout(type, 1800);
        return;
      }
    } else {
      el.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting   = false;
        phraseIdx  = (phraseIdx + 1) % phrases.length;
      }
    }

    const speed = deleting ? 40 : 75;
    setTimeout(type, speed);
  }

  setTimeout(type, 600);
})();


/* ── 3. INTERSECTION OBSERVER — Scroll Animations ─────────── */
(function initReveal() {
  const config = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');

        // Trigger child animations
        if (entry.target.id === 'about-stats') {
          animateCounters(entry.target.querySelectorAll('.counter'));
        }

        // Skill bars
        const bars = entry.target.querySelectorAll('.skill-fill[data-width]');
        if (bars.length) animateSkillBars(bars);

        observer.unobserve(entry.target);
      }
    });
  }, config);

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
    observer.observe(el);
  });

  // Also observe skills section directly for bars
  const skillsSection = document.getElementById('skills');
  if (skillsSection) {
    const barsObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        animateSkillBars(skillsSection.querySelectorAll('.skill-fill[data-width]'));
        barsObserver.disconnect();
      }
    }, { threshold: 0.15 });
    barsObserver.observe(skillsSection);
  }
})();


/* ── 4. COUNTER ANIMATION ──────────────────────────────────── */
function animateCounters(elements) {
  elements.forEach(el => {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const suffix = el.closest('.stat-card')?.querySelector('.stat-card-label')?.textContent.includes('%') ? '%' : '+';
    let start    = 0;
    const duration = 1600;
    const step   = (timestamp, startTime) => {
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const ease     = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value    = Math.floor(ease * target);
      el.textContent = value + (progress === 1 ? suffix : '');
      if (progress < 1) requestAnimationFrame(ts => step(ts, startTime));
    };
    requestAnimationFrame(ts => step(ts, ts));
  });
}

/* Hero stat counters (on load) */
(function initHeroCounters() {
  const heroStats = document.querySelectorAll('.hero-stat-number[data-count]');

  function animateHeroCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const originalSuffix = el.textContent.replace(/\d+/, '').trim();
    let start = 0;
    const duration = 1400;

    const step = (timestamp, startTime) => {
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const ease     = 1 - Math.pow(1 - progress, 3);
      const value    = Math.floor(ease * target);
      el.textContent = value + originalSuffix;
      if (progress < 1) requestAnimationFrame(ts => step(ts, startTime));
    };

    requestAnimationFrame(ts => step(ts, ts));
  }

  // Run on load after short delay
  setTimeout(() => {
    heroStats.forEach(el => animateHeroCounter(el));
  }, 700);
})();


/* ── 5. SKILL BAR ANIMATION ────────────────────────────────── */
function animateSkillBars(bars) {
  bars.forEach((bar, i) => {
    const target = bar.getAttribute('data-width');
    setTimeout(() => {
      bar.style.width = target + '%';
    }, i * 100);
  });
}


/* ── 6. SMOOTH SCROLL for anchor links ─────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const id = this.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


/* ── 7. PARALLAX — subtle hero BG orbs ─────────────────────── */
(function initParallax() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const orb = heroBg.style;
        // Very subtle parallax on the pseudo-elements via transform on parent
        heroBg.style.transform = `translateY(${scrollY * 0.15}px)`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();


/* ── 8. SERVICE CARDS — staggered entrance ──────────────────── */
(function initServiceCards() {
  const cards = document.querySelectorAll('.service-card');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Find the index of THIS card
        const idx = Array.from(cards).indexOf(entry.target);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, idx * 120);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  cards.forEach(card => observer.observe(card));
})();


/* ── 9. TECH ICON CARDS — hover ripple effect ──────────────── */
document.querySelectorAll('.tech-icon-card').forEach(card => {
  card.style.transformStyle = 'preserve-3d';
  card.style.perspective    = '600px';

  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
    const y = ((e.clientY - rect.top)  / rect.height - 0.5) * 12;
    card.style.transform = `translateY(-6px) scale(1.04) rotateX(${-y}deg) rotateY(${x}deg)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});


/* ── 10. NAVBAR scroll progress indicator ──────────────────── */
(function initScrollProgress() {
  const indicator = document.createElement('div');
  indicator.id = 'scroll-indicator';
  Object.assign(indicator.style, {
    position:   'fixed',
    top:        '72px',
    left:       '0',
    height:     '2px',
    width:      '0%',
    background: 'linear-gradient(90deg, #7c3aed, #06d6c7)',
    zIndex:     '999',
    transition: 'width 0.1s linear',
    pointerEvents: 'none',
  });
  document.body.appendChild(indicator);

  window.addEventListener('scroll', () => {
    const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled     = (window.scrollY / docHeight) * 100;
    indicator.style.width = scrolled + '%';
  }, { passive: true });
})();

/* ── 11. CONTACT FORM ──────────────────────────────────────── */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button');
      const originalText = btn.innerHTML;
      btn.innerHTML = 'Message Sent! <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>';
      btn.style.background = 'var(--accent-cyan)';
      btn.style.color = 'var(--bg-primary)';
      form.reset();
      
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.background = '';
        btn.style.color = '';
      }, 4000);
    });
  }
})();
