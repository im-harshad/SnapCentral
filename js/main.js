/**
 * SNAPCENTRAL — Homepage Master Script & Data Hydrator
 * Enhanced with Dynamic Mouse Interactions, Sound Effects, and 3D Spotlight
 */

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Trigger Shutter Aperture Intro & Interactive Cursor
  triggerShutterIntro();
  initNavbarScroll();
  initInteractiveCursor();
  initHeroParallax();

  // 2. Load CMS Core Content
  await loadSiteContent();

  // 3. Load Dynamic Services
  await loadServices();

  // 4. Load Portfolio Preview
  await loadPortfolioPreview();

  // 5. Load Testimonials
  await loadTestimonials();

  // 6. Load Client Brands
  await loadClientBrands();

  // 7. Check Active Offer Popup
  checkOfferPopup();

  // 8. Attach subtle mechanical shutter clicks to CTA triggers
  attachInteractiveSoundTriggers();
});

function attachInteractiveSoundTriggers() {
  document.querySelectorAll('.btn-snap-primary, .floating-lens-fab').forEach((btn) => {
    btn.addEventListener('click', () => {
      playShutterClickSound();
    });
  });
}

// Load Services
async function loadServices() {
  const container = document.getElementById('servicesGrid');
  if (!container) return;

  const res = await API.get('/api/public/services');
  if (!res.success || !res.data || res.data.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center text-muted py-4">
        <p>No photography services currently listed.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = res.data
    .map(
      (srv, idx) => `
    <div class="col-md-6 col-lg-4 mb-4">
      <div class="service-card viewfinder-box camera-focus-reveal stagger-${(idx % 3) + 1}">
        <div class="corner-bl"></div>
        <div class="corner-br"></div>
        <div>
          <div class="service-icon-box">
            <i class="bi ${srv.icon || 'bi-camera'}"></i>
          </div>
          <h3 class="text-white fs-5 mb-2">${srv.title}</h3>
          <p class="text-muted small mb-3">${srv.shortDescription || srv.description}</p>
          <ul class="list-unstyled text-muted small mb-4">
            ${(srv.features || [])
              .slice(0, 3)
              .map((f) => `<li class="mb-2 d-flex align-items-center"><i class="bi bi-check2 text-warning me-2 fs-6"></i><span>${f}</span></li>`)
              .join('')}
          </ul>
        </div>
        <a href="/booking?service=${encodeURIComponent(srv.title)}" class="btn-snap-outline w-100 py-2 fs-6 mt-3">
          Request Booking <i class="bi bi-arrow-right ms-1"></i>
        </a>
      </div>
    </div>
  `
    )
    .join('');

  initCameraFocusObserver();
  if (typeof initTiltAndSpotlight === 'function') initTiltAndSpotlight();
}

// Load Portfolio Preview
async function loadPortfolioPreview() {
  const container = document.getElementById('portfolioPreviewGrid');
  if (!container) return;

  const res = await API.get('/api/public/portfolio?featured=true');
  if (!res.success || !res.data || !res.data.items || res.data.items.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center text-muted py-4">
        <p>Featured gallery works will be showcased here shortly.</p>
      </div>
    `;
    return;
  }

  const items = res.data.items.slice(0, 6);
  container.innerHTML = items
    .map(
      (item, idx) => `
    <div class="col-md-6 col-lg-4 mb-4">
      <div class="portfolio-card viewfinder-box camera-focus-reveal stagger-${(idx % 3) + 1}" 
           onclick="openPreviewLightbox('${item.mediaUrl}', '${item.title.replace(/'/g, "\\'")}', '${item.category}')">
        <div class="corner-bl"></div>
        <div class="corner-br"></div>
        <img src="${item.thumbnailUrl || item.mediaUrl}" alt="${item.title}" class="portfolio-img" loading="lazy">
        <div class="portfolio-overlay">
          <div class="portfolio-view-badge"><i class="bi bi-eye"></i></div>
          <span class="portfolio-cat-tag">${item.category}</span>
          <h4 class="portfolio-item-title">${item.title}</h4>
          <p class="text-muted small mb-0">${item.location || ''}</p>
        </div>
      </div>
    </div>
  `
    )
    .join('');

  initCameraFocusObserver();
  if (typeof initTiltAndSpotlight === 'function') initTiltAndSpotlight();
}

// Load Testimonials
async function loadTestimonials() {
  const container = document.getElementById('testimonialsGrid');
  if (!container) return;

  const res = await API.get('/api/public/testimonials');
  if (!res.success || !res.data || res.data.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center text-muted py-4">
        <p>Client testimonials will appear here.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = res.data
    .map(
      (t, idx) => `
    <div class="col-md-6 col-lg-4 mb-4">
      <div class="testimonial-card camera-focus-reveal stagger-${(idx % 3) + 1}">
        <div>
          <div class="quote-icon"><i class="bi bi-quote"></i></div>
          <p class="text-white small mb-4" style="line-height: 1.7; font-style: italic;">"${t.testimonial}"</p>
        </div>
        <div class="d-flex align-items-center gap-3 pt-3 border-top border-secondary border-opacity-25">
          ${
            t.photo
              ? `<img src="${t.photo}" alt="${t.name}" class="rounded-circle" style="width: 48px; height: 48px; object-fit: cover; border: 1.5px solid var(--color-accent);">`
              : `<div class="rounded-circle bg-secondary d-flex align-items-center justify-content-center text-white fw-bold" style="width: 48px; height: 48px; border: 1.5px solid var(--color-accent);">${t.name[0]}</div>`
          }
          <div>
            <h5 class="text-white fs-6 mb-0">${t.name}</h5>
            <div class="text-muted small">${t.designation}${t.company ? ` • ${t.company}` : ''}</div>
          </div>
        </div>
      </div>
    </div>
  `
    )
    .join('');

  initCameraFocusObserver();
  if (typeof initTiltAndSpotlight === 'function') initTiltAndSpotlight();
}

// Load Client Brands into 35mm Filmstrip Track
async function loadClientBrands() {
  const container = document.getElementById('filmstripMarquee');
  if (!container) return;

  const res = await API.get('/api/public/clients');
  if (res.success && res.data && res.data.length > 0) {
    const clients = res.data;
    // Repeat list to create an endless smooth loop
    const looped = [...clients, ...clients];
    container.innerHTML = looped
      .map(
        (b, idx) => `
      <div class="filmstrip-frame-card">
        <span class="filmstrip-frame-idx">▶ ${String(idx + 21).padStart(2, '0')}A</span>
        <div>
          <div class="filmstrip-brand-title">${b.name}</div>
          <div class="filmstrip-brand-role">${b.website ? b.website.replace('https://', '') : 'Editorial Commission'}</div>
        </div>
      </div>
    `
      )
      .join('');
  }
}

// Interactive Lens Focal Explorer
const FOCAL_DATA = {
  '35mm': {
    title: "35mm Prime — The Storyteller's Eye",
    desc: 'Wide environmental framing capturing subject and ambience in natural, cinema-like harmony.',
    iso: 'ISO 100 • 1/500s',
    icon: 'bi-aspect-ratio',
  },
  '50mm': {
    title: '50mm F/1.2 — The Human Perspective',
    desc: 'True-to-life organic field of view with razor-sharp micro-contrast and creamy background isolation.',
    iso: 'ISO 200 • 1/1000s',
    icon: 'bi-person-bounding-box',
  },
  '85mm': {
    title: '85mm F/1.4 — Intimate Cine Compression',
    desc: 'Flattering facial compression and buttery bokeh for romantic wedding vows and high-fashion spreads.',
    iso: 'ISO 64 • 1/800s',
    icon: 'bi-heart-half',
  },
  '24mm': {
    title: '24mm F/2.8 — Grand Spatial Scale',
    desc: 'Architectural precision with zero distortion, monumental ceilings, and geometric shadow play.',
    iso: 'ISO 400 • 1/250s',
    icon: 'bi-building-fill-gear',
  },
};

function selectFocalLens(focalKey) {
  playShutterClickSound();
  
  const buttons = document.querySelectorAll('#focalSelectorBar .focal-btn');
  buttons.forEach((btn) => {
    if (btn.dataset.focal === focalKey) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  const data = FOCAL_DATA[focalKey];
  if (!data) return;

  const titleEl = document.getElementById('focalTitle');
  const descEl = document.getElementById('focalDesc');
  const isoEl = document.getElementById('focalIsoTag');
  const iconEl = document.getElementById('focalIcon');

  if (titleEl) titleEl.textContent = data.title;
  if (descEl) descEl.textContent = data.desc;
  if (isoEl) isoEl.textContent = data.iso;
  if (iconEl) iconEl.innerHTML = `<i class="bi ${data.icon}"></i>`;
}

window.selectFocalLens = selectFocalLens;

// Check & Show Offer Popup
async function checkOfferPopup() {
  const hasSeen = sessionStorage.getItem('snapcentral_offer_popup_seen');
  if (hasSeen) return;

  const res = await API.get('/api/public/offers');
  if (res.success && res.data && res.data.popupOffer) {
    const offer = res.data.popupOffer;
    const modalEl = document.getElementById('offerModal');
    if (modalEl) {
      const titleEl = document.getElementById('offerPopupTitle');
      const descEl = document.getElementById('offerPopupDesc');
      if (titleEl) titleEl.textContent = offer.title;
      if (descEl) descEl.textContent = offer.description;
      const cta = document.getElementById('offerPopupCta');
      if (cta) {
        cta.textContent = offer.ctaText || 'Learn More';
        cta.href = offer.ctaUrl || '/booking';
      }
      if (offer.image) {
        const img = document.getElementById('offerPopupImg');
        if (img) {
          img.src = offer.image;
          img.style.display = 'block';
        }
      }

      // Show Bootstrap Modal after gentle delay
      setTimeout(() => {
        const bsModal = new bootstrap.Modal(modalEl);
        bsModal.show();
        sessionStorage.setItem('snapcentral_offer_popup_seen', 'true');
      }, 2500);
    }
  }
}

// Lightbox preview for Homepage
function openPreviewLightbox(url, title, category) {
  triggerShutterFlash();

  let lb = document.getElementById('globalLightbox');
  if (!lb) {
    lb = document.createElement('div');
    lb.id = 'globalLightbox';
    lb.className = 'gallery-lightbox';
    lb.innerHTML = `
      <div class="lightbox-content-wrap">
        <button class="lightbox-close-btn" onclick="closeLightbox()">&times;</button>
        <img src="" id="lightboxImg" class="lightbox-media" alt="Portfolio Preview">
        <div class="text-center mt-3">
          <span class="text-warning small text-uppercase tracking-wider" id="lightboxCat"></span>
          <h4 class="text-white fs-5 mt-1" id="lightboxTitle"></h4>
        </div>
      </div>
    `;
    document.body.appendChild(lb);
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
    });
  }

  const imgEl = document.getElementById('lightboxImg');
  const titleEl = document.getElementById('lightboxTitle');
  const catEl = document.getElementById('lightboxCat');
  if (imgEl) imgEl.src = url;
  if (titleEl) titleEl.textContent = title;
  if (catEl) catEl.textContent = category;
  lb.classList.add('active');
}

function closeLightbox() {
  const lb = document.getElementById('globalLightbox');
  if (lb) lb.classList.remove('active');
}

window.openPreviewLightbox = openPreviewLightbox;
window.closeLightbox = closeLightbox;
