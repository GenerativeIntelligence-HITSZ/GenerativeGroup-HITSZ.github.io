(function () {
  'use strict';
  const overview = document.getElementById('overview-video');
  overview.addEventListener('play', () => {
    if (window.TraCEditGallery) window.TraCEditGallery.pauseAll();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) overview.pause(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => entries.forEach(entry => { if (!entry.isIntersecting) overview.pause(); }), {threshold:.05}).observe(overview);
  }
})();
