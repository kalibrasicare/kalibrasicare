// KalibrasiCare — app.js (Tahap 2: navigasi dasar)
document.addEventListener('DOMContentLoaded', function () {
  var sections = document.querySelectorAll('.section');
  var navTargets = document.querySelectorAll('[data-nav]');

  function showSection(id) {
    sections.forEach(function (sec) {
      sec.classList.toggle('hidden', sec.id !== id);
    });
    navTargets.forEach(function (btn) {
      if (btn.classList.contains('nav-link')) {
        btn.classList.toggle('active', btn.dataset.nav === id);
      }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    console.log('[KalibrasiCare] Section aktif:', id);
  }

  navTargets.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      showSection(this.dataset.nav);
    });
  });

  console.log('[KalibrasiCare] app.js dimuat. Navigasi dasar siap.');
});