/**
 * Admin panel: Login (JWT), CRUD Project, CRUD Komentar
 */
const API_BASE = window.location.origin;
const TOKEN_KEY = 'portfolio_admin_token';

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function authHeaders() {
  const t = getToken();
  return t ? { Authorization: 'Bearer ' + t } : {};
}

function showToast(msg, type) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast ' + type + ' show';
  setTimeout(() => el.classList.remove('show'), 3000);
}

function checkAuth() {
  if (getToken()) {
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.remove('hidden');
    loadProjects();
    loadComments();
    return;
  }
  document.getElementById('login-section').classList.remove('hidden');
  document.getElementById('dashboard-section').classList.add('hidden');
}

// ----- Login -----
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const btn = e.target.querySelector('button[type="submit"]');
  btn.disabled = true;
  try {
    const res = await fetch(API_BASE + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const json = await res.json();
    if (json.success && json.token) {
      setToken(json.token);
      checkAuth();
      showToast('Login berhasil.', 'success');
    } else {
      showToast(json.message || 'Login gagal.', 'error');
    }
  } catch (err) {
    showToast('Tidak dapat terhubung ke server.', 'error');
  }
  btn.disabled = false;
});

document.getElementById('logout-btn').addEventListener('click', (e) => {
  e.preventDefault();
  clearToken();
  checkAuth();
  showToast('Anda telah logout.', 'success');
});

// ----- Tabs -----
document.querySelectorAll('[data-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-tab');
    document.querySelectorAll('.admin-section').forEach((s) => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  });
});

// ----- Projects -----
async function loadProjects() {
  const list = document.getElementById('project-list');
  list.innerHTML = '<p class="loading">Memuat...</p>';
  try {
    const res = await fetch(API_BASE + '/api/projects', { headers: authHeaders() });
    const json = await res.json();
    if (!json.success) {
      list.innerHTML = '<p>Gagal memuat project.</p>';
      return;
    }
    const projects = json.data || [];
    if (projects.length === 0) {
      list.innerHTML = '<p>Belum ada project.</p>';
      return;
    }
    list.innerHTML = projects
      .map(
        (p) => `
      <div class="card" data-id="${p.id}">
        <img class="thumb" src="${p.media_type === 'image' && p.media_path ? API_BASE + p.media_path : ''}" alt="" onerror="this.style.display='none'">
        <div class="info">
          <strong>${escapeHtml(p.title)}</strong>
          <p style="font-size:0.85rem; color:var(--text-muted); margin-top:0.25rem;">${escapeHtml((p.description || '').slice(0, 80))}${(p.description || '').length > 80 ? '...' : ''}</p>
        </div>
        <div class="actions">
          <button type="button" class="btn btn-secondary btn-edit-project" data-id="${p.id}">Edit</button>
          <button type="button" class="btn btn-danger btn-delete-project" data-id="${p.id}">Hapus</button>
        </div>
      </div>
    `
      )
      .join('');

    list.querySelectorAll('.btn-edit-project').forEach((b) => {
      b.addEventListener('click', () => openProjectModal(b.getAttribute('data-id')));
    });
    list.querySelectorAll('.btn-delete-project').forEach((b) => {
      b.addEventListener('click', () => deleteProject(b.getAttribute('data-id')));
    });
  } catch (err) {
    list.innerHTML = '<p>Tidak dapat terhubung ke server.</p>';
  }
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

const projectModal = document.getElementById('project-modal');
const projectForm = document.getElementById('project-form');
const projectModalTitle = document.getElementById('project-modal-title');
const mediaHint = document.getElementById('media-hint');

document.getElementById('btn-add-project').addEventListener('click', () => openProjectModal(null));

document.getElementById('project-modal-cancel').addEventListener('click', () => {
  projectModal.classList.remove('show');
  projectForm.reset();
  document.getElementById('project-id').value = '';
  document.getElementById('media').required = true;
  mediaHint.classList.add('hidden');
});

async function openProjectModal(id) {
  if (id) {
    projectModalTitle.textContent = 'Edit Project';
    document.getElementById('project-id').value = id;
    document.getElementById('media').required = false;
    mediaHint.classList.remove('hidden');
    try {
      const res = await fetch(API_BASE + '/api/projects/' + id);
      const json = await res.json();
      if (json.success && json.data) {
        document.getElementById('title').value = json.data.title || '';
        document.getElementById('description').value = json.data.description || '';
        document.getElementById('media_type').value = json.data.media_type || 'image';
      }
    } catch (err) {
      showToast('Gagal memuat data project.', 'error');
      return;
    }
  } else {
    projectModalTitle.textContent = 'Tambah Project';
    document.getElementById('project-id').value = '';
    document.getElementById('media').required = true;
    mediaHint.classList.add('hidden');
    projectForm.reset();
  }
  document.getElementById('project-id').value = id || '';
  document.getElementById('media').value = '';
  projectModal.classList.add('show');
}

projectForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('project-id').value;
  const title = document.getElementById('title').value.trim();
  const description = document.getElementById('description').value.trim();
  const media_type = document.getElementById('media_type').value;
  const fileInput = document.getElementById('media');

  const formData = new FormData();
  formData.append('title', title);
  formData.append('description', description);
  formData.append('media_type', media_type);
  if (fileInput.files.length) formData.append('media', fileInput.files[0]);

  const url = id ? API_BASE + '/api/projects/' + id : API_BASE + '/api/projects';
  const method = id ? 'PUT' : 'POST';
  const headers = authHeaders();
  delete headers['Content-Type'];

  try {
    const res = await fetch(url, { method, headers: { ...headers }, body: formData });
    const json = await res.json();
    if (json.success) {
      showToast(json.message || 'Berhasil disimpan.', 'success');
      projectModal.classList.remove('show');
      projectForm.reset();
      loadProjects();
    } else {
      showToast(json.message || json.errors?.[0]?.msg || 'Gagal menyimpan.', 'error');
    }
  } catch (err) {
    showToast('Tidak dapat terhubung ke server.', 'error');
  }
});

