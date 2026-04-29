// script.js — Blog App frontend logic
// Communicates with the Express REST API at API_BASE

'use strict';

// ── Config ──────────────────────────────────────────────────────────────────
const API_BASE = 'http://localhost:3000'; // Change port if your server uses a different one

// ── DOM Refs ────────────────────────────────────────────────────────────────
const postForm    = document.getElementById('post-form');
const titleInput  = document.getElementById('title');
const contentInput= document.getElementById('content');
const submitBtn   = document.getElementById('submit-btn');
const cancelBtn   = document.getElementById('cancel-btn');
const postsList   = document.getElementById('posts-list');
const loading     = document.getElementById('loading');
const emptyState  = document.getElementById('empty-state');
const toast       = document.getElementById('toast');

// Modal elements
const modalOverlay   = document.getElementById('modal-overlay');
const modalClose     = document.getElementById('modal-close');
const modalCancel    = document.getElementById('modal-cancel');
const editForm       = document.getElementById('edit-form');
const modalId        = document.getElementById('modal-id');
const modalTitle     = document.getElementById('modal-title');
const modalContent   = document.getElementById('modal-content');

// ── Toast Notification ──────────────────────────────────────────────────────
let toastTimer;

/**
 * Show a toast message.
 * @param {string}  msg    - Message text
 * @param {'success'|'error'} type
 */
function showToast(msg, type = 'success') {
  clearTimeout(toastTimer);
  toast.textContent = type === 'success' ? `✓ ${msg}` : `✕ ${msg}`;
  toast.className   = `toast toast--visible${type === 'error' ? ' toast--error' : ''}`;
  toastTimer = setTimeout(() => {
    toast.className = 'toast';
  }, 3000);
}

// ── Validation Helpers ──────────────────────────────────────────────────────
function setError(inputEl, errorEl, msg) {
  errorEl.textContent = msg;
  inputEl.classList.add('invalid');
}

function clearError(inputEl, errorEl) {
  errorEl.textContent = '';
  inputEl.classList.remove('invalid');
}

function validateFields(titleEl, contentEl, titleErrEl, contentErrEl) {
  let valid = true;
  if (!titleEl.value.trim()) {
    setError(titleEl, titleErrEl, 'Title cannot be empty.');
    valid = false;
  } else clearError(titleEl, titleErrEl);

  if (!contentEl.value.trim()) {
    setError(contentEl, contentErrEl, 'Content cannot be empty.');
    valid = false;
  } else clearError(contentEl, contentErrEl);

  return valid;
}

// ── Date Formatter ──────────────────────────────────────────────────────────
function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

// ── Render Posts ────────────────────────────────────────────────────────────
function renderPosts(posts) {
  postsList.innerHTML = '';

  if (!posts.length) {
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  posts.forEach((post, i) => {
    const card = document.createElement('article');
    card.className  = 'post-card';
    card.dataset.id = post.id;
    // Stagger the fade-up animation
    card.style.animationDelay = `${i * 55}ms`;

    card.innerHTML = `
      <div class="post-card-header">
        <h2 class="post-title">${escapeHtml(post.title)}</h2>
      </div>
      <time class="post-date" datetime="${post.created_at}">
        ${formatDate(post.created_at)}
      </time>
      <p class="post-content">${escapeHtml(post.content)}</p>
      <footer class="post-footer">
        <button class="btn-edit"   data-id="${post.id}">Edit</button>
        <button class="btn-delete" data-id="${post.id}">Delete</button>
      </footer>
    `;

    postsList.appendChild(card);
  });
}

// Prevent XSS — escape user content before inserting as HTML
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── Fetch All Posts ─────────────────────────────────────────────────────────
async function loadPosts() {
  loading.hidden    = false;
  postsList.innerHTML = '';
  emptyState.hidden = true;

  try {
    const res   = await fetch(`${API_BASE}/posts`);
    const posts = await res.json();

    if (!res.ok) throw new Error(posts.error || 'Failed to load posts.');

    renderPosts(posts);
  } catch (err) {
    showToast(err.message || 'Could not connect to the server.', 'error');
    emptyState.hidden = false;
  } finally {
    loading.hidden = true;
  }
}

// ── Create Post ─────────────────────────────────────────────────────────────
postForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const titleErr   = document.getElementById('title-error');
  const contentErr = document.getElementById('content-error');

  if (!validateFields(titleInput, contentInput, titleErr, contentErr)) return;

  submitBtn.disabled  = true;
  submitBtn.textContent = 'Publishing…';

  try {
    const res  = await fetch(`${API_BASE}/posts`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title:   titleInput.value.trim(),
        content: contentInput.value.trim(),
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create post.');

    postForm.reset();
    showToast('Post published!');
    await loadPosts();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    submitBtn.disabled  = false;
    submitBtn.innerHTML = '<span class="btn-icon">＋</span> Publish Post';
  }
});

// ── Event Delegation for Edit & Delete ──────────────────────────────────────
postsList.addEventListener('click', (e) => {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains('btn-edit'))   openEditModal(id);
  if (e.target.classList.contains('btn-delete')) confirmDelete(id);
});

// ── Delete Post ─────────────────────────────────────────────────────────────
async function confirmDelete(id) {
  if (!confirm('Delete this post? This cannot be undone.')) return;

  try {
    const res  = await fetch(`${API_BASE}/posts/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete post.');

    showToast('Post deleted.');
    await loadPosts();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ── Edit Modal ──────────────────────────────────────────────────────────────
function openEditModal(id) {
  // Find post data from rendered cards
  const card = postsList.querySelector(`.post-card[data-id="${id}"]`);
  if (!card) return;

  const title   = card.querySelector('.post-title').textContent;
  const content = card.querySelector('.post-content').textContent;

  modalId.value      = id;
  modalTitle.value   = title;
  modalContent.value = content;

  // Clear any previous errors
  clearError(modalTitle,   document.getElementById('modal-title-error'));
  clearError(modalContent, document.getElementById('modal-content-error'));

  modalOverlay.hidden = false;
  modalTitle.focus();
}

function closeModal() {
  modalOverlay.hidden = true;
  editForm.reset();
}

modalClose.addEventListener('click',  closeModal);
modalCancel.addEventListener('click', closeModal);

// Close when clicking outside the modal box
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modalOverlay.hidden) closeModal();
});

// ── Save Edit ───────────────────────────────────────────────────────────────
editForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const titleErrEl   = document.getElementById('modal-title-error');
  const contentErrEl = document.getElementById('modal-content-error');

  if (!validateFields(modalTitle, modalContent, titleErrEl, contentErrEl)) return;

  const id       = modalId.value;
  const saveBtn  = editForm.querySelector('.btn-primary');
  saveBtn.disabled    = true;
  saveBtn.textContent = 'Saving…';

  try {
    const res  = await fetch(`${API_BASE}/posts/${id}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title:   modalTitle.value.trim(),
        content: modalContent.value.trim(),
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update post.');

    closeModal();
    showToast('Post updated!');
    await loadPosts();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    saveBtn.disabled    = false;
    saveBtn.textContent = 'Save Changes';
  }
});



// ── Init ─────────────────────────────────────────────────────────────────────
loadPosts();
