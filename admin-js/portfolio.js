/**
 * SNAPCENTRAL — Portfolio & Media Library CMS Script
 */

let editingPortfolioId = null;

document.addEventListener('DOMContentLoaded', async () => {
  await checkAdminAuth();
  loadPortfolio();
  setupPortfolioForm();
  setupCategoryForm();
});

async function loadPortfolio() {
  const tbody = document.getElementById('portfolioTableBody');
  const catSelect = document.getElementById('portfolioCategorySelect');
  if (!tbody) return;

  const res = await API.get('/api/admin/portfolio');
  if (!res.success || !res.data) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">Failed to load portfolio items.</td></tr>`;
    return;
  }

  const { items, categories } = res.data;

  // Populate category options
  if (catSelect && categories) {
    catSelect.innerHTML = categories
      .map((c) => `<option value="${c.slug}">${c.name}</option>`)
      .join('');
  }

  if (items.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">No portfolio items found. Add your first photo or video!</td></tr>`;
    return;
  }

  tbody.innerHTML = items
    .map(
      (item) => `
    <tr>
      <td>
        ${
          item.mediaType === 'video'
            ? `<div class="bg-dark rounded d-flex align-items-center justify-content-center" style="width: 50px; height: 38px;"><i class="bi bi-play-circle text-warning fs-5"></i></div>`
            : `<img src="${item.thumbnailUrl || item.mediaUrl}" alt="${item.title}" class="rounded" style="width: 50px; height: 38px; object-fit: cover;">`
        }
      </td>
      <td>
        <div class="fw-bold text-white">${item.title}</div>
        <div class="text-muted small">${item.location || 'Studio'} • ${item.client || 'Editorial'}</div>
      </td>
      <td>
        <span class="badge bg-dark border border-secondary text-warning">${item.category}</span>
      </td>
      <td>
        <span class="badge ${item.isFeatured ? 'bg-warning text-dark fw-bold' : 'bg-dark text-muted'}">
          ${item.isFeatured ? 'Featured' : 'Standard'}
        </span>
      </td>
      <td>
        <span class="badge ${item.isVisible ? 'bg-success bg-opacity-25 text-success' : 'bg-secondary bg-opacity-25 text-muted'}">
          ${item.isVisible ? 'Visible' : 'Hidden'}
        </span>
      </td>
      <td>${item.sortOrder || 0}</td>
      <td class="text-end">
        <div class="btn-group btn-group-sm">
          <button class="btn btn-outline-warning" onclick="editPortfolioItem('${item.id || item._id}')" title="Edit Item">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-outline-danger" onclick="deletePortfolioItem('${item.id || item._id}')" title="Delete Item">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');
}

function openCreatePortfolioModal() {
  editingPortfolioId = null;
  document.getElementById('portfolioModalTitle').textContent = 'Add Portfolio Work';
  document.getElementById('portfolioForm').reset();
  document.getElementById('portfolioIsVisible').checked = true;
  const modal = new bootstrap.Modal(document.getElementById('portfolioModal'));
  modal.show();
}

async function editPortfolioItem(id) {
  const res = await API.get('/api/admin/portfolio');
  if (!res.success || !res.data) return;

  const item = res.data.items.find((i) => (i.id || i._id) === id);
  if (!item) return;

  editingPortfolioId = id;
  document.getElementById('portfolioModalTitle').textContent = 'Edit Portfolio Work';
  document.getElementById('portfolioTitle').value = item.title;
  document.getElementById('portfolioCategorySelect').value = item.category;
  document.getElementById('portfolioMediaType').value = item.mediaType || 'image';
  document.getElementById('portfolioMediaUrl').value = item.mediaUrl;
  document.getElementById('portfolioThumbnailUrl').value = item.thumbnailUrl || '';
  document.getElementById('portfolioTags').value = (item.tags || []).join(', ');
  document.getElementById('portfolioClient').value = item.client || '';
  document.getElementById('portfolioLocation').value = item.location || '';
  document.getElementById('portfolioShootDate').value = item.shootDate || '';
  document.getElementById('portfolioSortOrder').value = item.sortOrder || 0;
  document.getElementById('portfolioIsFeatured').checked = Boolean(item.isFeatured);
  document.getElementById('portfolioIsVisible').checked = item.isVisible !== false;

  const modal = new bootstrap.Modal(document.getElementById('portfolioModal'));
  modal.show();
}

function setupPortfolioForm() {
  const form = document.getElementById('portfolioForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('portfolioTitle').value.trim();
    const category = document.getElementById('portfolioCategorySelect').value;
    const mediaType = document.getElementById('portfolioMediaType').value;
    const mediaUrl = document.getElementById('portfolioMediaUrl').value.trim();
    const thumbnailUrl = document.getElementById('portfolioThumbnailUrl').value.trim();
    const tags = document
      .getElementById('portfolioTags')
      .value.split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const client = document.getElementById('portfolioClient').value.trim();
    const location = document.getElementById('portfolioLocation').value.trim();
    const shootDate = document.getElementById('portfolioShootDate').value;
    const sortOrder = parseInt(document.getElementById('portfolioSortOrder').value, 10) || 0;
    const isFeatured = document.getElementById('portfolioIsFeatured').checked;
    const isVisible = document.getElementById('portfolioIsVisible').checked;

    if (!title || !mediaUrl || !category) {
      showToast('Title, media URL, and category are required.', 'error');
      return;
    }

    const payload = {
      title,
      category,
      mediaType,
      mediaUrl,
      thumbnailUrl: thumbnailUrl || mediaUrl,
      tags,
      client,
      location,
      shootDate,
      sortOrder,
      isFeatured,
      isVisible,
    };

    let res;
    if (editingPortfolioId) {
      res = await API.patch(`/api/admin/portfolio/${editingPortfolioId}`, payload);
    } else {
      res = await API.post('/api/admin/portfolio', payload);
    }

    if (res.success) {
      showToast(res.message || 'Portfolio updated!', 'success');
      bootstrap.Modal.getInstance(document.getElementById('portfolioModal'))?.hide();
      loadPortfolio();
    } else {
      showToast(res.message || 'Failed to save item.', 'error');
    }
  });

  // Handle Multer upload for media file
  const mediaFileInput = document.getElementById('portfolioMediaFile');
  if (mediaFileInput) {
    mediaFileInput.addEventListener('change', async () => {
      if (!mediaFileInput.files || mediaFileInput.files.length === 0) return;
      const formData = new FormData();
      formData.append('media', mediaFileInput.files[0]);

      showToast('Uploading media...', 'info', 2000);
      const res = await API.uploadFile('/api/admin/upload', formData);
      if (res.success && res.data) {
        document.getElementById('portfolioMediaUrl').value = res.data.url;
        showToast('Media uploaded successfully!', 'success');
      } else {
        showToast(res.message || 'Upload failed.', 'error');
      }
    });
  }
}

function setupCategoryForm() {
  const form = document.getElementById('categoryForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('newCategoryName').value.trim();
    if (!name) return;

    const res = await API.post('/api/admin/portfolio/categories', { name });
    if (res.success) {
      showToast('Category created.', 'success');
      form.reset();
      loadPortfolio();
    } else {
      showToast(res.message || 'Failed to add category.', 'error');
    }
  });
}

async function deletePortfolioItem(id) {
  if (confirm('Delete this portfolio item?')) {
    const res = await API.delete(`/api/admin/portfolio/${id}`);
    if (res.success) {
      showToast('Portfolio item removed.', 'info');
      loadPortfolio();
    } else {
      showToast(res.message || 'Failed to delete item.', 'error');
    }
  }
}

window.openCreatePortfolioModal = openCreatePortfolioModal;
window.editPortfolioItem = editPortfolioItem;
window.deletePortfolioItem = deletePortfolioItem;
