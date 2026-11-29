(function () {
  'use strict';
  const videos = Array.from(document.querySelectorAll('video'));
  function loadPoster(video) {
    if (video.dataset.poster) {
      video.poster = video.dataset.poster;
      delete video.dataset.poster;
    }
  }
  if ('IntersectionObserver' in window) {
    const previews = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          loadPoster(entry.target);
          previews.unobserve(entry.target);
        }
      });
    }, {rootMargin: '500px 0px'});
    videos.forEach(video => previews.observe(video));
    const playback = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (!entry.isIntersecting) entry.target.pause(); });
    }, {threshold: 0});
    videos.forEach(video => playback.observe(video));
  } else videos.forEach(loadPoster);
  videos.forEach(video => {
    video.addEventListener('play', () => videos.forEach(other => {
      if (other !== video) other.pause();
    }));
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) videos.forEach(video => video.pause());
  });
  document.querySelectorAll('[data-frame-player]').forEach(player => {
    const video = player.closest('figure').querySelector('video');
    const buttons = Array.from(player.querySelectorAll('button[data-frame]'));
    const note = player.querySelector('.frame-note');
    const detail = player.querySelector('.frame-detail');
    const initialNote = note.textContent;
    const fps = Number(player.dataset.fps);
    let selected = null;
    function reset() {
      buttons.forEach(button => button.setAttribute('aria-pressed', 'false'));
      selected = null;
      note.textContent = initialNote;
      detail.hidden = true;
    }
    function seek() {
      if (selected && video.readyState > 0) video.currentTime = (Number(selected.dataset.frame) + .5) / fps;
    }
    buttons.forEach(button => button.addEventListener('click', () => {
      video.pause();
      reset();
      selected = button;
      button.setAttribute('aria-pressed', 'true');
      note.textContent = button.dataset.note;
      detail.src = button.dataset.detail;
      detail.hidden = false;
      if (video.readyState === 0) video.load();
      else seek();
    }));
    video.addEventListener('loadedmetadata', seek);
    video.addEventListener('play', reset);
    video.addEventListener('seeked', () => {
      if (selected && Math.floor(video.currentTime * fps) !== Number(selected.dataset.frame)) reset();
    });
  });
})();