async function deleteProject(id) {
  if (!confirm('Yakin hapus project ini?')) return;
  try {
    const res = await fetch(API_BASE + '/api/projects/' + id, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const json = await res.json();
    if (json.success) {
      showToast('Project dihapus.', 'success');
      loadProjects();
    } else {
      showToast(json.message || 'Gagal menghapus.', 'error');
    }
  } catch (err) {
    showToast('Tidak dapat terhubung ke server.', 'error');
  }
}

// ----- Comments -----
async function loadComments() {
  const tbody = document.getElementById('comments-tbody');
  tbody.innerHTML = '<tr><td colspan="5">Memuat...</td></tr>';
  try {
    const res = await fetch(API_BASE + '/api/comments/admin/all', { headers: authHeaders() });
    const json = await res.json();
    if (!json.success) {
      tbody.innerHTML = '<tr><td colspan="5">Gagal memuat komentar.</td></tr>';
      return;
    }
    const comments = json.data || [];
    if (comments.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5">Belum ada komentar.</td></tr>';
      return;
    }
    tbody.innerHTML = comments
      .map(
        (c) => `
      <tr>
        <td>${escapeHtml(c.project_title || '-')}</td>
        <td>${escapeHtml(c.visitor_name)}</td>
        <td>${escapeHtml((c.content || '').slice(0, 60))}${(c.content || '').length > 60 ? '...' : ''}</td>
        <td>${new Date(c.created_at).toLocaleString('id-ID')}</td>
        <td><button type="button" class="btn btn-danger btn-sm btn-delete-comment" data-id="${c.id}">Hapus</button></td>
      </tr>
    `
      )
      .join('');

    tbody.querySelectorAll('.btn-delete-comment').forEach((b) => {
      b.addEventListener('click', () => deleteComment(b.getAttribute('data-id')));
    });
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="5">Tidak dapat terhubung ke server.</td></tr>';
  }
}

async function deleteComment(id) {
  if (!confirm('Hapus komentar ini?')) return;
  try {
    const res = await fetch(API_BASE + '/api/comments/' + id, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const json = await res.json();
    if (json.success) {
      showToast('Komentar dihapus.', 'success');
      loadComments();
    } else {
      showToast(json.message || 'Gagal menghapus.', 'error');
    }
  } catch (err) {
    showToast('Tidak dapat terhubung ke server.', 'error');
  }
}

// Init
checkAuth();
