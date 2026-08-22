/**
 * SNAPCENTRAL — Real-Time Admin Header Notifications & Dynamic Alignment
 */

(function () {
  let pollingInterval = null;

  function formatTimeAgo(isoString) {
    if (!isoString) return 'Just now';
    const date = new Date(isoString);
    const now = new Date();
    const diffSecs = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffSecs < 60) return 'Just now';
    if (diffSecs < 3600) return `${Math.floor(diffSecs / 60)}m ago`;
    if (diffSecs < 86400) return `${Math.floor(diffSecs / 3600)}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function getNotificationIconClass(type) {
    switch (type) {
      case 'booking':
        return { icon: 'bi-calendar-event', colorClass: 'booking' };
      case 'message':
        return { icon: 'bi-envelope-paper', colorClass: 'message' };
      case 'testimonial':
        return { icon: 'bi-star-fill', colorClass: 'testimonial' };
      default:
        return { icon: 'bi-bell', colorClass: 'system' };
    }
  }

  function renderAdminHeaderComponent() {
    const topbar = document.querySelector('.admin-topbar');
    if (!topbar) return;

    let actions = topbar.querySelector('.admin-topbar-actions');
    if (!actions) {
      actions = document.createElement('div');
      actions.className = 'admin-topbar-actions';
      topbar.appendChild(actions);
    }

    // 1. Inject Notification Bell & Dropdown if not present
    if (!document.getElementById('adminNotificationWrap')) {
      const notifWrap = document.createElement('div');
      notifWrap.className = 'admin-notification-wrap dropdown';
      notifWrap.id = 'adminNotificationWrap';
      notifWrap.innerHTML = `
        <button type="button" class="admin-nav-icon-btn position-relative" id="notificationDropdownBtn" data-bs-toggle="dropdown" aria-expanded="false" title="Notifications">
          <i class="bi bi-bell fs-5 text-warning"></i>
          <span class="notification-badge" id="notificationBadge" style="display: none;">0</span>
        </button>

        <div class="dropdown-menu dropdown-menu-end admin-notification-dropdown shadow-lg p-0" aria-labelledby="notificationDropdownBtn">
          <div class="notif-header d-flex align-items-center justify-content-between">
            <div class="d-flex align-items-center gap-2">
              <i class="bi bi-bell-fill text-warning"></i>
              <span class="fw-bold text-white fs-6">Notifications</span>
              <span class="badge bg-warning text-dark rounded-pill px-2 py-1" id="notificationCountBadge">0</span>
            </div>
            <button type="button" class="notif-mark-all-btn" id="markAllReadBtn" onclick="window.markAllNotificationsRead(event)">
              <i class="bi bi-check2-all me-1"></i>Mark all read
            </button>
          </div>

          <div class="notif-body" id="notificationList">
            <div class="text-center text-muted p-4 small" id="notifEmptyState">
              <i class="bi bi-bell-slash fs-3 d-block mb-2 text-secondary opacity-50"></i>
              No new notifications
            </div>
          </div>

          <div class="notif-footer text-center">
            <a href="/admin/bookings" class="notif-footer-link">
              View All Bookings & Inquiries <i class="bi bi-arrow-right ms-1"></i>
            </a>
          </div>
        </div>
      `;

      // Insert before profile pill if profile pill exists, else append
      const existingProfilePill = actions.querySelector('.admin-profile-pill') || actions.querySelector('.d-flex.align-items-center.gap-2');
      if (existingProfilePill) {
        actions.insertBefore(notifWrap, existingProfilePill);
      } else {
        actions.appendChild(notifWrap);
      }
    }

    // 2. Render or normalize Profile Pill right after Notification Bell
    let profilePill = actions.querySelector('.admin-profile-pill');
    if (!profilePill) {
      const oldProfileDiv = actions.querySelector('.d-flex.align-items-center.gap-2');
      if (oldProfileDiv) {
        oldProfileDiv.className = 'admin-profile-pill';
        oldProfileDiv.id = 'adminProfilePill';
        profilePill = oldProfileDiv;
      } else {
        profilePill = document.createElement('div');
        profilePill.className = 'admin-profile-pill';
        profilePill.id = 'adminProfilePill';
        actions.appendChild(profilePill);
      }
      const btn = document.getElementById('notificationDropdownBtn');
      if (btn) {
        btn.addEventListener('click', () => fetchNotifications());
      }
    }

    const currentName = window.currentAdminName || '';
    const initial = currentName ? currentName.charAt(0).toUpperCase() : '';

    profilePill.innerHTML = `
      <div class="admin-avatar-circle" id="adminAvatarCircle">${initial}</div>
      <span class="admin-profile-name d-none d-sm-inline" id="adminProfileName">${escapeHtml(currentName)}</span>
    `;

    if (window.updateAdminProfileHeader && window.currentAdminName) {
      window.updateAdminProfileHeader(window.currentAdminName);
    }
  }

  async function fetchNotifications() {
    if (typeof API === 'undefined' || !API.get) return;

    try {
      const res = await API.get('/api/admin/notifications');
      if (res && res.success && res.data) {
        const { notifications, unreadCount } = res.data;

        // Update Badge Counters
        const notifBadge = document.getElementById('notificationBadge');
        const notifCountBadge = document.getElementById('notificationCountBadge');

        if (notifBadge) {
          if (unreadCount > 0) {
            notifBadge.textContent = unreadCount > 99 ? '99+' : unreadCount;
            notifBadge.style.display = 'flex';
          } else {
            notifBadge.style.display = 'none';
          }
        }

        if (notifCountBadge) {
          notifCountBadge.textContent = unreadCount;
        }

        // Render List Items
        const listEl = document.getElementById('notificationList');
        if (listEl) {
          if (!notifications || notifications.length === 0) {
            listEl.innerHTML = `
              <div class="text-center text-muted p-4 small">
                <i class="bi bi-bell-slash fs-3 d-block mb-2 text-secondary opacity-50"></i>
                No notifications found
              </div>
            `;
          } else {
            listEl.innerHTML = notifications.map((n) => {
              const iconMeta = getNotificationIconClass(n.type);
              const unreadClass = n.isRead ? '' : 'unread';
              const timeFormatted = formatTimeAgo(n.createdAt);

              return `
                <div class="notif-item ${unreadClass}" onclick="window.handleNotificationClick('${n.id}', '${n.link || '/admin/dashboard'}')">
                  <div class="notif-icon ${iconMeta.colorClass}">
                    <i class="bi ${iconMeta.icon}"></i>
                  </div>
                  <div class="notif-content">
                    <div class="notif-title">${escapeHtml(n.title)}</div>
                    <div class="notif-desc">${escapeHtml(n.message)}</div>
                    <div class="notif-time"><i class="bi bi-clock me-1"></i>${timeFormatted}</div>
                  </div>
                </div>
              `;
            }).join('');
          }
        }
      }
    } catch (err) {
      console.warn('Unable to sync notifications:', err);
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  window.handleNotificationClick = async function (id, link) {
    if (typeof API !== 'undefined' && API.patch) {
      await API.patch(`/api/admin/notifications/${id}/read`, {});
    }
    fetchNotifications();
    if (link) {
      window.location.href = link;
    }
  };

  window.markAllNotificationsRead = async function (e) {
    if (e) e.preventDefault();
    if (typeof API !== 'undefined' && API.patch) {
      await API.patch('/api/admin/notifications/mark-all-read', {});
    }
    fetchNotifications();
  };

  document.addEventListener('DOMContentLoaded', () => {
    renderAdminHeaderComponent();
    fetchNotifications();

    // Poll every 4 seconds for instant real-time accurate notification sync
    if (!pollingInterval) {
      pollingInterval = setInterval(fetchNotifications, 4000);
    }
  });

  // Export functions globally
  window.renderAdminHeaderComponent = renderAdminHeaderComponent;
  window.fetchNotifications = fetchNotifications;
})();
