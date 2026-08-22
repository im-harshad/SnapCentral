/**
 * SNAPCENTRAL — Frontend Utility Functions & Photography Motion Controller
 * Features: Viewfinder Reticle Cursor, 3D Card Tilt, Spotlight Glare,
 * Camera Sound Synthesizer, Shutter Flash, Scroll Focus Observer.
 */

// Global Toast System
function showToast(message, type = 'info', duration = 4000) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `snap-toast ${type}`;

  const iconClass =
    type === 'success'
      ? 'bi-check-circle-fill text-success'
      : type === 'error'
      ? 'bi-exclamation-triangle-fill text-danger'
      : 'bi-info-circle-fill text-warning';

  toast.innerHTML = `
    <i class="bi ${iconClass} fs-5"></i>
    <div class="flex-grow-1" style="font-size: 0.9rem;">${message}</div>
    <button type="button" class="btn-close btn-close-white ms-2" aria-label="Close"></button>
  `;

  const closeBtn = toast.querySelector('.btn-close');
  closeBtn.addEventListener('click', () => {
    toast.remove();
  });

  container.appendChild(toast);

  setTimeout(() => {
    if (toast.parentElement) {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }
  }, duration);
}

// Format Human Date (Timezone-Safe YYYY-MM-DD Parser)
function formatDisplayDate(dateStr) {
  if (!dateStr) return 'N/A';
  try {
    if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
      const [year, month, day] = dateStr.trim().split('-').map(Number);
      const d = new Date(year, month - 1, day);
      return d.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    }

    let d = new Date(dateStr);
    if (typeof dateStr === 'string' && dateStr.includes('T')) {
      const parts = dateStr.split('T')[0].split('-').map(Number);
      if (parts.length === 3) {
        d = new Date(parts[0], parts[1] - 1, parts[2]);
      }
    }

    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

// Camera Focus Scroll Observer (slight blur -> sharp focus)
function initCameraFocusObserver() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.camera-focus-reveal').forEach((el) => el.classList.add('in-focus'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-focus');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.camera-focus-reveal').forEach((el) => observer.observe(el));
}

// Shutter Aperture Intro Trigger
function triggerShutterIntro() {
  const intro = document.getElementById('cameraShutterIntro');
  if (intro) {
    setTimeout(() => {
      intro.classList.add('revealed');
      setTimeout(() => intro.remove(), 700);
    }, 700);
  }
}

// Navbar scroll event
function initNavbarScroll() {
  const navbar = document.querySelector('.navbar-snapcentral');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });
}

// ============================================================
// PROCEDURAL CAMERA SHUTTER SOUND SYNTHESIZER (Web Audio API)
// ============================================================
let audioCtx = null;
function playShutterClickSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const t = audioCtx.currentTime;
    // Primary shutter mechanical click
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.05);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, t);
    filter.Q.setValueAtTime(3, t);

    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(t);
    osc.stop(t + 0.06);

    // Second blade release click (40ms later)
    setTimeout(() => {
      if (!audioCtx) return;
      const t2 = audioCtx.currentTime;
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(220, t2);
      osc2.frequency.exponentialRampToValueAtTime(40, t2 + 0.04);
      gain2.gain.setValueAtTime(0.08, t2);
      gain2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.04);
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      osc2.start(t2);
      osc2.stop(t2 + 0.04);
    }, 45);
  } catch (e) {
    // Graceful fallback if audio is not permitted
  }
}

// Camera Shutter Flash Visual Micro-Feedback
function triggerShutterFlash() {
  let flash = document.getElementById('shutterFlashOverlay');
  if (!flash) {
    flash = document.createElement('div');
    flash.id = 'shutterFlashOverlay';
    flash.className = 'shutter-flash-overlay';
    document.body.appendChild(flash);
  }
  flash.classList.add('flashing');
  playShutterClickSound();
  setTimeout(() => {
    flash.classList.remove('flashing');
  }, 120);
}

