/**
 * SNAPCENTRAL — Business Settings & Admin Profile Script
 */

const POPULAR_ICONS = [
  { label: 'Instagram', value: 'bi-instagram' },
  { label: 'Facebook', value: 'bi-facebook' },
  { label: 'X / Twitter', value: 'bi-twitter-x' },
  { label: 'YouTube', value: 'bi-youtube' },
  { label: 'LinkedIn', value: 'bi-linkedin' },
  { label: 'Behance', value: 'bi-behance' },
  { label: 'Pinterest', value: 'bi-pinterest' },
  { label: 'TikTok', value: 'bi-tiktok' },
  { label: 'WhatsApp', value: 'bi-whatsapp' },
  { label: 'Camera / Photography', value: 'bi-camera' },
  { label: 'Website / Globe', value: 'bi-globe' },
  { label: 'Email', value: 'bi-envelope' },
  { label: 'Discord', value: 'bi-discord' },
  { label: 'Spotify', value: 'bi-spotify' },
];

document.addEventListener('DOMContentLoaded', async () => {
  await checkAdminAuth();
  loadSettings();
  setupSettingsForms();
});

async function loadSettings() {
  // Fetch current admin profile info
  const authRes = await API.get('/api/admin/auth/me');
  if (authRes && authRes.success && authRes.data) {
    const adminNameInput = document.getElementById('adminNameInput');
    if (adminNameInput && authRes.data.name) {
      adminNameInput.value = authRes.data.name;
    }
  }

  const res = await API.get('/api/admin/settings');
  if (!res.success || !res.data) return;

  const s = res.data;
  document.getElementById('settingBusinessName').value = s.businessName || '';
  document.getElementById('settingTagline').value = s.tagline || '';
  document.getElementById('settingEmail').value = s.email || '';
  document.getElementById('settingPhone').value = s.phone || '';
  document.getElementById('settingWhatsapp').value = s.whatsapp || '';
  document.getElementById('settingAddress').value = s.address || '';
  document.getElementById('settingBusinessHours').value = s.businessHours || '';
  document.getElementById('settingNoticeDays').value = s.bookingNoticeDays || 2;
  document.getElementById('settingAdvanceMonths').value = s.maxAdvanceBookingMonths || 12;

  // Load Social Profiles
  const container = document.getElementById('adminSocialLinksList');
  if (container) {
    container.innerHTML = '';
    let links = s.socialLinksList;
    if (!links || !Array.isArray(links) || links.length === 0) {
      links = [];
      if (s.socialLinks) {
        const iconMap = {
          instagram: 'bi-instagram',
          facebook: 'bi-facebook',
          twitter: 'bi-twitter-x',
          youtube: 'bi-youtube',
          behance: 'bi-behance',
          linkedin: 'bi-linkedin',
        };
        Object.entries(s.socialLinks).forEach(([key, val]) => {
          if (val && typeof val === 'string' && val.trim()) {
            links.push({
              platform: key.charAt(0).toUpperCase() + key.slice(1),
              icon: iconMap[key.toLowerCase()] || 'bi-globe',
              url: val.trim(),
            });
          }
        });
      }
    }

    if (links.length === 0) {
      // Default fallback rows
      links = [
        { platform: 'Instagram', icon: 'bi-instagram', url: 'https://instagram.com/snapcentral' },
        { platform: 'Facebook', icon: 'bi-facebook', url: 'https://facebook.com/snapcentral' },
        { platform: 'X / Twitter', icon: 'bi-twitter-x', url: 'https://twitter.com/snapcentral' },
      ];
    }

    links.forEach((item) => addSocialProfileRow(item.platform, item.icon, item.url));
  }
}

