// ========== Theme Toggle ==========
function toggleTheme() {
  const html = document.documentElement;
  const current = html.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
}

// Load saved theme on page load
(function () {
  const saved = localStorage.getItem('theme');
  if (saved) {
    document.documentElement.setAttribute('data-theme', saved);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();

// ========== Mobile Menu ==========
function toggleMenu() {
  document.querySelector('.nav-links').classList.toggle('open');
  document.querySelector('.nav-overlay').classList.toggle('open');
}

function closeMenu() {
  document.querySelector('.nav-links').classList.remove('open');
  document.querySelector('.nav-overlay').classList.remove('open');
}

// ========== Password Unlock ==========
function unlockEntry(id, storeKey) {
  const entry = Storage.getById(storeKey, id);
  if (!entry) return;

  // No password set — just reveal buttons directly
  if (!entry.passwordHash) {
    _showActions(id);
    return;
  }

  // Show the unlock prompt modal
  const overlay = document.getElementById('unlock-overlay');
  const input = document.getElementById('unlock-password');
  const error = document.getElementById('unlock-error');
  input.value = '';
  error.style.display = 'none';
  overlay.classList.add('open');
  overlay.dataset.entryId = id;
  overlay.dataset.storeKey = storeKey;
  setTimeout(() => input.focus(), 100);
}

function submitUnlock() {
  const overlay = document.getElementById('unlock-overlay');
  const input = document.getElementById('unlock-password');
  const error = document.getElementById('unlock-error');
  const id = overlay.dataset.entryId;
  const storeKey = overlay.dataset.storeKey;
  const entry = Storage.getById(storeKey, id);

  if (Editor.verifyPassword(entry, input.value)) {
    closeUnlock();
    _showActions(id);
  } else {
    error.style.display = 'block';
    input.value = '';
    input.focus();
  }
}

function closeUnlock() {
  const overlay = document.getElementById('unlock-overlay');
  overlay.classList.remove('open');
}

function _showActions(id) {
  const card = document.querySelector(`.entry-card[data-id="${id}"], .place-card[data-id="${id}"]`);
  if (!card) return;
  card.querySelector('.lock-btn').style.display = 'none';
  card.querySelector('.entry-card-actions').style.opacity = '1';
  card.querySelector('.entry-card-actions').style.pointerEvents = 'auto';
}
