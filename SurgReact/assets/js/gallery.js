/* SurgReact supplementary players. Plain JavaScript; works from file:// and GitHub Pages. */
(function () {
  'use strict';

  const METHODS = [
    { file: 'GT_RGB.mp4', label: 'Ground truth', cls: 'gt' },
    { file: 'SurgReact.mp4', label: 'SurgReact (Ours)', cls: 'ours' },
    { file: 'Cosmos-H.mp4', label: 'Cosmos-H' },
    { file: 'BWM.mp4', label: 'BWM' },
    { file: 'Ctrl-World.mp4', label: 'Ctrl-World' },
    { file: 'RoboStereo.mp4', label: 'RoboStereo' },
    { file: 'IRASim.mp4', label: 'IRASim' },
    { file: 'SurgSora.mp4', label: 'SurgSora†' }
  ];
  // Display numbering is intentional: the source materials have no case11 directory.
  const EXVIVO = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15].map((id, i) => ({
    id: 'case' + id, number: i + 1, domain: 'exvivo',
    duration: i < 5 ? 0.8 : i < 10 ? 3.2 : 5.6
  }));
  const PHANTOM = [16, 17, 18, 19, 20, 21, 22, 23, 24].map((id, i) => ({
    id: 'case' + id, number: i + 15, domain: 'phantom',
    duration: i < 2 ? 0.8 : i < 7 ? 3.2 : 5.6
  }));
  const CASES = EXVIVO.concat(PHANTOM);
  const COMPONENT = [
    { key: 'da3_ref', label: 'DA3 ref. pointmap', cls: 'gt' },
    { key: 'full', label: 'SurgReact (Ours)', cls: 'ours' },
    { key: 'direct', label: 'Direct' },
    { key: 'wo_itp', label: 'w/o ITP' },
    { key: 'wo_cr', label: 'w/o CR' }
  ];
  const PROGRESSION = [
    { key: 'da3_ref', label: 'DA3 ref. geometry', cls: 'gt' },
    { key: 'initial', label: 'Initial transport' },
    { key: 'selected', label: 'After selection (Gₜ)' },
    { key: 'refined', label: 'Final refined (Ours)', cls: 'ours' }
  ];
  const ABLATIONS = [
    { id: 'p0_case1_exvivo', study: 'component', title: 'Ex vivo · Porcine cholecystectomy', duration: 28 / 15 },
    { id: 'p0_case2_phantom', study: 'component', title: 'Phantom · Suturing', duration: 28 / 15 },
    { id: 'p1_case1_s3c3', study: 'progression', title: 'Ex vivo · Porcine cholecystectomy · Fig. S3, Case 3', duration: 28 / 15 }
  ];
  const MODE_LABELS = { depth: 'Depth Z', xyz: 'XYZ', normal: 'Surface normal' };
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
  function selectField(labelText) {
    const label = el('label', 'gallery-field');
    const text = el('span', 'field-label', labelText);
    const select = el('select', 'gallery-select');
    label.append(text, select);
    return { label, select };
  }
  function option(select, value, text) {
    const node = el('option', '', text);
    node.value = value;
    select.append(node);
  }
  function segmented(items, label, onChange) {
    const group = el('div', 'segmented');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    items.forEach((item, index) => {
      const node = button('filter-btn', item.label);
      node.dataset.value = item.value;
      node.setAttribute('aria-pressed', String(index === 0));
      node.addEventListener('click', () => {
        if (node.getAttribute('aria-pressed') === 'true') return;
        group.querySelectorAll('button').forEach(other => other.setAttribute('aria-pressed', String(other === node)));
        onChange(item.value);
      });
      group.append(node);
    });
    return group;
  }
  function number(n) { return String(n).padStart(2, '0'); }
  function domain(item) { return item.domain === 'exvivo' ? 'Ex vivo' : 'Phantom'; }
  function formatTime(time, precision) { return Math.max(0, Number.isFinite(time) ? time : 0).toFixed(precision) + ' s'; }

  function createPlayer(item, mode, saved) {
    const ablation = Boolean(item.study);
    const methods = ablation ? (item.study === 'component' ? COMPONENT : PROGRESSION) : METHODS;
    const player = el('div', 'video-player');
    player.tabIndex = 0;
    player.setAttribute('role', 'group');
    player.setAttribute('aria-label', ablation ? 'Synchronized ablation videos' : 'Synchronized method comparison');
    player.dataset.state = 'paused';
    const scroll = el('div', 'video-stage-scroll');
    const stage = el('div', 'video-stage ' + (ablation ? item.study + '-stage' : 'comparison-stage'));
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
    let looping = saved ? saved.looping : true;
    let rate = saved ? saved.rate : 1;
    let pendingTime = saved ? saved.time : 0;
    let raf = 0;
    let operation = 0;
    let readyAbort = null;
    let lazyObserver = null;
    let visibilityObserver = null;
    let scrubbing = false;
    let resumeAfterScrub = false;
    const precision = ablation ? 2 : 1;

    function addTile(method, file, labelText) {
      const tile = el('div', 'video-tile' + (method.cls ? ' ' + method.cls : ''));
      const label = el('div', 'tile-label', labelText || method.label);
      const frame = el('div', 'tile-frame');
      const video = el('video');
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', (labelText || method.label) + (ablation && /_(depth|xyz|normal)\.mp4$/.test(file) ? ' pointmap' : ' video'));
      video.dataset.source = 'videos/' + item.id + '/' + file;
      video.dataset.poster = 'assets/images/posters/' + item.id + '/' + file.replace(/\.mp4$/, '.jpg');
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
    if (ablation) {
      stage.append(el('div', 'row-title', 'RGB appearance'));
      methods.forEach(method => addTile(method, method.cls === 'gt' ? 'gt_rgb.mp4' : method.key + '_teacher_rgb.mp4', method.cls === 'gt' ? 'Ground truth' : method.label));
      stage.append(el('div', 'row-title', 'Pointmap · ' + MODE_LABELS[mode]));
      methods.forEach(method => addTile(method, method.key + '_' + mode + '.mp4'));
    } else {
      methods.forEach(method => addTile(method, method.file));
    }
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
    if (saved && saved.playing) start(saved.time);
    return controller;
  }

  function comparisonGallery(mount) {
    const shell = el('div', 'gallery-shell');
    const toolbar = el('div', 'gallery-toolbar');
    const list = el('div', 'case-list');
    const cases = [];
    const filters = segmented([
      { value: 'all', label: 'All cases' },
      { value: 'exvivo', label: 'Ex vivo' },
      { value: 'phantom', label: 'Phantom' }
    ], 'Comparison domain', value => {
      cases.forEach(entry => {
        const hidden = value !== 'all' && entry.item.domain !== value;
        entry.article.hidden = hidden;
        if (hidden) entry.controller.pause();
      });
    });
    toolbar.append(filters);
    const note = el('p', 'gallery-note', '† Following its official setting, SurgSora receives sparse motion cues extracted from ground-truth future video; all other methods use only historical visuals and planned actions.');
    shell.append(toolbar, list, note);
    mount.append(shell);
    CASES.forEach(item => {
      const article = el('article', 'case-block');
      article.dataset.case = item.id;
      article.dataset.domain = item.domain;
      const title = el('h3', 'case-title', 'Case ' + number(item.number) + ' · ' + domain(item) + ' · ' + item.duration.toFixed(1) + ' s');
      const controller = createPlayer(item);
      article.append(title, controller.element);
      list.append(article);
      cases.push({ item, article, controller });
    });
  }

  function ablationGallery(mount) {
    const shell = el('div', 'gallery-shell');
    mount.append(shell);
    [
      { study: 'component', id: 'component-ablation', title: 'Component ablation' },
      { study: 'progression', id: 'stage-refinement', title: 'Stage-wise refinement' }
    ].forEach(group => {
      const section = el('section', 'study-group');
      section.id = group.id;
      const heading = el('h3', 'study-title', group.title);
      heading.id = group.id + '-title';
      section.setAttribute('aria-labelledby', heading.id);
      section.append(heading);
      ABLATIONS.filter(item => item.study === group.study).forEach(item => {
        const article = el('article', 'case-block');
        article.dataset.case = item.id;
        article.dataset.study = item.study;
        const toolbar = el('div', 'case-toolbar');
        const title = el('h4', 'case-title', item.title);
        const modeField = selectField('Geometry view');
        (item.study === 'component' ? ['depth', 'xyz'] : ['normal', 'depth']).forEach(mode => option(modeField.select, mode, MODE_LABELS[mode]));
        toolbar.append(title, modeField.label);
        const playerMount = el('div', 'gallery-player-mount');
        let controller;
        function render(saved) {
          if (controller) controller.dispose();
          controller = createPlayer(item, modeField.select.value, saved);
          playerMount.replaceChildren(controller.element);
        }
        modeField.select.addEventListener('change', () => render(controller.snapshot()));
        article.append(toolbar, playerMount);
        section.append(article);
        render();
      });
      shell.append(section);
    });
    const note = el('p', 'gallery-note', 'All variants use the same frozen RGB teacher and a shared geometry color scale. DA3 provides reference geometry. Component ablation corresponds to main-paper Table 2; stage-wise refinement corresponds to supplementary Table S7 and Fig. S3.');
    shell.append(note);
  }

  function init() {
    const comparison = document.getElementById('comparison-gallery');
    const ablation = document.getElementById('ablation-gallery');
    if (comparison && !comparison.dataset.initialized) { comparison.dataset.initialized = 'true'; comparisonGallery(comparison); }
    if (ablation && !ablation.dataset.initialized) { ablation.dataset.initialized = 'true'; ablationGallery(ablation); }
  }
  function pauseAll() { controllers.forEach(controller => controller.pause()); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseAll(); });
  window.SurgReactGallery = { init, pauseAll };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
