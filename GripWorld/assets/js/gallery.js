/* GRIPWorld: frame-synchronized, expanded supplementary galleries. No dependencies. */
(function () {
  'use strict';

  const MOUNTS = { real: 'real-gallery', robotwin: 'robotwin-gallery', ablation: 'ablation-gallery', diagnostics: 'diagnostics-gallery' };
  const DIAGNOSTIC_ORDER = ['Reference RGB', 'Reference inverse depth', 'ROI soft target', 'Predicted RGB', 'Predicted inverse depth', 'Predicted ROI'];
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
    node.setAttribute('aria-label', label || text);
    return node;
  }
  function formatTime(seconds) {
    const tenths = Math.max(0, Math.floor((Number.isFinite(seconds) ? seconds : 0) * 10 + 0.0001));
    return Math.floor(tenths / 600) + ':' + String(Math.floor(tenths / 10) % 60).padStart(2, '0') + '.' + tenths % 10;
  }
  function posterPath(source) { return 'assets/images/posters/' + source.replace(/\.mp4$/i, '.jpg'); }
  function slug(text) { return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  function createPlayer(item, group, key) {
    const multiview = Boolean(group.multiview);
    const viewKeys = Object.keys(group.views);
    const sourceView = viewKeys[0];
    const nominalFPS = Number(item.fps) || 20;
    const frames = Math.max(1, Number(item.frames) || 1);
    const tracks = key === 'diagnostics' ? [...item.tracks].sort((a, b) => DIAGNOSTIC_ORDER.indexOf(a.label) - DIAGNOSTIC_ORDER.indexOf(b.label)) : item.tracks;
    const player = el('div', 'video-player');
    player.tabIndex = 0;
    player.dataset.state = 'paused';
    player.setAttribute('role', 'group');
    player.setAttribute('aria-label', item.title + ': synchronized ' + (multiview ? 'three-camera method comparison' : 'RGB, depth and ROI diagnostics'));
    const scroll = el('div', 'video-stage-scroll');
    const stage = el('div', 'video-stage ' + (multiview ? 'multiview-stage' : 'diagnostics-stage'));
    const status = el('p', 'player-status', 'Use Play to start all clips on a shared frame timeline.');
    status.id = 'gripworld-status-' + (++unique);
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    player.setAttribute('aria-describedby', status.id);
    const records = [];
    let hasLoaded = false;
    let disposed = false;
    let playing = false;
    let starting = false;
    let rate = 1;
    let frame = 0;
    let operation = 0;
    let animation = 0;
    let readyAbort = null;
    let lazyObserver = null;
    let visibilityObserver = null;
    let scrubbing = false;
    let resumeAfterScrub = false;

    function draw(record, source, force) {
      if (!multiview || !source) return;
      const videoSource = source === record.video;
      if (videoSource && record.video.readyState < 2) return;
      const width = videoSource ? source.videoWidth : source.naturalWidth;
      const height = videoSource ? source.videoHeight : source.naturalHeight;
      if (!width || !height) return;
      const sourceFrame = Math.floor(record.video.currentTime * record.fps + 0.04);
      if (videoSource && !force && record.lastDrawnFrame === sourceFrame) return;
      record.canvases.forEach((canvas, index) => {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        try { ctx.drawImage(source, index * width / 3, 0, width / 3, height, 0, 0, canvas.width, canvas.height); }
        catch (_) { /* Keep the poster if a seeked frame is not decoded yet. */ }
      });
      if (videoSource) record.lastDrawnFrame = sourceFrame;
    }
    function drawAll(force) { records.forEach(record => draw(record, record.video, force)); }
    tracks.forEach(track => {
      const video = el('video');
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.dataset.source = track.videos[sourceView];
      video.setAttribute('aria-label', track.label + (multiview ? ', three camera views' : ', ' + group.views[sourceView]));
      const record = { video, track, fps: Number(track.fps && track.fps[sourceView]) || nominalFPS, canvases: [], lastDrawnFrame: -1, posterImage: null };
      const tile = el('figure', 'video-tile' + (track.ours ? ' ours' : /^Reference/.test(track.label) || track.label === 'ROI soft target' ? ' gt' : ''));
      const label = el('figcaption', 'tile-label', track.label);
      tile.append(label);
      if (multiview) {
        video.hidden = true;
        video.setAttribute('aria-hidden', 'true');
        video.className = 'source-video';
        const stack = el('div', 'camera-stack');
        viewKeys.slice(0, 3).forEach((view, index) => {
          const camera = el('div', 'camera-view');
          const cameraLabel = el('span', 'camera-label', group.views[view]);
          const canvas = el('canvas');
          canvas.width = 256;
          canvas.height = 192;
          canvas.setAttribute('role', 'img');
          canvas.setAttribute('aria-label', track.label + ' · ' + group.views[view]);
          canvas.textContent = track.label + ', ' + group.views[view] + '.';
          canvas.dataset.cameraIndex = String(index);
          record.canvases.push(canvas);
          camera.append(canvas, cameraLabel);
          stack.append(camera);
        });
        tile.append(stack, video);
      } else {
        const screen = el('div', 'tile-frame');
        screen.append(video);
        tile.append(screen);
      }
      video.addEventListener('loadedmetadata', () => { moveVideo(record, frame); update(); });
      ['loadeddata', 'seeked', 'timeupdate'].forEach(event => video.addEventListener(event, () => draw(record, video, true)));
      video.addEventListener('error', () => {
        if (disposed) return;
        tile.dataset.error = 'true';
        if (playing || starting) pause();
        setStatus(track.label + ' could not be loaded. Check the media files or connection, then try Play again.', 'error');
      });
      video.addEventListener('waiting', () => {
        if (playing && !video.seeking) start(currentFrame());
      });
      records.push(record);
      stage.append(tile);
    });
    scroll.append(stage);
    const bar = el('div', 'player-bar');
    const playButton = button('player-button play-btn', 'Play', 'Play all synchronized videos');
    const timeline = el('input', 'timeline');
    timeline.type = 'range';
    timeline.min = '0';
    timeline.max = String(frames - 1);
    timeline.step = '1';
    timeline.value = '0';
    timeline.setAttribute('aria-label', 'Shared frame timeline for ' + item.title);
    const readout = el('span', 'time-readout');
    const speedButton = button('player-button speed-btn', '1×', 'Toggle normal or half playback speed');
    const fullscreenButton = button('player-button fullscreen-btn', 'Fullscreen', 'Open synchronized videos in fullscreen');
    if (!player.requestFullscreen && !player.webkitRequestFullscreen) fullscreenButton.hidden = true;
    bar.append(playButton, timeline, readout, speedButton, fullscreenButton);
    const frameReadout = el('span', 'frame-readout');
    player.append(scroll, bar, frameReadout, status);
    const master = records[0];

    function setStatus(text, state) {
      status.textContent = text;
      if (state) status.dataset.state = state;
      else delete status.dataset.state;
    }
    function paintState(state) {
      player.dataset.state = state;
      player.setAttribute('aria-busy', String(state === 'loading'));
      playButton.textContent = state === 'paused' ? 'Play' : 'Pause';
      playButton.setAttribute('aria-label', state === 'paused' ? 'Play all synchronized videos' : 'Pause all synchronized videos');
    }
    function sourceFrameLabel(index) {
      return item.start === undefined ? 'Frame ' + (index + 1) + ' of ' + frames : 'Source frame ' + (Number(item.start) + index);
    }
    function update() {
      if (!scrubbing) timeline.value = String(frame);
      readout.textContent = formatTime(frame / nominalFPS) + ' / ' + formatTime(frames / nominalFPS);
      frameReadout.textContent = sourceFrameLabel(frame);
      timeline.setAttribute('aria-valuetext', sourceFrameLabel(frame) + ', ' + formatTime(frame / nominalFPS));
    }
    function currentFrame() {
      return master.video.readyState ? Math.max(0, Math.min(frames - 1, Math.floor(master.video.currentTime * master.fps + 0.04))) : frame;
    }
    function moveVideo(record, target) {
      if (record.video.readyState < 1) return;
      // Land inside the requested source frame instead of on its rounding-sensitive leading edge.
      const time = (target + (target === 0 ? 0 : 0.06)) / record.fps;
      try { if (Math.abs(record.video.currentTime - time) > 0.001) record.video.currentTime = time; }
      catch (_) { /* Retry once metadata or the seek finishes. */ }
    }
    function seek(next) {
      frame = Math.max(0, Math.min(frames - 1, Math.round(next)));
      records.forEach(record => moveVideo(record, frame));
      update();
    }
    function load() {
      if (hasLoaded || disposed) return;
      hasLoaded = true;
      if (lazyObserver) lazyObserver.disconnect();
      records.forEach(record => {
        const poster = posterPath(record.video.dataset.source);
        if (multiview) {
          // CSS crops make the still visible even before canvas image decoding completes.
          record.canvases.forEach((canvas, index) => {
            canvas.style.backgroundImage = 'url("' + poster + '")';
            canvas.style.backgroundSize = '300% 100%';
            canvas.style.backgroundPosition = (index * 50) + '% 0';
          });
          const image = new Image();
          image.decoding = 'async';
          image.onload = () => {
            if (disposed) return;
            if (record.video.readyState >= 2) draw(record, record.video, true);
            else draw(record, image, true);
          };
          record.posterImage = image;
          image.src = poster;
        } else record.video.poster = poster;
        record.video.src = record.video.dataset.source;
      });
    }
    function pause() {
      operation++;
      if (readyAbort) { readyAbort.abort(); readyAbort = null; }
      cancelAnimationFrame(animation);
      records.forEach(record => record.video.pause());
      if (playing) frame = currentFrame();
      playing = false;
      starting = false;
      paintState('paused');
      if (activeController === controller) activeController = null;
      update();
      drawAll(true);
    }
    function waitReady(record, signal) {
      const video = record.video;
      if (video.readyState >= 3 && !video.seeking) return Promise.resolve();
      return new Promise((resolve, reject) => {
        let timer;
        function cleanup() {
          ['canplay', 'seeked', 'loadeddata'].forEach(event => video.removeEventListener(event, check));
          video.removeEventListener('error', error);
          signal.removeEventListener('abort', aborted);
          clearTimeout(timer);
        }
        function check() { if (video.readyState >= 3 && !video.seeking) { cleanup(); resolve(); } }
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
      const sourcePosition = master.video.currentTime * master.fps;
      if (sourcePosition >= frames - 0.02) { start(0); return; }
      frame = Math.max(0, Math.min(frames - 1, Math.floor(sourcePosition + 0.04)));
      records.slice(1).forEach(record => {
        const video = record.video;
        if (video.readyState >= 2 && !video.seeking && Math.abs(video.currentTime * record.fps - sourcePosition) > 1.25) moveVideo(record, frame);
      });
      drawAll(false);
      update();
      animation = requestAnimationFrame(tick);
    }
    async function start(fromFrame) {
      if (disposed) return;
      if (activeController && activeController !== controller) activeController.pause();
      const next = fromFrame === undefined ? currentFrame() : fromFrame;
      pause();
      activeController = controller;
      load();
      const ticket = ++operation;
      const abort = new AbortController();
      readyAbort = abort;
      starting = true;
      seek(next >= frames - 1 ? 0 : next);
      paintState('loading');
      setStatus('Preparing synchronized playback…');
      try {
        await Promise.all(records.map(record => waitReady(record, abort.signal)));
        if (ticket !== operation || disposed) return;
        // Equal frame progression despite source encoders using 16.6667 or 16.67 fps.
        records.forEach(record => { record.video.playbackRate = nominalFPS / record.fps * rate; });
        await Promise.all(records.map(record => record.video.play()));
        if (ticket !== operation || disposed) return;
        readyAbort = null;
        starting = false;
        playing = true;
        paintState('playing');
        setStatus('Synchronized playback · ' + (rate === 1 ? 'normal speed' : 'half speed'));
        animation = requestAnimationFrame(tick);
      } catch (error) {
        if (ticket !== operation || disposed || error.name === 'AbortError') return;
        pause();
        setStatus('Playback could not start. Check the media files or connection, then try Play again.', 'error');
      }
    }
    function toggle() {
      if (playing || starting) { pause(); setStatus('Paused · all clips share one frame timeline.'); }
      else start();
    }
    master.video.addEventListener('ended', () => { if (playing) start(0); });
    playButton.addEventListener('click', toggle);
    stage.addEventListener('click', toggle);
    timeline.addEventListener('input', () => {
      const target = Number(timeline.value);
      if (!scrubbing) { resumeAfterScrub = playing || starting; pause(); scrubbing = true; load(); }
      timeline.value = String(target);
      seek(target);
    });
    timeline.addEventListener('change', () => {
      seek(Number(timeline.value));
      scrubbing = false;
      if (resumeAfterScrub) start(frame);
      resumeAfterScrub = false;
    });
    speedButton.addEventListener('click', () => {
      rate = rate === 1 ? 0.5 : 1;
      records.forEach(record => { record.video.playbackRate = nominalFPS / record.fps * rate; });
      speedButton.textContent = rate === 1 ? '1×' : '0.5×';
      setStatus(rate === 1 ? 'Normal playback speed.' : 'Half playback speed.');
    });
    fullscreenButton.addEventListener('click', async () => {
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
        const resume = playing || starting;
        const next = currentFrame() + (event.key === 'ArrowLeft' ? -1 : 1);
        pause(); seek(next);
        if (resume) start(frame);
      }
    });
    const controller = {
      element: player, pause,
      dispose: () => {
        pause(); disposed = true;
        if (lazyObserver) lazyObserver.disconnect();
        if (visibilityObserver) visibilityObserver.disconnect();
        records.forEach(record => { record.video.removeAttribute('src'); record.video.load(); });
        controllers.delete(controller);
      }
    };
    controllers.add(controller);
    update();
    if ('IntersectionObserver' in window) {
      lazyObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) load();
      }, { rootMargin: '500px' });
      lazyObserver.observe(player);
      visibilityObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => !entry.isIntersecting) && (playing || starting)) { pause(); setStatus('Paused · player is outside the viewport.'); }
      });
      visibilityObserver.observe(player);
    } else load();
    return controller;
  }

  function mountGroup(mount, group, key) {
    const list = el('div', 'case-list');
    group.cases.forEach((item, index) => {
      const article = el('article', 'case-block');
      article.dataset.case = slug(item.title);
      article.dataset.experiment = key;
      const title = el('h3', 'case-title', item.title);
      title.id = key + '-case-' + (index + 1);
      article.setAttribute('aria-labelledby', title.id);
      const details = [item.description, item.frames + ' frames · ' + formatTime(item.frames / item.fps)];
      if (item.start !== undefined) details.push('Source frames ' + item.start + '–' + (item.start + item.frames - 1));
      const metadata = el('p', 'case-meta', details.filter(Boolean).join(' · '));
      const controller = createPlayer(item, group, key);
      article.append(title, metadata, controller.element);
      list.append(article);
    });
    mount.append(list);
  }
  function init() {
    const catalog = window.GRIPWORLD_MEDIA;
    if (!catalog) return;
    Object.keys(MOUNTS).forEach(key => {
      const mount = document.getElementById(MOUNTS[key]);
      if (mount && catalog[key] && !mount.dataset.initialized) {
        mount.dataset.initialized = 'true';
        mountGroup(mount, catalog[key], key);
      }
    });
  }
  function pauseAll() { controllers.forEach(controller => controller.pause()); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseAll(); });
  window.GRIPWorldGallery = { init, pauseAll };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
