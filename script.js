(() => {
  const film = document.querySelector('.film');
  const video = document.querySelector('.film-video');
  const copies = [...document.querySelectorAll('.film-copy')];
  const bar = document.querySelector('.film-progress span');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fullBleedStatic = document.body.classList.contains('fullbleed-static');
  let frame = 0;
  let lastCopy = -1;
  let targetProgress = 0;
  let displayedProgress = 0;
  let lastSeek = 0;

  function readScroll() {
    if (!film) return;
    const rect = film.getBoundingClientRect();
    const travel = Math.max(1, film.offsetHeight - innerHeight);
    targetProgress = Math.min(1, Math.max(0, -rect.top / travel));
    if (!frame) frame = requestAnimationFrame(animate);
  }

  function animate() {
    const distance = targetProgress - displayedProgress;
    displayedProgress += distance * .13;
    if (Math.abs(distance) < .0015) displayedProgress = targetProgress;
    if (!reduced.matches && video.duration && Number.isFinite(video.duration) && video.readyState >= 2) {
      const time = Math.min(video.duration - .03, Math.max(0, displayedProgress * video.duration));
      const now = performance.now();
      if (!video.seeking && now - lastSeek > 75 && Math.abs(video.currentTime - time) > .07) {
        try { video.currentTime = time; lastSeek = now; } catch {}
      }
    }
    const p = displayedProgress;
    if (bar) bar.style.transform = `scaleX(${p})`;
    const idx = copies.findIndex(el => p >= Number(el.dataset.from) && (p < Number(el.dataset.to) || Number(el.dataset.to) === 1));
    if (idx !== lastCopy && idx >= 0) {
      copies.forEach((el, i) => el.classList.toggle('active', i === idx));
      lastCopy = idx;
    }
    if (Math.abs(targetProgress - displayedProgress) >= .0015) frame = requestAnimationFrame(animate);
    else frame = 0;
  }
  function onScroll() { readScroll(); }
  if (fullBleedStatic) {
    if (!reduced.matches) { video.autoplay = true; video.loop = true; video.play().catch(() => {}); }
    copies.slice(1).forEach(el => el.classList.remove('active'));
    if (copies[0]) copies[0].classList.add('active');
  } else {
    video.addEventListener('loadedmetadata', readScroll);
    video.addEventListener('canplay', readScroll);
    video.addEventListener('seeked', () => {
      const wanted = displayedProgress * (video.duration || 0);
      if (Math.abs(targetProgress - displayedProgress) > .0015 || Math.abs(wanted - video.currentTime) > .07) {
        if (!frame) frame = requestAnimationFrame(animate);
      }
    });
    addEventListener('scroll', onScroll, {passive:true});
    addEventListener('resize', onScroll);
    reduced.addEventListener?.('change', onScroll);
    readScroll();
  }

  const header = document.querySelector('.topbar');
  const updateHeader = () => header.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', updateHeader, {passive:true}); updateHeader();
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.topbar nav');
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'Fechar' : 'Menu';
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); menuButton.setAttribute('aria-expanded','false'); menuButton.textContent='Menu';
  }));
  if ('IntersectionObserver' in window && !reduced.matches) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target);}}), {rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  } else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('seen'));
  const cinemaPhotos = document.querySelectorAll('.cinema-photo--running,.cinema-photo--coaching');
  if ('IntersectionObserver' in window && !reduced.matches) {
    const photoObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.classList.toggle('is-highlighted', entry.isIntersecting);
    }), {threshold:.36,rootMargin:'-7% 0px -7% 0px'});
    cinemaPhotos.forEach(photo => photoObserver.observe(photo));
  }  document.querySelector('#year').textContent = new Date().getFullYear();
  const message = 'Ol\u00E1 M\u00F4nica! Estou entrando em contato pelo site e quero informa\u00E7\u00F5es, aguardo teu retorno!';
  document.querySelectorAll('[data-whatsapp]').forEach(link => {
    link.href = `https://wa.me/5554920003173?text=${encodeURIComponent(message)}`;
    link.target = '_blank';
    link.rel = 'noopener';
  });

  // Adia o download até os vídeos estarem próximos da tela e pausa os que saem dela.
  const loadVideo = source => {
    if (source.src) return;
    source.src = source.dataset.src;
    source.removeAttribute('data-src');
    source.closest('video')?.load();
  };
  if ('IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      const v = entry.target;
      if (entry.isIntersecting) {
        const source = v.querySelector('source[data-src]');
        if (source) loadVideo(source);
        if (!reduced.matches && v.querySelector('source')?.src) v.play().catch(() => {});
      } else v.pause();
    }), {rootMargin:'320px 0px',threshold:.01});
    document.querySelectorAll('.cinema-video,.film-video,.method-video').forEach(v => videoObserver.observe(v));
  } else {
    document.querySelectorAll('video source[data-src]').forEach(loadVideo);
  }
})();
