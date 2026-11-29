/* Expanded MoReWAM rollout galleries. No dependencies; compatible with file://. */
(function () {
  'use strict';
  const data = window.MOREWAM_MEDIA;
  const controllers = new Set();
  let active = null;
  let unique = 0;
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(className, text, label) {
    const node = el('button', className, text); node.type = 'button';
    node.setAttribute('aria-label', label || text); return node;
  }
  function format(value) {
    const seconds = Math.max(0, Number.isFinite(value) ? value : 0);
    return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  }
  function createPlayer(item) {
    const multiple = item.tracks.length > 1;
    const player = el('div', 'video-player');
    player.tabIndex = 0; player.dataset.state = 'paused';
    player.setAttribute('role', 'group');
    player.setAttribute('aria-label', item.title + (multiple ? ': synchronized trial videos' : ': rollout video'));
    const stage = el('div', 'video-stage ' + (multiple ? 'trial-stage' : 'single-stage'));
    const status = el('p', 'player-status', 'Ready to play.');
    status.id = 'morewam-status-' + (++unique); status.setAttribute('role', 'status');
    player.setAttribute('aria-describedby', status.id);
    const videos = [];
    let playing = false, starting = false, loaded = false, scrubbing = false, resume = false;
    let pendingTime = 0, rate = 1, frame = 0, operation = 0, aborter = null;
    let lazyObserver, visibilityObserver;
    const duration = Math.max(...item.tracks.map(track => track.duration));
    const masterIndex = item.tracks.findIndex(track => track.duration === duration);
    item.tracks.forEach(track => {
      const tile = el('figure', 'video-tile');
      if (multiple) tile.append(el('figcaption', 'tile-label', track.label));
      const screen = el('div', 'tile-frame');
      screen.style.aspectRatio = track.width + ' / ' + track.height;
      const video = el('video');
      video.dataset.source = track.src; video.dataset.poster = track.poster;
      video.preload = 'none'; video.muted = true; video.defaultMuted = true; video.playsInline = true;
      video.setAttribute('aria-label', track.label + ' · ' + item.title);
      video.addEventListener('loadedmetadata', () => {
        try { video.currentTime = Math.min(pendingTime, Math.max(0, video.duration - 0.001)); } catch (_) {}
      });
      video.addEventListener('error', () => {
        pause(); tile.dataset.error = 'true'; message('The video could not be loaded. Check the media files or connection.', true);
      });
      screen.append(video); tile.append(screen); stage.append(tile); videos.push(video);
    });
    const master = videos[masterIndex];
    const bar = el('div', 'player-bar');
    const play = button('player-button play-btn', 'Play', multiple ? 'Play all trial videos' : 'Play rollout');
    const timeline = el('input', 'timeline');
    timeline.type = 'range'; timeline.min = '0'; timeline.max = '1000'; timeline.step = '1'; timeline.value = '0';
    timeline.setAttribute('aria-label', multiple ? 'Shared trial timeline' : 'Video timeline');
    const time = el('span', 'time-readout');
    const speed = button('player-button speed-btn', '1×', 'Toggle normal and half playback speed');
    const restart = button('player-button restart-btn', 'Restart', 'Restart playback');
    const fullscreen = button('player-button fullscreen-btn', 'Fullscreen', 'Show video player in fullscreen');
    if (!player.requestFullscreen && !player.webkitRequestFullscreen) fullscreen.hidden = true;
    bar.append(play, timeline, time, speed, restart, fullscreen);
    player.append(stage, bar, status);
    function message(text, error) { status.textContent = text; if (error) status.dataset.state = 'error'; else delete status.dataset.state; }
    function update() {
      const current = loaded && master.readyState ? master.currentTime : pendingTime;
      if (!scrubbing) timeline.value = String(Math.round(current / duration * 1000));
      time.textContent = format(current) + ' / ' + format(duration);
      timeline.setAttribute('aria-valuetext', format(current) + ' of ' + format(duration));
    }
    function state(value) {
      player.dataset.state = value; play.textContent = value === 'paused' ? 'Play' : value === 'loading' ? 'Loading…' : 'Pause';
      play.setAttribute('aria-label', (value === 'paused' ? 'Play' : 'Pause') + (multiple ? ' all trial videos' : ' rollout'));
      player.setAttribute('aria-busy', String(value === 'loading'));
    }
    function posters() { videos.forEach(v => { if (!v.poster) v.poster = v.dataset.poster; }); }
    function load() {
      posters(); if (loaded) return; loaded = true;
      videos.forEach(v => { v.preload = 'auto'; v.src = v.dataset.source; });
    }
    function seek(value) {
      pendingTime = Math.max(0, Math.min(duration, value));
      videos.forEach((video, i) => {
        const end = video.readyState ? video.duration : item.tracks[i].duration;
        try { if (video.readyState) video.currentTime = Math.min(pendingTime, Math.max(0, end - 0.001)); } catch (_) {}
      });
      update();
    }
    function pause() {
      operation++; if (aborter) { aborter.abort(); aborter = null; }
      cancelAnimationFrame(frame); videos.forEach(v => v.pause());
      playing = false; starting = false; state('paused'); if (active === controller) active = null; update();
    }
    function ready(video, signal) {
      return new Promise((resolve, reject) => {
        let timer;
        function cleanup() {
          ['loadeddata', 'canplay', 'seeked'].forEach(type => video.removeEventListener(type, check));
          video.removeEventListener('error', failed); signal.removeEventListener('abort', cancelled); clearTimeout(timer);
        }
        function check() { if (video.readyState >= 2 && !video.seeking) { cleanup(); resolve(); } }
        function failed() { cleanup(); reject(new Error('Media unavailable')); }
        function cancelled() { cleanup(); reject(new DOMException('Cancelled', 'AbortError')); }
        ['loadeddata', 'canplay', 'seeked'].forEach(type => video.addEventListener(type, check));
        video.addEventListener('error', failed); signal.addEventListener('abort', cancelled, {once:true});
        timer = setTimeout(failed, 20000); if (signal.aborted) cancelled(); else if (video.error) failed(); else check();
      });
    }
    function tick() {
      if (!playing) return;
      const now = master.currentTime;
      videos.forEach((v, i) => {
        if (v === master || v.readyState < 2 || v.seeking) return;
        const end = item.tracks[i].duration;
        const target = Math.min(now, Math.max(0, end - 0.001));
        if (now >= end - 0.02) { if (!v.paused) v.pause(); }
        if (Math.abs(v.currentTime - target) > 0.1) { try { v.currentTime = target; } catch (_) {} }
      });
      update(); frame = requestAnimationFrame(tick);
    }
    async function start(fromTime) {
      if (active && active !== controller) active.pause();
      const begin = fromTime === undefined ? (loaded && master.readyState ? master.currentTime : pendingTime) : fromTime;
      pause(); active = controller; load();
      const ticket = ++operation; const signal = (aborter = new AbortController()).signal;
      starting = true; state('loading'); seek(begin >= duration - 0.02 ? 0 : begin);
      message('Preparing playback…');
      try {
        await Promise.all(videos.map(v => ready(v, signal)));
        if (ticket !== operation) return;
        videos.forEach(v => { v.playbackRate = rate; });
        await Promise.all(videos.map((v, i) => pendingTime < item.tracks[i].duration - 0.01 ? v.play() : Promise.resolve()));
        if (ticket !== operation) return;
        aborter = null; starting = false; playing = true; state('playing');
        message(multiple ? 'Trials share elapsed playback time; shorter clips hold their final frame.' : 'Playing rollout.');
        frame = requestAnimationFrame(tick);
      } catch (error) {
        if (ticket !== operation || error.name === 'AbortError') return;
        pause(); message('Playback could not start. Check the media files or connection, then try Play again.', true);
      }
    }
    function toggle() { if (playing || starting) pause(); else start(); }
    play.addEventListener('click', toggle); stage.addEventListener('click', toggle);
    master.addEventListener('ended', () => { if (playing) start(0); });
    master.addEventListener('timeupdate', update);
    videos.forEach(v => v.addEventListener('waiting', () => { if (playing && !v.seeking) start(master.currentTime); }));
    timeline.addEventListener('input', () => {
      const target = Number(timeline.value) / 1000 * duration;
      if (!scrubbing) { resume = playing || starting; scrubbing = true; pause(); load(); }
      seek(target);
    });
    timeline.addEventListener('change', () => { seek(Number(timeline.value) / 1000 * duration); scrubbing = false; if (resume) start(pendingTime); resume = false; });
    restart.addEventListener('click', () => { const wasPlaying = playing || starting; pause(); load(); seek(0); if (wasPlaying) start(0); });
    speed.addEventListener('click', () => { rate = rate === 1 ? 0.5 : 1; videos.forEach(v => { v.playbackRate = rate; }); speed.textContent = rate === 1 ? '1×' : '0.5×'; });
    fullscreen.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          if (document.exitFullscreen) await document.exitFullscreen(); else document.webkitExitFullscreen();
        } else if (player.requestFullscreen) await player.requestFullscreen(); else player.webkitRequestFullscreen();
      } catch (_) { message('Fullscreen is unavailable in this browser.', true); }
    });
    player.addEventListener('keydown', e => {
      if (e.target !== player) return;
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault(); load(); seek((master.readyState ? master.currentTime : pendingTime) + (e.key === 'ArrowLeft' ? -1 : 1));
      }
    });
    const controller = {element:player,pause}; controllers.add(controller); update();
    if ('IntersectionObserver' in window) {
      lazyObserver = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { posters(); lazyObserver.disconnect(); } }, {rootMargin:'400px'});
      lazyObserver.observe(player);
      visibilityObserver = new IntersectionObserver(entries => { if (entries.some(e => !e.isIntersecting) && (playing || starting)) pause(); }); visibilityObserver.observe(player);
    } else posters();
    return controller;
  }
  function card(item) {
    const article = el('article','case-block'); article.id = item.id;
    article.append(el('h3','case-title',item.title));
    if (item.description) article.append(el('p','case-description',item.description));
    article.append(createPlayer(item).element); return article;
  }
  data.real.forEach(item => document.getElementById('real-gallery').append(card(item)));
  for (const key of ['robocasa','libero']) {
    const root = document.getElementById(key+'-gallery');
    data[key].forEach(group => {
      const section = el('section','rollout-group'); section.id = group.id;
      section.append(el('h3','group-title',group.title));
      const grid = el('div','case-grid'); group.cases.forEach(item => grid.append(card(item)));
      section.append(grid); root.append(section);
    });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) controllers.forEach(c => c.pause()); });
  window.MoReWAMGallery = {pauseAll:() => controllers.forEach(c => c.pause())};
})();
