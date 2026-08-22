/**
 * SNAPCENTRAL — Testimonials CMS Script
 */

let editingTestimonialId = null;

document.addEventListener('DOMContentLoaded', async () => {
  await checkAdminAuth();
  loadTestimonials();
  setupTestimonialForm();
});

async function loadTestimonials() {
  const tbody = document.getElementById('testimonialsTableBody');
  if (!tbody) return;

  const res = await API.get('/api/admin/testimonials');
  if (!res.success || !res.data) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">Failed to load testimonials.</td></tr>`;
    return;
  }

  if (res.data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No client reviews added yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = res.data
    .map(
      (t) => `
    <tr>
      <td>
        ${
          t.photo
            ? `<img src="${t.photo}" alt="${t.name}" class="rounded-circle" style="width: 40px; height: 40px; object-fit: cover;">`
            : `<div class="rounded-circle bg-secondary d-flex align-items-center justify-content-center text-white" style="width: 40px; height: 40px;">${t.name[0]}</div>`
        }
      </td>
      <td>
        <div class="fw-bold text-white">${t.name}</div>
        <div class="text-muted small">${t.designation || 'Client'} ${t.company ? `• ${t.company}` : ''}</div>
      </td>
      <td>
        <div class="text-muted small text-truncate" style="max-width: 300px;">"${t.testimonial}"</div>
      </td>
      <td>
        <span class="text-warning">${'★'.repeat(t.rating || 5)}</span>
      </td>
      <td>
        <span class="badge ${t.isVisible ? 'bg-success bg-opacity-25 text-success' : 'bg-secondary text-muted'}">
          ${t.isVisible ? 'Visible' : 'Hidden'}
        </span>
      </td>
      <td class="text-end">
        <div class="btn-group btn-group-sm">
          <button class="btn btn-outline-warning" onclick="editTestimonial('${t.id || t._id}')" title="Edit">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-outline-danger" onclick="deleteTestimonial('${t.id || t._id}')" title="Delete">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');
}

function openCreateTestimonialModal() {
  editingTestimonialId = null;
  document.getElementById('testimonialModalTitle').textContent = 'Add Client Review';
  document.getElementById('testimonialForm').reset();
  document.getElementById('testimonialIsVisible').checked = true;
  const modal = new bootstrap.Modal(document.getElementById('testimonialModal'));
  modal.show();
}

async function editTestimonial(id) {
  const res = await API.get('/api/admin/testimonials');
  if (!res.success || !res.data) return;

  const t = res.data.find((item) => (item.id || item._id) === id);
  if (!t) return;

  editingTestimonialId = id;
  document.getElementById('testimonialModalTitle').textContent = 'Edit Client Review';
  document.getElementById('testimonialName').value = t.name;
  document.getElementById('testimonialDesignation').value = t.designation || '';
  document.getElementById('testimonialCompany').value = t.company || '';
  document.getElementById('testimonialService').value = t.service || '';
  document.getElementById('testimonialQuote').value = t.testimonial;
  document.getElementById('testimonialRating').value = t.rating || 5;
  document.getElementById('testimonialPhotoUrl').value = t.photo || '';
  document.getElementById('testimonialSortOrder').value = t.sortOrder || 0;
  document.getElementById('testimonialIsVisible').checked = t.isVisible !== false;

  const modal = new bootstrap.Modal(document.getElementById('testimonialModal'));
  modal.show();
}

function setupTestimonialForm() {
  const form = document.getElementById('testimonialForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('testimonialName').value.trim();
    const designation = document.getElementById('testimonialDesignation').value.trim();
    const company = document.getElementById('testimonialCompany').value.trim();
    const service = document.getElementById('testimonialService').value.trim();
    const testimonial = document.getElementById('testimonialQuote').value.trim();
    const rating = parseInt(document.getElementById('testimonialRating').value, 10) || 5;
    const photo = document.getElementById('testimonialPhotoUrl').value.trim();
    const sortOrder = parseInt(document.getElementById('testimonialSortOrder').value, 10) || 0;
    const isVisible = document.getElementById('testimonialIsVisible').checked;

    if (!name || !testimonial) {
      showToast('Client name and review quote are required.', 'error');
      return;
    }

    const payload = {
      name,
      designation,
      company,
      service,
      testimonial,
      rating,
      photo,
      sortOrder,
      isVisible,
    };

    let res;
    if (editingTestimonialId) {
      res = await API.patch(`/api/admin/testimonials/${editingTestimonialId}`, payload);
    } else {
      res = await API.post('/api/admin/testimonials', payload);
    }

    if (res.success) {
      showToast(res.message || 'Testimonial saved!', 'success');
      bootstrap.Modal.getInstance(document.getElementById('testimonialModal'))?.hide();
      loadTestimonials();
    } else {
      showToast(res.message || 'Failed to save review.', 'error');
    }
  });
}

async function deleteTestimonial(id) {
  if (confirm('Delete this client review?')) {
    const res = await API.delete(`/api/admin/testimonials/${id}`);
    if (res.success) {
      showToast('Review removed.', 'info');
      loadTestimonials();
    } else {
      showToast(res.message || 'Failed to delete review.', 'error');
    }
  }
}

window.openCreateTestimonialModal = openCreateTestimonialModal;
window.editTestimonial = editTestimonial;
window.deleteTestimonial = deleteTestimonial;
