/* TraCEdit supplementary comparisons. No dependencies; works offline. */
(function () {
  'use strict';
  const controllers = new Set();
  let activeController = null;
  let unique = 0;

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(cls, text, label) {
    const node = el('button', cls, text);
    node.type = 'button';
    if (label) node.setAttribute('aria-label', label);
    return node;
  }
  function formatTime(time, precision) { return Math.max(0, Number.isFinite(time) ? time : 0).toFixed(precision) + ' s'; }

  function createPlayer(item) {
    const methods = item.clips.map(clip => ({ file: clip.video, poster: clip.poster, label: clip.method, cls: clip.method === 'Ours' || /Selected-channel/.test(clip.method) ? 'ours' : /Source|Target/.test(clip.method) ? 'gt' : '' }));
    const player = el('div', 'video-player');
    player.tabIndex = 0;
    player.setAttribute('role', 'group');
    player.setAttribute('aria-label', item.label + ' synchronized comparison');
    player.dataset.state = 'paused';
    const scroll = el('div', 'video-stage-scroll');
    const stage = el('div', 'video-stage ' + (item.clips.length === 3 ? 'channel-stage' : item.clips.length === 7 ? 'ablation-stage' : 'comparison-stage'));
    const status = el('p', 'player-status', 'Click a video or use Play. All clips share one timeline.');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.id = 'gallery-status-' + (++unique);
    player.setAttribute('aria-describedby', status.id);
    const videos = [];
    let disposed = false;
    let hasLoaded = false;
    let playing = false;
    let starting = false;
    let looping = true;
    let rate = 1;
    let pendingTime = 0;
    let raf = 0;
    let operation = 0;
    let readyAbort = null;
    let lazyObserver = null;
    let visibilityObserver = null;
    let scrubbing = false;
    let resumeAfterScrub = false;
    const precision = 1;

    function addTile(method, file, labelText) {
      const tile = el('div', 'video-tile' + (method.cls ? ' ' + method.cls : ''));
      const label = el('div', 'tile-label', labelText || method.label);
      const frame = el('div', 'tile-frame');
      const video = el('video');
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', (labelText || method.label) + ' video');
      video.dataset.source = file;
      video.dataset.poster = method.poster;
      video.addEventListener('loadedmetadata', () => {
        try { if (pendingTime > 0) video.currentTime = Math.min(pendingTime, video.duration || item.duration); } catch (_) { /* Metadata can still be settling. */ }
        update();
      });
      video.addEventListener('error', () => {
        if (disposed) return;
        tile.dataset.error = 'true';
        setStatus('A clip could not be loaded. Check the media files or connection, then try Play again.', 'error');
        if (playing || starting) pause();
      });
      frame.append(video);
      tile.append(label, frame);
      stage.append(tile);
      videos.push(video);
    }
    methods.forEach(method => addTile(method, method.file));
    scroll.append(stage);
    player.append(scroll);

    const bar = el('div', 'player-bar');
    const play = button('player-button play-btn', 'Play', 'Play all synchronized videos');
    const restart = button('player-button restart-btn', 'Restart', 'Restart the shared timeline');
    const timeline = el('input', 'timeline');
    timeline.type = 'range'; timeline.min = '0'; timeline.max = '1000'; timeline.step = '1'; timeline.value = '0';
    timeline.setAttribute('aria-label', 'Shared video timeline');
    const time = el('span', 'time-readout');
    const speed = button('player-button speed-btn', rate === 1 ? '1×' : '0.5×', 'Toggle playback speed between normal and half speed');
    const loop = button('player-button loop-btn', 'Loop', 'Loop all synchronized videos');
    loop.setAttribute('aria-pressed', String(looping));
    const fullscreen = button('player-button fullscreen-btn', 'Fullscreen', 'Open synchronized videos in fullscreen');
    if (!player.requestFullscreen && !player.webkitRequestFullscreen) fullscreen.hidden = true;
    bar.append(play, timeline, time, speed, fullscreen);
    player.append(bar, status);
    const master = videos[0];

    function setStatus(text, state) {
      status.textContent = text;
      if (state) status.dataset.state = state;
      else delete status.dataset.state;
    }
    function load() {
      if (hasLoaded || disposed) return;
      hasLoaded = true;
      if (lazyObserver) lazyObserver.disconnect();
      videos.forEach(video => {
        video.poster = video.dataset.poster;
        video.src = video.dataset.source;
      });
    }
    function duration() {
      return Number.isFinite(master.duration) && master.duration > 0 ? master.duration : item.duration;
    }
    function update() {
      const current = master.readyState ? master.currentTime : pendingTime;
      const total = duration();
      if (!scrubbing) timeline.value = String(Math.min(1000, Math.round(current / total * 1000)));
      timeline.setAttribute('aria-valuetext', formatTime(current, precision) + ' of ' + formatTime(total, precision));
      time.textContent = formatTime(current, precision) + ' / ' + formatTime(total, precision);
    }
    function seek(target) {
      pendingTime = Math.max(0, Math.min(duration(), target));
      videos.forEach(video => {
        try { if (video.readyState) video.currentTime = pendingTime; } catch (_) { /* Applied after loadedmetadata. */ }
      });
      update();
    }
    function paintState(state) {
      player.dataset.state = state;
      play.textContent = state === 'paused' ? 'Play' : 'Pause';
      play.setAttribute('aria-label', state === 'paused' ? 'Play all synchronized videos' : 'Pause all synchronized videos');
      player.setAttribute('aria-busy', String(state === 'loading'));
    }
    function pause() {
      operation++;
      if (readyAbort) { readyAbort.abort(); readyAbort = null; }
      cancelAnimationFrame(raf);
      videos.forEach(video => video.pause());
      playing = false;
      starting = false;
      paintState('paused');
      if (activeController === controller) activeController = null;
      update();
    }
    function waitReady(video, signal) {
      if (video.readyState >= 3 && !video.seeking) return Promise.resolve();
      return new Promise((resolve, reject) => {
        let timer;
        function cleanup() {
          ['canplay', 'seeked', 'loadeddata'].forEach(event => video.removeEventListener(event, check));
          video.removeEventListener('error', error);
          signal.removeEventListener('abort', aborted);
          clearTimeout(timer);
        }
        function check() {
          if (video.readyState >= 3 && !video.seeking) { cleanup(); resolve(); }
        }
        function error() { cleanup(); reject(new Error('media')); }
        function aborted() { cleanup(); reject(new DOMException('Playback cancelled', 'AbortError')); }
        ['canplay', 'seeked', 'loadeddata'].forEach(event => video.addEventListener(event, check));
        video.addEventListener('error', error);
        signal.addEventListener('abort', aborted, { once: true });
        timer = setTimeout(error, 20000);
        if (signal.aborted) aborted();
        else if (video.error) error();
        else check();
      });
    }
    function tick() {
      if (!playing || disposed) return;
      const current = master.currentTime;
      videos.slice(1).forEach(video => {
        if (video.readyState >= 2 && !video.seeking && Math.abs(video.currentTime - current) > 0.075) {
          try { video.currentTime = current; } catch (_) { /* Retry on next frame. */ }
        }
      });
      update();
      raf = requestAnimationFrame(tick);
    }
    async function start(fromTime) {
      if (disposed) return;
      const overview = document.getElementById('overview-video');
      if (overview) overview.pause();
      if (activeController && activeController !== controller) activeController.pause();
      pause();
      activeController = controller;
      load();
      const ticket = ++operation;
      const abort = new AbortController();
      readyAbort = abort;
      starting = true;
      const current = fromTime === undefined ? (master.readyState ? master.currentTime : pendingTime) : fromTime;
      seek(current >= duration() - 0.02 ? 0 : current);
      paintState('loading');
      setStatus('Preparing synchronized playback…');
      try {
        await Promise.all(videos.map(video => waitReady(video, abort.signal)));
        if (ticket !== operation || disposed) return;
        videos.forEach(video => { video.playbackRate = rate; });
        await Promise.all(videos.map(video => video.play()));
        if (ticket !== operation || disposed) return;
        readyAbort = null;
        starting = false;
        playing = true;
        paintState('playing');
        setStatus('Synchronized playback · ' + (rate === 1 ? 'normal speed' : 'half speed'));
        raf = requestAnimationFrame(tick);
      } catch (error) {
        if (ticket !== operation || disposed || error.name === 'AbortError') return;
        pause();
        setStatus('Playback could not start. Check the connection or media files, then try Play again.', 'error');
      }
    }
    function toggle() {
      if (playing || starting) {
        pause();
        setStatus('Paused · all clips share one timeline.');
      } else start();
    }
    master.addEventListener('ended', () => {
      if (!playing) return;
      if (looping) start(0);
      else { pause(); setStatus('Playback complete.'); }
    });
    master.addEventListener('timeupdate', update);
    videos.forEach(video => video.addEventListener('waiting', () => {
      // Hold the common clock if a clip stalls during playback.
      if (playing && !video.seeking) start(master.currentTime);
    }));
    play.addEventListener('click', toggle);
    stage.addEventListener('click', toggle);
    restart.addEventListener('click', () => {
      const resume = playing || starting;
      pause(); load(); seek(0);
      if (resume) start(0);
      else setStatus('Timeline reset · ready to play.');
    });
    timeline.addEventListener('input', () => {
      const target = Number(timeline.value) / 1000 * duration();
      if (!scrubbing) { resumeAfterScrub = playing || starting; pause(); scrubbing = true; load(); }
      timeline.value = String(Math.round(target / duration() * 1000));
      seek(target);
    });
    timeline.addEventListener('change', () => {
      seek(Number(timeline.value) / 1000 * duration());
      scrubbing = false;
      if (resumeAfterScrub) start(pendingTime);
      resumeAfterScrub = false;
    });
    speed.addEventListener('click', () => {
      rate = rate === 1 ? 0.5 : 1;
      videos.forEach(video => { video.playbackRate = rate; });
      speed.textContent = rate === 1 ? '1×' : '0.5×';
      setStatus(rate === 1 ? 'Normal playback speed.' : 'Half playback speed.');
    });
    loop.addEventListener('click', () => {
      looping = !looping;
      loop.setAttribute('aria-pressed', String(looping));
      setStatus(looping ? 'Loop enabled.' : 'Loop disabled.');
    });
    fullscreen.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          if (document.exitFullscreen) await document.exitFullscreen();
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        } else if (player.requestFullscreen) await player.requestFullscreen();
        else if (player.webkitRequestFullscreen) player.webkitRequestFullscreen();
      } catch (_) { setStatus('Fullscreen is unavailable in this browser.', 'error'); }
    });
    player.addEventListener('keydown', event => {
      if (event.target !== player) return;
      if (event.code === 'Space') { event.preventDefault(); toggle(); }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault(); load();
        seek((master.readyState ? master.currentTime : pendingTime) + (event.key === 'ArrowLeft' ? -0.1 : 0.1));
      }
    });
    const controller = {
      element: player, pause,
      snapshot: () => ({ time: master.readyState ? master.currentTime : pendingTime, playing: playing || starting, rate, looping }),
      dispose: () => {
        pause(); disposed = true;
        if (lazyObserver) lazyObserver.disconnect();
        if (visibilityObserver) visibilityObserver.disconnect();
        videos.forEach(video => { video.removeAttribute('src'); video.load(); });
        controllers.delete(controller);
      }
    };
    controllers.add(controller);
    update();
    // Every case is expanded; request media only as its player approaches the viewport.
    if ('IntersectionObserver' in window) {
      lazyObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) load();
      }, { rootMargin: '200px' });
      lazyObserver.observe(player);
      visibilityObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => !entry.isIntersecting) && (playing || starting)) {
          pause();
          setStatus('Paused · player is outside the viewport.');
        }
      });
      visibilityObserver.observe(player);
    } else load();
    return controller;
  }

  function init() {
    const data = window.VIDEO_GALLERY;
    if (!data) return;
    data.sections.forEach(section => {
      const mount = document.getElementById('gallery-' + section.id);
      if (!mount || mount.dataset.initialized) return;
      mount.dataset.initialized = 'true';
      section.groups.forEach(group => {
        const article = el('article', 'case-block');
        article.dataset.groupId = group.id;
        const heading = el('h3', 'case-title', group.label);
        const controller = createPlayer({ ...group, duration: data.seconds || 5 });
        article.append(heading, controller.element);
        mount.append(article);
      });
    });
  }
  function pauseAll() { controllers.forEach(controller => controller.pause()); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseAll(); });
  window.TraCEditGallery = { init, pauseAll };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