function addSocialProfileRow(platform = '', icon = 'bi-instagram', url = '') {
  const container = document.getElementById('adminSocialLinksList');
  if (!container) return;

  const rowId = 'soc_row_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
  const div = document.createElement('div');
  div.className = 'social-profile-row p-3 border border-secondary border-opacity-25 rounded bg-dark bg-opacity-50 position-relative';
  div.id = rowId;

  const iconOptionsHtml = POPULAR_ICONS.map(
    (opt) => `<option value="${opt.value}" ${opt.value === icon ? 'selected' : ''}>${opt.label}</option>`
  ).join('');

  div.innerHTML = `
    <div class="d-flex align-items-end gap-2 w-100 flex-nowrap">
      <!-- 1. Icon Preview -->
      <div style="width: 44px; flex-shrink: 0;">
        <label class="form-snap-label small mb-1 opacity-75 text-center d-block" style="font-size: 0.7rem;">Icon</label>
        <div class="social-icon-preview d-flex align-items-center justify-content-center border border-secondary border-opacity-25 rounded bg-black" style="width: 44px; height: 44px;">
          <i class="bi ${icon || 'bi-globe'} fs-4 text-warning icon-preview-el"></i>
        </div>
      </div>

      <!-- 2. Platform Name -->
      <div style="flex: 1 1 22%; min-width: 90px;">
        <label class="form-snap-label small mb-1 opacity-75 text-truncate d-block" style="font-size: 0.7rem;">Platform Name</label>
        <input type="text" class="form-snap-control social-platform-input px-2" placeholder="e.g. Instagram" value="${escapeHtml(platform)}">
      </div>

      <!-- 3. Icon Style -->
      <div style="flex: 1 1 25%; min-width: 100px;">
        <label class="form-snap-label small mb-1 opacity-75 text-truncate d-block" style="font-size: 0.7rem;">Icon Style</label>
        <select class="form-snap-control social-icon-select px-2" onchange="updateRowIconPreview('${rowId}', this.value)">
          ${iconOptionsHtml}
          <option value="custom" ${!POPULAR_ICONS.some((o) => o.value === icon) ? 'selected' : ''}>Custom Class...</option>
        </select>
        <input type="text" class="form-snap-control social-custom-icon-input mt-1 px-2 ${!POPULAR_ICONS.some((o) => o.value === icon) ? '' : 'd-none'}" placeholder="bi-camera" value="${escapeHtml(icon)}" oninput="updateRowIconPreview('${rowId}', this.value)">
      </div>

      <!-- 4. Target Profile URL -->
      <div style="flex: 2 1 45%; min-width: 120px;">
        <label class="form-snap-label small mb-1 opacity-75 text-truncate d-block" style="font-size: 0.7rem;">Target Profile URL</label>
        <input type="url" class="form-snap-control social-url-input px-2" placeholder="https://..." value="${escapeHtml(url)}">
      </div>

      <!-- 5. Delete Action -->
      <div style="width: 44px; flex-shrink: 0;">
        <button type="button" class="btn btn-outline-danger d-flex align-items-center justify-content-center p-0" style="width: 44px; height: 44px;" onclick="removeSocialRow('${rowId}')" title="Remove Profile">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    </div>
  `;

  container.appendChild(div);
}

function updateRowIconPreview(rowId, val) {
  const row = document.getElementById(rowId);
  if (!row) return;

  const select = row.querySelector('.social-icon-select');
  const customInput = row.querySelector('.social-custom-icon-input');
  const previewEl = row.querySelector('.icon-preview-el');

  if (select.value === 'custom') {
    customInput.classList.remove('d-none');
    const customIcon = customInput.value.trim() || 'bi-globe';
    previewEl.className = `bi ${customIcon.startsWith('bi-') ? customIcon : 'bi-' + customIcon} fs-4 text-warning icon-preview-el`;
  } else {
    customInput.classList.add('d-none');
    previewEl.className = `bi ${select.value} fs-4 text-warning icon-preview-el`;
  }
}

function removeSocialRow(rowId) {
  const row = document.getElementById(rowId);
  if (row) {
    row.remove();
  }
}

