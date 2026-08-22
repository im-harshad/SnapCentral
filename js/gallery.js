/**
 * SNAPCENTRAL — Editorial Portfolio Gallery Script
 * Enhanced with Photo Alignment, Masonry/Uniform Grid, Shutter Flash, and Lightbox Carousel
 */

let allGalleryItems = [];
let currentFilteredItems = [];
let currentFilter = 'all';
let currentLayout = 'masonry'; // 'masonry' | 'grid'
let currentLightboxIndex = 0;

document.addEventListener('DOMContentLoaded', async () => {
  initNavbarScroll();
  initInteractiveCursor();
  await loadSiteContent();
  await loadGalleryContent();
});

async function loadGalleryContent() {
  const grid = document.getElementById('galleryGrid');
  const filterTabs = document.getElementById('galleryFilterTabs');
  if (!grid) return;

  const res = await API.get('/api/public/portfolio');
  if (!res.success || !res.data) {
    grid.innerHTML = `<div class="col-12 text-center text-muted py-5"><p>Unable to load portfolio images.</p></div>`;
    return;
  }

  allGalleryItems = res.data.items || [];
  currentFilteredItems = [...allGalleryItems];
  const categories = res.data.categories || [];

  // Build filter tabs
  if (filterTabs && categories.length > 0) {
    filterTabs.innerHTML = categories
      .map(
        (cat) => `
      <button class="btn-snap-outline ${cat.slug === 'all' ? 'active' : ''}" 
              onclick="filterGallery('${cat.slug}')" 
              data-cat="${cat.slug}">
        ${cat.name}
      </button>
    `
      )
      .join('');
  }

  updateGalleryCount(currentFilteredItems.length);
  renderGallery(currentFilteredItems);
}

function updateGalleryCount(count) {
  const countBadge = document.getElementById('galleryCountBadge');
  if (countBadge) {
    countBadge.innerHTML = `<i class="bi bi-camera me-1"></i> ${count} Works Exhibited`;
  }
}

function setGalleryLayout(mode) {
  currentLayout = mode;
  playShutterClickSound();

  const grid = document.getElementById('galleryGrid');
  const masonryBtn = document.getElementById('layoutMasonryBtn');
  const gridBtn = document.getElementById('layoutGridBtn');

  if (masonryBtn && gridBtn) {
    if (mode === 'masonry') {
      masonryBtn.classList.add('active');
      gridBtn.classList.remove('active');
    } else {
      gridBtn.classList.add('active');
      masonryBtn.classList.remove('active');
    }
  }

  if (grid) {
    grid.className = `gallery-editorial-grid ${mode === 'masonry' ? 'masonry-mode' : 'grid-mode'}`;
  }

  renderGallery(currentFilteredItems);
}

