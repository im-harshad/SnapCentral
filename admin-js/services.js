/**
 * SNAPCENTRAL — Services CMS Management Script (NO PRICING)
 */

let editingServiceId = null;

document.addEventListener('DOMContentLoaded', async () => {
  await checkAdminAuth();
  loadServices();
  setupServiceForm();
});

async function loadServices() {
  const tbody = document.getElementById('servicesTableBody');
  if (!tbody) return;

  const res = await API.get('/api/admin/services');
  if (!res.success || !res.data) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">Failed to load services.</td></tr>`;
    return;
  }

  if (res.data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No services created yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = res.data
    .map(
      (s) => `
    <tr>
      <td>
        <img src="${s.image}" alt="${s.title}" class="rounded" style="width: 48px; height: 36px; object-fit: cover;">
      </td>
      <td>
        <div class="fw-bold text-white">${s.title}</div>
        <div class="text-muted small">${s.category || 'General'}</div>
      </td>
      <td>
        <div class="text-muted small text-truncate" style="max-width: 250px;">${s.description}</div>
      </td>
      <td>
        <span class="badge ${s.isActive ? 'bg-success bg-opacity-25 text-success' : 'bg-secondary bg-opacity-25 text-muted'}">
          ${s.isActive ? 'Active' : 'Hidden'}
        </span>
      </td>
      <td>${s.sortOrder || 0}</td>
      <td class="text-end">
        <div class="btn-group btn-group-sm">
          <button class="btn btn-outline-warning" onclick="editService('${s.id || s._id}')" title="Edit Service">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-outline-danger" onclick="deleteService('${s.id || s._id}')" title="Delete Service">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');
}

function openCreateServiceModal() {
  editingServiceId = null;
  document.getElementById('serviceModalTitle').textContent = 'Add Photography Service';
  document.getElementById('serviceForm').reset();
  document.getElementById('serviceIsActive').checked = true;
  const modal = new bootstrap.Modal(document.getElementById('serviceModal'));
  modal.show();
}

async function editService(id) {
  const res = await API.get('/api/admin/services');
  if (!res.success || !res.data) return;

  const s = res.data.find((item) => (item.id || item._id) === id);
  if (!s) return;

  editingServiceId = id;
  document.getElementById('serviceModalTitle').textContent = 'Edit Photography Service';
  document.getElementById('serviceTitle').value = s.title;
  document.getElementById('serviceCategory').value = s.category || 'General';
  document.getElementById('serviceShortDesc').value = s.shortDescription || '';
  document.getElementById('serviceDescription').value = s.description || '';
  document.getElementById('serviceImageUrl').value = s.image || '';
  document.getElementById('serviceIcon').value = s.icon || 'bi-camera';
  document.getElementById('serviceFeatures').value = (s.features || []).join('\n');
  document.getElementById('serviceSortOrder').value = s.sortOrder || 0;
  document.getElementById('serviceIsActive').checked = s.isActive !== false;

  const modal = new bootstrap.Modal(document.getElementById('serviceModal'));
  modal.show();
}

function setupServiceForm() {
  const form = document.getElementById('serviceForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('serviceTitle').value.trim();
    const category = document.getElementById('serviceCategory').value.trim();
    const shortDescription = document.getElementById('serviceShortDesc').value.trim();
    const description = document.getElementById('serviceDescription').value.trim();
    const image = document.getElementById('serviceImageUrl').value.trim();
    const icon = document.getElementById('serviceIcon').value.trim();
    const features = document
      .getElementById('serviceFeatures')
      .value.split('\n')
      .map((f) => f.trim())
      .filter(Boolean);
    const sortOrder = parseInt(document.getElementById('serviceSortOrder').value, 10) || 0;
    const isActive = document.getElementById('serviceIsActive').checked;

    if (!title || !description || !image) {
      showToast('Title, description, and cover image are required.', 'error');
      return;
    }

    const payload = {
      title,
      category,
      shortDescription,
      description,
      image,
      icon,
      features,
      sortOrder,
      isActive,
    };

    let res;
    if (editingServiceId) {
      res = await API.patch(`/api/admin/services/${editingServiceId}`, payload);
    } else {
      res = await API.post('/api/admin/services', payload);
    }

    if (res.success) {
      showToast(res.message || 'Service saved successfully!', 'success');
      bootstrap.Modal.getInstance(document.getElementById('serviceModal'))?.hide();
      loadServices();
    } else {
      showToast(res.message || 'Failed to save service.', 'error');
    }
  });

  // Handle service image upload
  const fileInput = document.getElementById('serviceImageFile');
  if (fileInput) {
    fileInput.addEventListener('change', async () => {
      if (!fileInput.files || fileInput.files.length === 0) return;
      const formData = new FormData();
      formData.append('media', fileInput.files[0]);

      showToast('Uploading image...', 'info', 2000);
      const res = await API.uploadFile('/api/admin/upload', formData);
      if (res.success && res.data) {
        document.getElementById('serviceImageUrl').value = res.data.url;
        showToast('Image uploaded!', 'success');
      } else {
        showToast(res.message || 'Upload failed.', 'error');
      }
    });
  }
}

async function deleteService(id) {
  if (confirm('Are you sure you want to delete this service?')) {
    const res = await API.delete(`/api/admin/services/${id}`);
    if (res.success) {
      showToast('Service deleted.', 'info');
      loadServices();
    } else {
      showToast(res.message || 'Failed to delete service.', 'error');
    }
  }
}

window.openCreateServiceModal = openCreateServiceModal;
window.editService = editService;
window.deleteService = deleteService;
