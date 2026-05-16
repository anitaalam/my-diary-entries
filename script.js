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