function filterGallery(categorySlug) {
  currentFilter = categorySlug;
  playShutterClickSound();

  // Update active tab buttons
  const buttons = document.querySelectorAll('#galleryFilterTabs button');
  buttons.forEach((btn) => {
    if (btn.dataset.cat === categorySlug) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  if (categorySlug === 'all') {
    currentFilteredItems = [...allGalleryItems];
  } else {
    currentFilteredItems = allGalleryItems.filter(
      (item) => item.category?.toLowerCase() === categorySlug.toLowerCase()
    );
  }

  updateGalleryCount(currentFilteredItems.length);
  renderGallery(currentFilteredItems);
}

function renderGallery(items) {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="text-center text-muted py-5 w-100" style="grid-column: 1 / -1;">
        <i class="bi bi-camera fs-1 mb-3 d-block text-secondary"></i>
        <p class="fs-5 text-white mb-1">No photography works in this category yet.</p>
        <p class="small text-muted">Select "All Work" or explore our other visual archives.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = items
    .map(
      (item, idx) => `
    <div class="gallery-item-wrap">
      <div class="portfolio-card viewfinder-box camera-focus-reveal" 
           onclick="openLightboxIndex(${idx})">
        <div class="corner-bl"></div>
        <div class="corner-br"></div>
        ${
          item.mediaType === 'video'
            ? `<video src="${item.mediaUrl}" class="portfolio-img" muted loop playsinline onmouseover="this.play()" onmouseout="this.pause()"></video>`
            : `<img src="${item.mediaUrl}" alt="${item.title}" class="portfolio-img" loading="lazy">`
        }
        <div class="portfolio-overlay">
          <div class="portfolio-view-badge">${item.mediaType === 'video' ? '<i class="bi bi-play-fill"></i>' : '<i class="bi bi-zoom-in"></i>'}</div>
          <span class="portfolio-cat-tag">${item.category}</span>
          <h3 class="portfolio-item-title">${item.title}</h3>
          <div class="d-flex justify-content-between text-muted small mt-1">
            <span>${item.location || ''}</span>
            <span>${item.client || ''}</span>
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

function openLightboxIndex(index) {
  currentLightboxIndex = index;
  const item = currentFilteredItems[index];
  if (!item) return;

  triggerShutterFlash();
  initGlobalLightbox();
  displayLightboxItem(item);
}

function displayLightboxItem(item) {
  const lb = document.getElementById('globalLightbox');
  const mediaContainer = document.getElementById('lightboxMediaContainer');
  const titleEl = document.getElementById('lightboxTitle');
  const catEl = document.getElementById('lightboxCat');
  const descEl = document.getElementById('lightboxDesc');
  const metaEl = document.getElementById('lightboxMeta');

  if (item.mediaType === 'video') {
    mediaContainer.innerHTML = `<video src="${item.mediaUrl}" controls autoplay class="lightbox-media"></video>`;
  } else {
    mediaContainer.innerHTML = `<img src="${item.mediaUrl}" class="lightbox-media" alt="${item.title}">`;
  }

  if (titleEl) titleEl.textContent = item.title;
  if (catEl) catEl.textContent = item.category;
  if (descEl) descEl.textContent = item.description || '';
  if (metaEl) {
    const parts = [item.location, item.client, item.shootDate].filter(Boolean);
    metaEl.textContent = parts.join(' • ');
  }

  lb.classList.add('active');
}

function navigateLightbox(direction) {
  playShutterClickSound();
  currentLightboxIndex = (currentLightboxIndex + direction + currentFilteredItems.length) % currentFilteredItems.length;
  displayLightboxItem(currentFilteredItems[currentLightboxIndex]);
}

function initGlobalLightbox() {
  let lb = document.getElementById('globalLightbox');
  if (!lb) {
    lb = document.createElement('div');
    lb.id = 'globalLightbox';
    lb.className = 'gallery-lightbox';
    lb.innerHTML = `
      <div class="lightbox-content-wrap position-relative">
        <button class="lightbox-close-btn" onclick="closeLightbox()">&times;</button>
        <button class="lightbox-nav-btn lightbox-prev-btn" onclick="navigateLightbox(-1)" title="Previous Image"><i class="bi bi-chevron-left"></i></button>
        <button class="lightbox-nav-btn lightbox-next-btn" onclick="navigateLightbox(1)" title="Next Image"><i class="bi bi-chevron-right"></i></button>
        
        <div id="lightboxMediaContainer"></div>
        <div class="text-center mt-3 px-3">
          <span class="text-warning small text-uppercase tracking-wider" id="lightboxCat"></span>
          <h4 class="text-white fs-5 mt-1 font-display" id="lightboxTitle"></h4>
          <p class="text-muted small mb-1" id="lightboxDesc" style="max-width: 600px; margin: 0 auto;"></p>
          <div class="badge-gold mt-2 d-inline-block" id="lightboxMeta"></div>
        </div>
      </div>
    `;
    document.body.appendChild(lb);

    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
      if (e.key === 'ArrowRight') navigateLightbox(1);
    });
  }
}

function closeLightbox() {
  const lb = document.getElementById('globalLightbox');
  if (lb) {
    lb.classList.remove('active');
    const mediaContainer = document.getElementById('lightboxMediaContainer');
    if (mediaContainer) mediaContainer.innerHTML = '';
  }
}

window.filterGallery = filterGallery;
window.setGalleryLayout = setGalleryLayout;
window.openLightboxIndex = openLightboxIndex;
window.navigateLightbox = navigateLightbox;
window.closeLightbox = closeLightbox;

