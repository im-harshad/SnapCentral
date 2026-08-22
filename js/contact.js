/**
 * SNAPCENTRAL — Contact Page Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  initNavbarScroll();
  initInteractiveCursor();
  await loadSiteContent();
  setupContactForm();
});

function setupContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('submitContactBtn');
    const originalText = submitBtn.innerHTML;

    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const phone = document.getElementById('contactPhone').value.trim();
    const subject = document.getElementById('contactSubject').value.trim();
    const message = document.getElementById('contactMessage').value.trim();

    if (!name || !email || !subject || !message) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Sending Message...`;

    const res = await API.post('/api/public/contact', {
      name,
      email,
      phone,
      subject,
      message,
    });

    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;

    if (res.success) {
      showToast(res.message || 'Your message has been sent successfully!', 'success');
      form.reset();
    } else {
      showToast(res.message || 'Failed to send message. Please try again.', 'error');
    }
  });
}