// ============================================================
// CUSTOM INTERACTIVE CAMERA CURSOR SYSTEM
// ============================================================
function initInteractiveCursor() {
  // Check if touch device
  if (window.matchMedia('(pointer: coarse)').matches) return;

  let cursorDot = document.getElementById('customCursorDot');
  let cursorRing = document.getElementById('customCursorRing');

  if (!cursorDot) {
    cursorDot = document.createElement('div');
    cursorDot.id = 'customCursorDot';
    cursorDot.className = 'custom-cursor-dot';
    document.body.appendChild(cursorDot);
  }

  if (!cursorRing) {
    cursorRing = document.createElement('div');
    cursorRing.id = 'customCursorRing';
    cursorRing.className = 'custom-cursor-ring';
    cursorRing.innerHTML = `<span class="custom-cursor-label" id="cursorLabel">VIEW</span>`;
    document.body.appendChild(cursorRing);
  }

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
  }, { passive: true });

  // Smooth lerp for ring follower
  function renderCursor() {
    ringX += (mouseX - ringX) * 0.22;
    ringY += (mouseY - ringY) * 0.22;
    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top = `${ringY}px`;
    requestAnimationFrame(renderCursor);
  }
  requestAnimationFrame(renderCursor);

  // Dynamic hover delegation
  document.addEventListener('mouseover', (e) => {
    const target = e.target;
    const isInteractive = target.closest('a, button, input, select, textarea, .btn-snap-primary, .btn-snap-outline, .day-select-btn, .portfolio-card, .service-card, .floating-lens-fab');
    const isMedia = target.closest('.portfolio-card, .lightbox-media, #aboutImage, #heroBgMedia');

    if (isMedia) {
      cursorRing.classList.add('cursor-media');
      cursorRing.classList.remove('cursor-hover');
      const label = document.getElementById('cursorLabel');
      if (label) label.textContent = 'FOCUS';
    } else if (isInteractive) {
      cursorRing.classList.add('cursor-hover');
      cursorRing.classList.remove('cursor-media');
    } else {
      cursorRing.classList.remove('cursor-hover', 'cursor-media');
    }
  });

  document.addEventListener('mouseleave', () => {
    cursorDot.style.opacity = '0';
    cursorRing.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    cursorDot.style.opacity = '1';
    cursorRing.style.opacity = '1';
  });
}

// ============================================================
// 3D PERSPECTIVE TILT & MOUSE SPOTLIGHT CONTROLLER
// ============================================================
function initTiltAndSpotlight() {
  const cards = document.querySelectorAll('.service-card, .portfolio-card, .testimonial-card, .custom-quote-banner, .process-step-card');

  cards.forEach((card) => {
    card.classList.add('spotlight-card');

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Set CSS custom properties for spotlight
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);

      // Gentle 3D Tilt calculation (max 6deg)
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ============================================================
// HERO PARALLAX ON MOUSE MOVE
// ============================================================
function initHeroParallax() {
  const hero = document.querySelector('.hero-section');
  const bg = document.getElementById('heroBgMedia');
  const content = document.querySelector('.hero-content');

  if (!hero || !bg || !content) return;

  hero.addEventListener('mousemove', (e) => {
    const { clientX, clientY } = e;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    const moveX = (clientX - centerX) / centerX;
    const moveY = (clientY - centerY) / centerY;

    bg.style.transform = `translate(calc(-5% + ${moveX * 15}px), calc(-5% + ${moveY * 15}px)) scale(1.04)`;
    content.style.transform = `translate(${moveX * -8}px, ${moveY * -8}px)`;
  }, { passive: true });

  hero.addEventListener('mouseleave', () => {
    bg.style.transform = 'translate(-5%, -5%) scale(1)';
    content.style.transform = 'translate(0px, 0px)';
  });
}

// Global Exports
window.showToast = showToast;
window.formatDisplayDate = formatDisplayDate;
window.initCameraFocusObserver = initCameraFocusObserver;
window.triggerShutterIntro = triggerShutterIntro;
window.initNavbarScroll = initNavbarScroll;
window.playShutterClickSound = playShutterClickSound;
window.triggerShutterFlash = triggerShutterFlash;
window.initInteractiveCursor = initInteractiveCursor;
window.initTiltAndSpotlight = initTiltAndSpotlight;
window.initHeroParallax = initHeroParallax;
