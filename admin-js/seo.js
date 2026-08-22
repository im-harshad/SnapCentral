/**
 * SNAPCENTRAL — SEO & OpenGraph Configuration Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  await checkAdminAuth();
  loadSeo();
  setupSeoForm();
});

async function loadSeo() {
  const res = await API.get('/api/admin/seo');
  if (!res.success || !res.data) return;

  const s = res.data;
  document.getElementById('seoMetaTitle').value = s.metaTitle || '';
  document.getElementById('seoMetaDescription').value = s.metaDescription || '';
  document.getElementById('seoMetaKeywords').value = s.metaKeywords || '';
  document.getElementById('seoOgTitle').value = s.ogTitle || '';
  document.getElementById('seoOgDescription').value = s.ogDescription || '';
  document.getElementById('seoOgImage').value = s.ogImage || '';
  document.getElementById('seoCanonicalUrl').value = s.canonicalUrl || '';
  document.getElementById('seoRobotsTxt').value = s.robotsTxt || '';
}

function setupSeoForm() {
  const form = document.getElementById('seoForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const payload = {
      metaTitle: document.getElementById('seoMetaTitle').value.trim(),
      metaDescription: document.getElementById('seoMetaDescription').value.trim(),
      metaKeywords: document.getElementById('seoMetaKeywords').value.trim(),
      ogTitle: document.getElementById('seoOgTitle').value.trim(),
      ogDescription: document.getElementById('seoOgDescription').value.trim(),
      ogImage: document.getElementById('seoOgImage').value.trim(),
      canonicalUrl: document.getElementById('seoCanonicalUrl').value.trim(),
      robotsTxt: document.getElementById('seoRobotsTxt').value.trim(),
    };

    const res = await API.patch('/api/admin/seo', payload);
    if (res.success) {
      showToast('SEO settings permanently saved in MongoDB!', 'success');
    } else {
      showToast(res.message || 'Failed to update SEO settings.', 'error');
    }
  });
}
