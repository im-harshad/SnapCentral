/**
 * SNAPCENTRAL — Website Content CMS Manager
 * Directly updates MongoDB for Hero, About, Custom Quote, and Footer sections
 */

document.addEventListener('DOMContentLoaded', async () => {
  await checkAdminAuth();
  loadContent();
  setupCmsForms();
});

async function loadContent() {
  const res = await API.get('/api/admin/content');
  if (!res.success || !res.data) {
    showToast('Failed to load site content.', 'error');
    return;
  }

  const c = res.data;

  // 1. Hero Content Form
  if (c.hero) {
    document.getElementById('cmsHeroTitle').value = c.hero.title || '';
    document.getElementById('cmsHeroSubtitle').value = c.hero.subtitle || '';
    document.getElementById('cmsHeroBgImage').value = c.hero.bgImage || '';
    document.getElementById('cmsHeroVideoUrl').value = c.hero.videoUrl || '';
    document.getElementById('cmsHeroPrimaryCta').value = c.hero.primaryCta || '';
    document.getElementById('cmsHeroPrimaryCtaUrl').value = c.hero.primaryCtaUrl || '';
    document.getElementById('cmsHeroSecondaryCta').value = c.hero.secondaryCta || '';
    document.getElementById('cmsHeroSecondaryCtaUrl').value = c.hero.secondaryCtaUrl || '';
  }

  // 2. About Content Form
  if (c.about) {
    document.getElementById('cmsAboutHeading').value = c.about.heading || '';
    document.getElementById('cmsAboutSubtitle').value = c.about.subtitle || '';
    document.getElementById('cmsAboutIntro').value = c.about.intro || '';
    document.getElementById('cmsAboutDescription').value = c.about.description || '';
    document.getElementById('cmsAboutImage').value = c.about.image || '';
    document.getElementById('cmsAboutCtaText').value = c.about.ctaText || '';
    document.getElementById('cmsAboutCtaUrl').value = c.about.ctaUrl || '';
  }

  // 3. Custom Quote Form
  if (c.custom_quote) {
    document.getElementById('cmsQuoteHeading').value = c.custom_quote.heading || '';
    document.getElementById('cmsQuoteDescription').value = c.custom_quote.description || '';
    document.getElementById('cmsQuoteCtaText').value = c.custom_quote.ctaText || '';
    document.getElementById('cmsQuoteCtaUrl').value = c.custom_quote.ctaUrl || '';
  }

  // 4. Footer Form
  if (c.footer) {
    document.getElementById('cmsFooterBio').value = c.footer.bio || '';
    document.getElementById('cmsFooterCopyright').value = c.footer.copyright || '';
  }
}

function setupCmsForms() {
  // Hero Form
  document.getElementById('heroCmsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      title: document.getElementById('cmsHeroTitle').value.trim(),
      subtitle: document.getElementById('cmsHeroSubtitle').value.trim(),
      bgImage: document.getElementById('cmsHeroBgImage').value.trim(),
      videoUrl: document.getElementById('cmsHeroVideoUrl').value.trim(),
      primaryCta: document.getElementById('cmsHeroPrimaryCta').value.trim(),
      primaryCtaUrl: document.getElementById('cmsHeroPrimaryCtaUrl').value.trim(),
      secondaryCta: document.getElementById('cmsHeroSecondaryCta').value.trim(),
      secondaryCtaUrl: document.getElementById('cmsHeroSecondaryCtaUrl').value.trim(),
    };

    const res = await API.patch('/api/admin/content/hero', payload);
    if (res.success) {
      showToast('Hero section permanently updated in MongoDB!', 'success');
    } else {
      showToast(res.message || 'Failed to update Hero section.', 'error');
    }
  });

  // Hero Image Upload
  document.getElementById('heroBgImageFile')?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('media', file);

    showToast('Uploading hero image...', 'info', 2000);
    const res = await API.uploadFile('/api/admin/upload', formData);
    if (res.success && res.data) {
      document.getElementById('cmsHeroBgImage').value = res.data.url;
      showToast('Hero image uploaded!', 'success');
    }
  });

  // About Form
  document.getElementById('aboutCmsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      heading: document.getElementById('cmsAboutHeading').value.trim(),
      subtitle: document.getElementById('cmsAboutSubtitle').value.trim(),
      intro: document.getElementById('cmsAboutIntro').value.trim(),
      description: document.getElementById('cmsAboutDescription').value.trim(),
      image: document.getElementById('cmsAboutImage').value.trim(),
      ctaText: document.getElementById('cmsAboutCtaText').value.trim(),
      ctaUrl: document.getElementById('cmsAboutCtaUrl').value.trim(),
    };

    const res = await API.patch('/api/admin/content/about', payload);
    if (res.success) {
      showToast('About section permanently updated in MongoDB!', 'success');
    } else {
      showToast(res.message || 'Failed to update About section.', 'error');
    }
  });

  // About Image Upload
  document.getElementById('aboutImageFile')?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('media', file);

    showToast('Uploading about image...', 'info', 2000);
    const res = await API.uploadFile('/api/admin/upload', formData);
    if (res.success && res.data) {
      document.getElementById('cmsAboutImage').value = res.data.url;
      showToast('About image uploaded!', 'success');
    }
  });

  // Custom Quote Form
  document.getElementById('quoteCmsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      heading: document.getElementById('cmsQuoteHeading').value.trim(),
      description: document.getElementById('cmsQuoteDescription').value.trim(),
      ctaText: document.getElementById('cmsQuoteCtaText').value.trim(),
      ctaUrl: document.getElementById('cmsQuoteCtaUrl').value.trim(),
    };

    const res = await API.patch('/api/admin/content/custom_quote', payload);
    if (res.success) {
      showToast('Custom quote section permanently updated in MongoDB!', 'success');
    } else {
      showToast(res.message || 'Failed to update Quote section.', 'error');
    }
  });

  // Footer Form
  document.getElementById('footerCmsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      bio: document.getElementById('cmsFooterBio').value.trim(),
      copyright: document.getElementById('cmsFooterCopyright').value.trim(),
    };

    const res = await API.patch('/api/admin/content/footer', payload);
    if (res.success) {
      showToast('Footer settings permanently updated in MongoDB!', 'success');
    } else {
      showToast(res.message || 'Failed to update footer.', 'error');
    }
  });
}
