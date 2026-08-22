/**
 * SNAPCENTRAL — Dynamic CMS Content Loader & Hydrator
 * Fetches dynamic content from server and populates DOM with motion effects
 */

async function loadSiteContent() {
  const res = await API.get('/api/public/site-content');
  if (!res.success || !res.data) return;

  const { content, settings, seo } = res.data;

  // Hydrate SEO & Meta
  if (seo) {
    if (seo.metaTitle) document.title = seo.metaTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && seo.metaDescription) metaDesc.setAttribute('content', seo.metaDescription);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle && seo.ogTitle) ogTitle.setAttribute('content', seo.ogTitle);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && seo.ogDescription) ogDesc.setAttribute('content', seo.ogDescription);
    const ogImg = document.querySelector('meta[property="og:image"]');
    if (ogImg && seo.ogImage) ogImg.setAttribute('content', seo.ogImage);
  }

  // Hydrate Navigation
  if (content && content.navigation) {
    const brandEls = document.querySelectorAll('.cms-brand-text');
    brandEls.forEach((el) => {
      el.innerHTML = `SNAP<span>CENTRAL</span>`;
    });
  }

  // Hydrate Hero Section
  if (content && content.hero) {
    const heroTitle = document.getElementById('heroTitle');
    const heroSubtitle = document.getElementById('heroSubtitle');
    const heroBg = document.getElementById('heroBgMedia');
    const heroPrimaryCta = document.getElementById('heroPrimaryCta');
    const heroSecondaryCta = document.getElementById('heroSecondaryCta');

    if (heroTitle && content.hero.title) heroTitle.textContent = content.hero.title;
    if (heroSubtitle && content.hero.subtitle) heroSubtitle.textContent = content.hero.subtitle;
    if (heroBg && content.hero.bgImage) heroBg.src = content.hero.bgImage;
    if (heroPrimaryCta && content.hero.primaryCta) {
      heroPrimaryCta.textContent = content.hero.primaryCta;
      heroPrimaryCta.href = content.hero.primaryCtaUrl || '/gallery';
    }
    if (heroSecondaryCta && content.hero.secondaryCta) {
      heroSecondaryCta.textContent = content.hero.secondaryCta;
      heroSecondaryCta.href = content.hero.secondaryCtaUrl || '/booking';
    }
  }

  // Hydrate About Section
  if (content && content.about) {
    const aboutHeading = document.getElementById('aboutHeading');
    const aboutSubtitle = document.getElementById('aboutSubtitle');
    const aboutIntro = document.getElementById('aboutIntro');
    const aboutDesc = document.getElementById('aboutDescription');
    const aboutImg = document.getElementById('aboutImage');
    const aboutStatsContainer = document.getElementById('aboutStatsContainer');
    const aboutCta = document.getElementById('aboutCta');

    if (aboutHeading) aboutHeading.textContent = content.about.heading || 'Behind The Lens';
    if (aboutSubtitle) aboutSubtitle.textContent = content.about.subtitle || '';
    if (aboutIntro) aboutIntro.textContent = content.about.intro || '';
    if (aboutDesc) aboutDesc.textContent = content.about.description || '';
    if (aboutImg && content.about.image) aboutImg.src = content.about.image;
    if (aboutCta && content.about.ctaText) {
      aboutCta.textContent = content.about.ctaText;
      aboutCta.href = content.about.ctaUrl || '/booking';
    }

    if (aboutStatsContainer && Array.isArray(content.about.stats)) {
      aboutStatsContainer.innerHTML = content.about.stats
        .map(
          (st) => `
        <div class="col-6 col-md-3 text-center mb-3">
          <div class="font-display fs-2 text-warning fw-bold">${st.value}</div>
          <div class="text-muted small text-uppercase tracking-wider mt-1">${st.label}</div>
        </div>
      `
        )
        .join('');
    }
  }

  // Hydrate How Booking Works
  if (content && content.how_it_works && document.getElementById('howItWorksContainer')) {
    const container = document.getElementById('howItWorksContainer');
    const steps = content.how_it_works.steps || [];
    container.innerHTML = steps
      .map(
        (step, idx) => `
      <div class="col-md-6 col-lg-3 mb-4">
        <div class="process-step-card camera-focus-reveal stagger-${(idx % 4) + 1}">
          <div class="process-step-num">${step.number}</div>
          <h4 class="text-white fs-5 mb-2">${step.title}</h4>
          <p class="text-muted small mb-0">${step.description}</p>
        </div>
      </div>
    `
      )
      .join('');
  }

  // Hydrate Custom Quote
  if (content && content.custom_quote) {
    const quoteHeading = document.getElementById('customQuoteHeading');
    const quoteDesc = document.getElementById('customQuoteDesc');
    const quoteCta = document.getElementById('customQuoteCta');

    if (quoteHeading) quoteHeading.textContent = content.custom_quote.heading;
    if (quoteDesc) quoteDesc.textContent = content.custom_quote.description;
    if (quoteCta) {
      quoteCta.textContent = content.custom_quote.ctaText || 'Get Your Custom Quote';
      quoteCta.href = content.custom_quote.ctaUrl || '/booking';
    }
  }

  // Hydrate Why Choose SnapCentral
  if (content && content.why_choose && document.getElementById('whyChooseContainer')) {
    const container = document.getElementById('whyChooseContainer');
    const items = content.why_choose.items || [];
    container.innerHTML = items
      .map(
        (item, idx) => `
      <div class="col-md-6 col-lg-3 mb-4">
        <div class="service-card p-4 camera-focus-reveal stagger-${(idx % 4) + 1}">
          <div class="service-icon-box mb-3">
            <i class="bi ${item.icon || 'bi-stars'}"></i>
          </div>
          <h4 class="text-white fs-5 mb-2">${item.title}</h4>
          <p class="text-muted small mb-0">${item.description}</p>
        </div>
      </div>
    `
      )
      .join('');
  }

  // Hydrate Footer & Business Info
  if (settings) {
    const phoneEls = document.querySelectorAll('.cms-phone');
    const emailEls = document.querySelectorAll('.cms-email');
    const addrEls = document.querySelectorAll('.cms-address');
    const hoursEls = document.querySelectorAll('.cms-hours');

    phoneEls.forEach((el) => {
      el.textContent = settings.phone || '+1 (555) 234-5678';
      if (el.tagName === 'A') el.href = `tel:${settings.phone}`;
    });
    emailEls.forEach((el) => {
      el.textContent = settings.email || 'contact@snapcentral.com';
      if (el.tagName === 'A') el.href = `mailto:${settings.email}`;
    });
    addrEls.forEach((el) => {
      el.textContent = settings.address || '';
    });
    hoursEls.forEach((el) => {
      el.textContent = settings.businessHours || '';
    });

    // Hydrate Footer Social Links
    const socialContainers = document.querySelectorAll('.cms-social-links, #cmsFooterSocialLinks');
    if (socialContainers.length > 0) {
      let links = settings.socialLinksList;
      if (!links || !Array.isArray(links) || links.length === 0) {
        links = [];
        if (settings.socialLinks) {
          const iconMap = {
            instagram: 'bi-instagram',
            facebook: 'bi-facebook',
            twitter: 'bi-twitter-x',
            youtube: 'bi-youtube',
            behance: 'bi-behance',
            linkedin: 'bi-linkedin',
            pinterest: 'bi-pinterest',
            tiktok: 'bi-tiktok',
            whatsapp: 'bi-whatsapp',
          };
          Object.entries(settings.socialLinks).forEach(([key, url]) => {
            if (url && typeof url === 'string' && url.trim()) {
              const platformName = key.charAt(0).toUpperCase() + key.slice(1);
              links.push({
                platform: platformName,
                icon: iconMap[key.toLowerCase()] || 'bi-globe',
                url: url.trim(),
              });
            }
          });
        }
      }

      if (links && links.length > 0) {
        const socialHtml = links
          .map((item) => {
            const iconClass = item.icon.startsWith('bi-') ? item.icon : `bi-${item.icon}`;
            return `<a href="${item.url || '#'}" target="_blank" rel="noopener" class="text-warning transition-hover" title="${item.platform || 'Social Link'}" aria-label="${item.platform || 'Social Link'}"><i class="bi ${iconClass}"></i></a>`;
          })
          .join('');
        socialContainers.forEach((container) => {
          container.innerHTML = socialHtml;
        });
      }
    }
  }

  // Initialize focus animations and mouse tracking
  setTimeout(() => {
    initCameraFocusObserver();
    if (typeof initTiltAndSpotlight === 'function') initTiltAndSpotlight();
  }, 100);
}

window.loadSiteContent = loadSiteContent;
