/**
 * SNAPCENTRAL — Offers & Campaigns CMS Script
 */

let editingOfferId = null;

document.addEventListener('DOMContentLoaded', async () => {
  await checkAdminAuth();
  loadOffers();
  setupOfferForm();
});

async function loadOffers() {
  const tbody = document.getElementById('offersTableBody');
  if (!tbody) return;

  const res = await API.get('/api/admin/offers');
  if (!res.success || !res.data) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">Failed to load offers.</td></tr>`;
    return;
  }

  if (res.data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">No promotional campaigns created yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = res.data
    .map(
      (o) => `
    <tr>
      <td>
        <div class="fw-bold text-white">${o.title}</div>
        <span class="badge bg-warning text-dark small">${o.badge || 'Offer'}</span>
      </td>
      <td>
        <div class="text-muted small text-truncate" style="max-width: 250px;">${o.description}</div>
      </td>
      <td>
        <div class="small text-white">${o.startDate} to ${o.endDate}</div>
      </td>
      <td>
        <span class="badge ${o.popupEnabled ? 'bg-primary' : 'bg-dark text-muted'}">
          ${o.popupEnabled ? 'Enabled' : 'Disabled'}
        </span>
      </td>
      <td>
        <span class="badge ${o.isActive ? 'bg-success bg-opacity-25 text-success' : 'bg-secondary bg-opacity-25 text-muted'}">
          ${o.isActive ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td>${o.priority || 1}</td>
      <td class="text-end">
        <div class="btn-group btn-group-sm">
          <button class="btn btn-outline-warning" onclick="editOffer('${o.id || o._id}')" title="Edit Offer">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-outline-danger" onclick="deleteOffer('${o.id || o._id}')" title="Delete Offer">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');
}

function openCreateOfferModal() {
  editingOfferId = null;
  document.getElementById('offerModalTitle').textContent = 'Create Special Offer / Campaign';
  document.getElementById('offerForm').reset();
  document.getElementById('offerIsActive').checked = true;
  const modal = new bootstrap.Modal(document.getElementById('offerModal'));
  modal.show();
}

async function editOffer(id) {
  const res = await API.get('/api/admin/offers');
  if (!res.success || !res.data) return;

  const o = res.data.find((item) => (item.id || item._id) === id);
  if (!o) return;

  editingOfferId = id;
  document.getElementById('offerModalTitle').textContent = 'Edit Special Offer / Campaign';
  document.getElementById('offerTitle').value = o.title;
  document.getElementById('offerBadge').value = o.badge || '';
  document.getElementById('offerDescription').value = o.description;
  document.getElementById('offerImageUrl').value = o.image || '';
  document.getElementById('offerCtaText').value = o.ctaText || 'Inquire Now';
  document.getElementById('offerCtaUrl').value = o.ctaUrl || '/booking';
  document.getElementById('offerStartDate').value = o.startDate;
  document.getElementById('offerEndDate').value = o.endDate;
  document.getElementById('offerPriority').value = o.priority || 1;
  document.getElementById('offerPopupEnabled').checked = Boolean(o.popupEnabled);
  document.getElementById('offerIsActive').checked = o.isActive !== false;

  const modal = new bootstrap.Modal(document.getElementById('offerModal'));
  modal.show();
}

function setupOfferForm() {
  const form = document.getElementById('offerForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('offerTitle').value.trim();
    const badge = document.getElementById('offerBadge').value.trim();
    const description = document.getElementById('offerDescription').value.trim();
    const image = document.getElementById('offerImageUrl').value.trim();
    const ctaText = document.getElementById('offerCtaText').value.trim();
    const ctaUrl = document.getElementById('offerCtaUrl').value.trim();
    const startDate = document.getElementById('offerStartDate').value;
    const endDate = document.getElementById('offerEndDate').value;
    const priority = parseInt(document.getElementById('offerPriority').value, 10) || 1;
    const popupEnabled = document.getElementById('offerPopupEnabled').checked;
    const isActive = document.getElementById('offerIsActive').checked;

    if (!title || !description || !startDate || !endDate) {
      showToast('Title, description, and campaign dates are required.', 'error');
      return;
    }

    const payload = {
      title,
      badge,
      description,
      image,
      ctaText,
      ctaUrl,
      startDate,
      endDate,
      priority,
      popupEnabled,
      isActive,
    };

    let res;
    if (editingOfferId) {
      res = await API.patch(`/api/admin/offers/${editingOfferId}`, payload);
    } else {
      res = await API.post('/api/admin/offers', payload);
    }

    if (res.success) {
      showToast(res.message || 'Offer saved successfully!', 'success');
      bootstrap.Modal.getInstance(document.getElementById('offerModal'))?.hide();
      loadOffers();
    } else {
      showToast(res.message || 'Failed to save offer.', 'error');
    }
  });
}

async function deleteOffer(id) {
  if (confirm('Delete this offer?')) {
    const res = await API.delete(`/api/admin/offers/${id}`);
    if (res.success) {
      showToast('Offer deleted.', 'info');
      loadOffers();
    } else {
      showToast(res.message || 'Failed to delete offer.', 'error');
    }
  }
}

window.openCreateOfferModal = openCreateOfferModal;
window.editOffer = editOffer;
window.deleteOffer = deleteOffer;