function collectSocialProfiles() {
  const container = document.getElementById('adminSocialLinksList');
  if (!container) return { list: [], objectMap: {} };

  const rows = container.querySelectorAll('.social-profile-row');
  const list = [];
  const objectMap = {};

  rows.forEach((row, idx) => {
    const platform = row.querySelector('.social-platform-input')?.value.trim() || 'Social Link';
    const selectVal = row.querySelector('.social-icon-select')?.value;
    const customVal = row.querySelector('.social-custom-icon-input')?.value.trim();

    let icon = selectVal === 'custom' ? customVal : selectVal;
    if (!icon) icon = 'bi-globe';
    if (!icon.startsWith('bi-')) icon = 'bi-' + icon;

    const url = row.querySelector('.social-url-input')?.value.trim() || '#';

    list.push({
      id: `soc_${idx + 1}`,
      platform,
      icon,
      url,
    });

    const key = platform.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (key) {
      objectMap[key] = url;
    }
  });

  return { list, objectMap };
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function setupSettingsForms() {
  // Business Settings Form
  document.getElementById('businessSettingsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const { list, objectMap } = collectSocialProfiles();

    const payload = {
      businessName: document.getElementById('settingBusinessName').value.trim(),
      tagline: document.getElementById('settingTagline').value.trim(),
      email: document.getElementById('settingEmail').value.trim(),
      phone: document.getElementById('settingPhone').value.trim(),
      whatsapp: document.getElementById('settingWhatsapp').value.trim(),
      address: document.getElementById('settingAddress').value.trim(),
      businessHours: document.getElementById('settingBusinessHours').value.trim(),
      bookingNoticeDays: parseInt(document.getElementById('settingNoticeDays').value, 10) || 2,
      maxAdvanceBookingMonths: parseInt(document.getElementById('settingAdvanceMonths').value, 10) || 12,
      socialLinksList: list,
      socialLinks: objectMap,
    };

    const res = await API.patch('/api/admin/settings', payload);
    if (res.success) {
      showToast('Business & Social settings saved successfully!', 'success');
      loadSettings(); // Reload to refresh
    } else {
      showToast(res.message || 'Failed to save settings.', 'error');
    }
  });

  // Admin Profile & Password Form
  document.getElementById('adminPasswordForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('adminNameInput').value.trim();
    const currentPassword = document.getElementById('currentPasswordInput').value;
    const newPassword = document.getElementById('newPasswordInput').value;
    const confirmPassword = document.getElementById('confirmPasswordInput').value;

    if (newPassword && newPassword !== confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }

    const payload = {
      name: name || undefined,
      currentPassword: currentPassword || undefined,
      newPassword: newPassword || undefined,
    };

    const res = await API.patch('/api/admin/auth/profile', payload);
    if (res.success) {
      const updatedName = (res.data && res.data.name) || name;
      if (updatedName) {
        if (window.updateAdminProfileHeader) {
          window.updateAdminProfileHeader(updatedName);
        } else {
          const adminNameEl = document.getElementById('adminProfileName');
          const adminAvatarEl = document.getElementById('adminAvatarCircle');
          if (adminNameEl) adminNameEl.textContent = updatedName;
          if (adminAvatarEl) adminAvatarEl.textContent = updatedName.charAt(0).toUpperCase();
        }
        const adminNameInput = document.getElementById('adminNameInput');
        if (adminNameInput) adminNameInput.value = updatedName;
      }
      showToast('Admin profile name & security settings updated successfully!', 'success');
      document.getElementById('currentPasswordInput').value = '';
      document.getElementById('newPasswordInput').value = '';
      document.getElementById('confirmPasswordInput').value = '';
    } else {
      showToast(res.message || 'Failed to update admin profile.', 'error');
    }
  });
}

window.addSocialProfileRow = addSocialProfileRow;
window.updateRowIconPreview = updateRowIconPreview;
window.removeSocialRow = removeSocialRow;

window.testEmailSystem = async function(e) {
  if (e) e.preventDefault();
  const btn = document.getElementById('testEmailBtn');
  const resultDiv = document.getElementById('testEmailResult');
  if (!btn || !resultDiv) return;

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Testing Connection...';
  resultDiv.style.display = 'block';
  resultDiv.className = 'alert alert-info p-3 small mb-0';
  resultDiv.innerHTML = '<i class="bi bi-hourglass-split me-2"></i>Verifying Gmail SMTP connection...';

  try {
    const res = await API.post('/api/admin/test-email', {});
    if (res && res.success) {
      resultDiv.className = 'alert alert-success p-3 small mb-0 fw-semibold';
      resultDiv.innerHTML = `<i class="bi bi-check-circle-fill me-2"></i> ${res.message}`;
    } else {
      resultDiv.className = 'alert alert-danger p-3 small mb-0';
      resultDiv.innerHTML = `
        <div class="fw-bold mb-1"><i class="bi bi-exclamation-triangle-fill me-2"></i> SMTP Test Failed:</div>
        <div>${res.message || 'Connection failed'}</div>
        ${res.details ? `<div class="mt-2 font-monospace text-break bg-black p-2 rounded" style="font-size: 11px;">${res.details}</div>` : ''}
      `;
    }
  } catch (err) {
    resultDiv.className = 'alert alert-danger p-3 small mb-0';
    resultDiv.innerHTML = `<i class="bi bi-x-circle-fill me-2"></i> Error: ${err.message || 'Server request failed'}`;
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-send-check me-2"></i> Test Gmail SMTP Connection & Send Email';
  }
};
