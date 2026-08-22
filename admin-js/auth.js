/**
 * SNAPCENTRAL — Admin Authentication & Session Management
 */

window.currentAdminName = '';

function updateAdminProfileHeader(name) {
  if (!name) return;
  window.currentAdminName = name;
  const adminNameEl = document.getElementById('adminProfileName');
  const adminAvatarEl = document.getElementById('adminAvatarCircle');
  if (adminNameEl) {
    adminNameEl.textContent = name;
  }
  if (adminAvatarEl) {
    adminAvatarEl.textContent = name.charAt(0).toUpperCase();
  }
}
window.updateAdminProfileHeader = updateAdminProfileHeader;

async function checkAdminAuth() {
  const isLoginPage = window.location.pathname.includes('/admin/login');
  const res = await API.get('/api/admin/auth/me');

  if (!res.success) {
    if (!isLoginPage) {
      window.location.href = '/admin/login';
    }
  } else {
    if (isLoginPage) {
      window.location.href = '/admin/dashboard';
    } else {
      if (res.data && res.data.name) {
        updateAdminProfileHeader(res.data.name);
      }
    }
  }
}

async function handleAdminLogin(e) {
  e.preventDefault();
  const emailInput = document.getElementById('adminEmail');
  const passwordInput = document.getElementById('adminPassword');
  const submitBtn = document.getElementById('adminLoginBtn');
  const errorAlert = document.getElementById('loginErrorAlert');

  if (!emailInput.value || !passwordInput.value) {
    if (errorAlert) {
      errorAlert.textContent = 'Please enter both email and password.';
      errorAlert.style.display = 'block';
    }
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Authenticating...`;
  if (errorAlert) errorAlert.style.display = 'none';

  const res = await API.post('/api/admin/auth/login', {
    email: emailInput.value.trim(),
    password: passwordInput.value,
  });

  submitBtn.disabled = false;
  submitBtn.innerHTML = `Sign In To Dashboard <i class="bi bi-arrow-right ms-1"></i>`;

  if (res.success) {
    window.location.href = '/admin/dashboard';
  } else {
    if (errorAlert) {
      errorAlert.textContent = res.message || 'Invalid credentials. Please try again.';
      errorAlert.style.display = 'block';
    }
  }
}

async function handleAdminLogout() {
  if (confirm('Are you sure you want to log out from the Photographer CRM?')) {
    const res = await API.post('/api/admin/auth/logout', {});
    if (res.success) {
      window.location.href = '/admin/login';
    }
  }
}

function togglePasswordVisibility(inputId, iconId) {
  const input = document.getElementById(inputId);
  const icon = document.getElementById(iconId);
  if (input.type === 'password') {
    input.type = 'text';
    icon.classList.remove('bi-eye');
    icon.classList.add('bi-eye-slash');
  } else {
    input.type = 'password';
    icon.classList.remove('bi-eye-slash');
    icon.classList.add('bi-eye');
  }
}

window.checkAdminAuth = checkAdminAuth;
window.handleAdminLogin = handleAdminLogin;
window.handleAdminLogout = handleAdminLogout;
window.togglePasswordVisibility = togglePasswordVisibility;
