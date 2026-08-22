/**
 * SNAPCENTRAL — Contact Messages Inbox Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  await checkAdminAuth();
  loadMessages();
});

async function loadMessages() {
  const tbody = document.getElementById('messagesTableBody');
  if (!tbody) return;

  const res = await API.get('/api/admin/messages');
  if (!res.success || !res.data) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">Failed to load inquiries.</td></tr>`;
    return;
  }

  if (res.data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-5"><i class="bi bi-inbox fs-2 d-block mb-2 text-secondary"></i>No contact inquiries received.</td></tr>`;
    return;
  }

  tbody.innerHTML = res.data
    .map(
      (m) => `
    <tr class="${m.status === 'New' ? 'fw-bold' : ''}">
      <td>
        <div class="text-white">${m.name}</div>
        <div class="text-muted small">${m.email} ${m.phone ? `• ${m.phone}` : ''}</div>
      </td>
      <td>
        <div class="text-white">${m.subject}</div>
        <div class="text-muted small text-truncate" style="max-width: 300px;">${m.message}</div>
      </td>
      <td>
        <span class="badge ${
          m.status === 'New'
            ? 'bg-warning text-dark'
            : m.status === 'Read'
            ? 'bg-info bg-opacity-25 text-info'
            : 'bg-success bg-opacity-25 text-success'
        }">
          ${m.status}
        </span>
      </td>
      <td>
        <div class="text-muted small">${new Date(m.createdAt).toLocaleDateString()}</div>
      </td>
      <td class="text-end">
        <div class="btn-group btn-group-sm">
          <button class="btn btn-outline-light" onclick="viewMessageModal('${encodeURIComponent(JSON.stringify(m))}')" title="View Message">
            <i class="bi bi-eye"></i>
          </button>
          ${
            m.status !== 'Resolved'
              ? `
            <button class="btn btn-outline-success" onclick="markMessageStatus('${m.id || m._id}', 'Resolved')" title="Mark Resolved">
              <i class="bi bi-check2"></i>
            </button>
          `
              : ''
          }
          <button class="btn btn-outline-danger" onclick="deleteMessage('${m.id || m._id}')" title="Delete">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');
}

function viewMessageModal(encodedMsg) {
  const m = JSON.parse(decodeURIComponent(encodedMsg));
  document.getElementById('msgModalName').textContent = m.name;
  document.getElementById('msgModalEmail').textContent = m.email;
  document.getElementById('msgModalEmail').href = `mailto:${m.email}`;
  document.getElementById('msgModalPhone').textContent = m.phone || 'N/A';
  document.getElementById('msgModalSubject').textContent = m.subject;
  document.getElementById('msgModalBody').textContent = m.message;
  document.getElementById('msgModalDate').textContent = new Date(m.createdAt).toLocaleString();

  // If status is New, mark it as Read automatically
  if (m.status === 'New') {
    API.patch(`/api/admin/messages/${m.id || m._id}`, { status: 'Read' });
  }

  const modal = new bootstrap.Modal(document.getElementById('messageViewModal'));
  modal.show();
}

async function markMessageStatus(id, status) {
  const res = await API.patch(`/api/admin/messages/${id}`, { status });
  if (res.success) {
    showToast(`Message marked as ${status}.`, 'info');
    loadMessages();
  }
}

async function deleteMessage(id) {
  if (confirm('Delete this contact message?')) {
    const res = await API.delete(`/api/admin/messages/${id}`);
    if (res.success) {
      showToast('Message deleted.', 'info');
      loadMessages();
    }
  }
}

window.viewMessageModal = viewMessageModal;
window.markMessageStatus = markMessageStatus;
window.deleteMessage = deleteMessage;
