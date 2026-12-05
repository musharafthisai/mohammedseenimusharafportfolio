/* =========================================================
   Racer site — GSAP + ScrollTrigger + SplitText + Lenis
   ========================================================= */
gsap.registerPlugin(ScrollTrigger, SplitText);
document.body.classList.add('is-loading');
// always start at the hero after the intro video (don't restore an old scroll position)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

/* ---------- helpers: generated artwork ---------- */
let uid = 0;
function rand(seed) { // deterministic PRNG
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// Topographic contour lines (the site's signature background)
function drawTopo(svg, seed) {
  const r = rand(seed * 977 + 13);
  const W = 1600, H = 1000;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  let d = '';
  const centers = Array.from({ length: 3 }, () => [r() * W, r() * H]);
  centers.forEach(([cx, cy]) => {
    for (let ring = 1; ring < 9; ring++) {
      const base = ring * 70;
      const pts = [];
      const n = 14;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const rr = base * (0.75 + r() * 0.5);
        pts.push([cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr]);
      }
      // closed catmull-rom → bezier
      d += `M${pts[0][0]},${pts[0][1]}`;
      for (let i = 0; i < n; i++) {
        const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
        const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += `C${c1},${c2},${p2}`;
      }
    }
  });
  svg.innerHTML = `<path d="${d}"/>`;
}

// Racing helmet (side view) with a blob livery
const LIVERIES = [
  { shell: '#d2ff00', blob: '#141414', accent: '#ff4d00', name: 'Season' },
  { shell: '#141414', blob: '#d2ff00', accent: '#ffffff', name: 'Dark Glitter' },
  { shell: '#f4f4ed', blob: '#2a6cff', accent: '#d2ff00', name: 'Porcelain' },
  { shell: '#ff6fb1', blob: '#141414', accent: '#d2ff00', name: 'Discoball' },
  { shell: '#e8e8e8', blob: '#c0c0c0', accent: '#d2ff00', name: 'Chrome' },
  { shell: '#ff7a00', blob: '#1a1a1a', accent: '#ffffff', name: 'Basketball' },
  { shell: '#29d3c2', blob: '#ff3d7f', accent: '#ffe100', name: 'Beachball' },
  { shell: '#202020', blob: '#3a3a3a', accent: '#d2ff00', name: 'Dark Mode' },
];
function helmetSVG(v = 0) {
  const L = LIVERIES[v % LIVERIES.length];
  const r = rand(v * 31 + 7);
  const id = 'hc' + (uid++);
  let blobs = '';
  for (let i = 0; i < 16; i++) {
    const x = 20 + r() * 220, y = 20 + r() * 140, s = 8 + r() * 22;
    blobs += `<path d="M${x},${y} q${s},${-s * 0.6} ${s * 1.6},${s * 0.2} t${-s * 0.4},${s * 1.2} q${-s},${s * 0.4} ${-s * 1.3},${-s * 0.5}z" fill="${L.blob}"/>`;
  }
  return `<svg viewBox="0 0 260 190" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="${id}"><path d="M18 122C14 55 75 14 148 16c66 2 100 52 98 110l-4 30H58c-26 0-38-14-40-34z"/></clipPath>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <g clip-path="url(#${id})">
      <rect width="260" height="190" fill="${L.shell}"/>${blobs}
      <path d="M18 140 L250 132 L250 150 L18 158z" fill="${L.accent}"/>
      <rect width="260" height="190" fill="url(#${id}g)"/>
    </g>
    <path d="M132 78c46-6 88 2 110 24l-3 16c-36-7-74-7-110-1z" fill="#0d0d0d"/>
    <path d="M140 84c36-4 70 2 90 14" stroke="#fff" stroke-opacity=".35" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <rect x="60" y="150" width="170" height="16" rx="5" fill="#0d0d0d"/>
    <text x="70" y="140" font-family="Mona Sans,Arial" font-weight="900" font-size="18" fill="${L.accent}">7</text>
  </svg>`;
}

// Stylised driver bust (placeholder portrait – swap for your own photo)
function faceSVG(hair = '#2a1d14') {
  return `<svg viewBox="0 0 300 400" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="skin" x1="0" x2="1"><stop offset="0" stop-color="#d9a98a"/><stop offset="1" stop-color="#c08a6c"/></linearGradient>
    <pattern id="hood" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#3b3a36"/><path d="M5 20c8-14 22-14 30 0s-22 14-30 0" fill="#8c867a"/></pattern></defs>
    <path d="M10 400c4-70 40-110 140-118 100 8 136 48 140 118z" fill="url(#hood)"/>
    <path d="M118 250h64v50c-20 14-44 14-64 0z" fill="#b98466"/>
    <ellipse cx="150" cy="170" rx="74" ry="96" fill="url(#skin)"/>
    <path d="M74 150c-10-70 40-104 86-100 54 2 82 40 70 100-6-30-20-46-40-50-30 10-70 8-96-4-12 14-18 34-20 54z" fill="${hair}"/>
    <g fill="${hair}">${Array.from({length:18},(_,i)=>`<circle cx="${82+i*8}" cy="${64+Math.sin(i)*10}" r="${10+(i%3)*3}"/>`).join('')}</g>
    <ellipse cx="122" cy="172" rx="9" ry="5" fill="#3a2d24"/><ellipse cx="178" cy="172" rx="9" ry="5" fill="#3a2d24"/>
    <path d="M110 156q12-6 24 0M166 156q12-6 24 0" stroke="${hair}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M150 180l-6 32h12" stroke="#9c6a50" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M128 232q22 12 44 0" stroke="#8a4f40" stroke-width="4" fill="none" stroke-linecap="round"/>
  </svg>`;
}
// Full-face helmet over the bust (revealed by cursor mask)
function heroHelmetSVG() {
  return `<svg viewBox="0 0 300 400" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="hh"><path d="M60 230C40 100 90 40 150 38s112 60 92 192l-6 50H66z"/></clipPath>
    <pattern id="hood2" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#3b3a36"/><path d="M5 20c8-14 22-14 30 0s-22 14-30 0" fill="#8c867a"/></pattern></defs>
    <path d="M10 400c4-70 40-110 140-118 100 8 136 48 140 118z" fill="url(#hood2)"/>
    <g clip-path="url(#hh)"><rect width="300" height="400" fill="#d2ff00"/>
      ${Array.from({length:26},(_,i)=>{const r=rand(i+3);const x=40+r()*220,y=30+r()*260,s=10+r()*26;return `<path d="M${x},${y} q${s},${-s*.6} ${s*1.6},${s*.2} t${-s*.4},${s*1.2} q${-s},${s*.4} ${-s*1.3},${-s*.5}z" fill="#141414"/>`}).join('')}
      <path d="M60 250h190v20H60z" fill="#ff4d00"/></g>
    <path d="M78 150c40-16 104-16 144 0l-6 46c-44-10-88-10-132 0z" fill="#0d0d0d"/>
    <path d="M92 160c30-8 80-8 110 0" stroke="#fff" stroke-opacity=".4" stroke-width="4" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/* ---------- inject artwork ---------- */
document.querySelectorAll('.topo').forEach((s, i) => drawTopo(s, i + 1));
// Hero: base = normal (shirt) photo, cursor-revealed overlay = blazer photo
document.querySelector('.hero__face').innerHTML = '<img src="img/black-shirt.png" alt="Mohammed Seeni Musharaf" draggable="false">';
document.querySelector('.hero__helmet').innerHTML = '<img src="img/blazer.png" alt="" draggable="false">';
document.querySelector('.profile').innerHTML = '<img src="img/walk.png" alt="Mohammed Seeni Musharaf" draggable="false">';
document.querySelectorAll('.helmet-svg').forEach(el => (el.innerHTML = helmetSVG(+el.dataset.variant || 0)));

/* ---------- SOUND: 11s loader BGM + synthesized UI SFX (Web Audio, no extra files) ---------- */
const Sound = (() => {
  const on = true; // sound is always on
  let ctx = null, master = null, noiseBuf = null, bgmStarted = false, lastHover = 0;
  const bgm = new Audio('audio/loader-bgm.mp3');
  bgm.preload = 'auto'; bgm.volume = 1;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      // louder mix: master up, then a compressor/limiter so stacked SFX get punchy without clipping
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.15;
      const makeup = ctx.createGain(); makeup.gain.value = 1.5;
      master = ctx.createGain(); master.gain.value = on ? 1 : 0; master.connect(comp).connect(makeup).connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const ready = () => on && ctx && ctx.state === 'running';

  // short pitched blip (hover / click / pop)
  const BOOST = 2.6; // overall SFX loudness multiplier
  function tone(freq, dur, { type = 'sine', vol = 0.2, to = null, delay = 0 } = {}) {
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    vol = Math.min(0.95, vol * BOOST);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  // filtered-noise sweep (whooshes / air)
  function whoosh(dur, from, to, { vol = 0.25, q = 1.2, delay = 0 } = {}) {
    const t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    vol = Math.min(0.95, vol * BOOST);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + dur + 0.05);
  }
  const fx = {
    hover: () => tone(2200, 0.05, { type: 'triangle', vol: 0.035 }),
    click: () => { tone(900, 0.07, { type: 'square', vol: 0.05, to: 420 }); tone(1800, 0.04, { vol: 0.04, delay: 0.01 }); },
    open: () => { whoosh(0.7, 300, 3200, { vol: 0.22 }); tone(220, 0.5, { vol: 0.07, to: 440 }); },
    close: () => { whoosh(0.55, 3000, 260, { vol: 0.2 }); tone(440, 0.4, { vol: 0.06, to: 200 }); },
    nav: () => { whoosh(0.9, 500, 2600, { vol: 0.18, q: 0.8 }); },
    reveal: () => { whoosh(0.6, 1800, 700, { vol: 0.07, q: 0.7 }); },
    card: () => { tone(110, 0.25, { vol: 0.16, to: 55 }); whoosh(0.18, 1200, 400, { vol: 0.06 }); },
    pop: () => { tone(520, 0.12, { type: 'triangle', vol: 0.09, to: 1040 }); tone(1560, 0.06, { vol: 0.03, delay: 0.03 }); },
    swipe: () => { whoosh(0.45, 900, 3600, { vol: 0.08, q: 1.6 }); },
    shimmer: () => { [1320, 1760, 2640].forEach((f, k) => tone(f, 0.5, { vol: 0.025, delay: k * 0.07 })); },
    rise: () => { whoosh(1.4, 150, 1800, { vol: 0.16, q: 0.7 }); tone(98, 1.2, { vol: 0.1, to: 196 }); },
    drop: () => { tone(160, 0.3, { type: 'triangle', vol: 0.09, to: 80 }); },
    zoom: () => { whoosh(1.6, 200, 5000, { vol: 0.3, q: 0.9 }); tone(60, 1.2, { vol: 0.22, to: 38, delay: 1.45 }); },
  };
  function play(name) {
    if (!ready()) return;
    if (name === 'hover') { const n = performance.now(); if (n - lastHover < 60) return; lastHover = n; }
    fx[name] && fx[name]();
  }
  // BGM: plays once and lasts exactly as long as the loader video. Browsers may block sound until the first tap.
  let wantBgm = false;
  function startBgm() {
    if (bgmStarted) return Promise.resolve();
    wantBgm = true;
    return bgm.play().then(() => { bgmStarted = true; });
  }
  // phones only allow sound on "finger up" / click / key — if the first try was blocked, try again on the next one
  const retryBgm = () => { if (wantBgm && !bgmStarted && !loaderDone) bgm.play().then(() => { bgmStarted = true; }).catch(() => {}); };
  // fade the music out with the loader (used when the visitor taps in early)
  function fadeBgm(sec) { if (bgm.paused) return; gsap.to(bgm, { volume: 0, duration: sec, ease: 'power1.in', onComplete: () => bgm.pause() }); }
  function unlock() { ensure(); }
  let loaderDone = false;
  const markLoaderDone = () => { loaderDone = true; };
  // first user gesture anywhere unlocks audio (and starts the BGM if autoplay was blocked)
  ['pointerdown', 'mousedown', 'click', 'keydown', 'touchstart', 'touchend'].forEach(ev => window.addEventListener(ev, unlock, { passive: true, capture: true }));
  ['touchend', 'click', 'keydown'].forEach(ev => window.addEventListener(ev, retryBgm, { passive: true, capture: true }));
  return { play, startBgm, unlock, fadeBgm, markLoaderDone, bgm };
})();

// UI sfx: hover ticks + click pops on interactive things
document.querySelectorAll('a,button,.pcard,.wrow,.ccard,.skcard,.scard').forEach(el => {
  el.addEventListener('mouseenter', () => Sound.play('hover'));
});
document.addEventListener('click', e => { if (e.target.closest('a,button') && !e.target.closest('.menu-btn')) Sound.play('click'); });

/* ---------- Lenis smooth scroll ---------- */
const lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = a.getAttribute('href');
  if (t.length > 1) { e.preventDefault(); closeMenu(); Sound.play('nav'); lenis.scrollTo(t === '#hero' ? 0 : t, { duration: 1.6 }); }
}));

/* ---------- custom cursor ---------- */
const cursor = document.querySelector('.cursor');
const cx = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
const cy = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
window.addEventListener('mousemove', e => { cx(e.clientX); cy(e.clientY); });
document.querySelectorAll('a,button,.pcard,.wrow,.ccard').forEach(el => {
  el.addEventListener('mouseenter', () => gsap.to(cursor, { scale: 3, duration: 0.4, ease: 'expo.out' }));
  el.addEventListener('mouseleave', () => gsap.to(cursor, { scale: 1, duration: 0.4, ease: 'expo.out' }));
});
const hzSec = document.querySelector('.hz');
hzSec.addEventListener('mouseenter', () => { cursor.classList.add('is-drag'); gsap.to(cursor, { scale: 4.5, duration: .5 }); gsap.to('.cursor__label', { opacity: 1, scale: .25 }); });
hzSec.addEventListener('mouseleave', () => { cursor.classList.remove('is-drag'); gsap.to(cursor, { scale: 1, duration: .5 }); gsap.to('.cursor__label', { opacity: 0 }); });

/* ---------- magnetic buttons ---------- */
document.querySelectorAll('.magnetic').forEach(btn => {
  const xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.75)' });
  const yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.75)' });
  btn.addEventListener('mousemove', e => {
    const r = btn.getBoundingClientRect();
    xTo((e.clientX - r.left - r.width / 2) * 0.35);
    yTo((e.clientY - r.top - r.height / 2) * 0.35);
  });
  btn.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
});

/* ---------- menu ---------- */
const menuTl = gsap.timeline({ paused: true, defaults: { ease: 'expo.inOut' } })
  .set('.menu', { visibility: 'visible', pointerEvents: 'auto' })
  .to('.menu__bg', { clipPath: 'inset(0 0 0% 0)', duration: 1 })
  .from('.menu__links a span', { yPercent: 110, duration: 0.9, stagger: 0.06, ease: 'expo.out' }, '-=0.45')
  .to('.menu__side', { opacity: 1, duration: 0.6 }, '-=0.6');
function closeMenu() { if (document.body.classList.contains('menu-open')) toggleMenu(); }
function toggleMenu() {
  const open = document.body.classList.toggle('menu-open');
  document.querySelector('.header').classList.toggle('is-dark', open);
  Sound.play(open ? 'open' : 'close');
  open ? (menuTl.timeScale(1).play(), lenis.stop()) : (menuTl.timeScale(1.6).reverse(), lenis.start());
}
document.querySelector('.menu-btn').addEventListener('click', toggleMenu);

/* ---------- SplitText setup ---------- */
const splits = [...document.querySelectorAll('.split-chars')].map(el =>
  SplitText.create(el, { type: 'chars', charsClass: 'char', mask: 'chars' }));

/* ---------- LOADER → HERO INTRO ---------- */
const heroSplits = splits.filter(s => s.elements[0].closest('.hero'));
/* Video loader (text loading):
   1. the intro video plays in full; an outlined "MS" fills with lime as the video progresses
   2. near the end a third letter appears → "MSM"
   3. when the video ends (or Skip), the letters turn into windows onto the hero,
      then the dark panel zooms through them into the site */
const loaderEl = document.querySelector('.loader');
const loaderVideo = document.querySelector('.loader__video');
const lsvg = document.querySelector('.loader__svg');
const lmTexts = lsvg.querySelectorAll('.lm-t');
const lmFillRect = lsvg.querySelector('.lm-fillrect');
const lmThird = lsvg.querySelectorAll('.lm-text .lm-m3');
const prog = { p: 1 };
let lmBox = { y: 0, h: 0, cy: innerHeight / 2 };

// hero reveal (paused until the loader finishes; .from() hides the hero right away)
const heroReveal = gsap.timeline({ paused: true })
  .from(heroSplits.flatMap(s => s.chars), { yPercent: 120, rotate: 8, duration: 1.3, stagger: 0.04, ease: 'expo.out' }, 0)
  .from('.hero__stage', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.15)
  .from(['.header', '.scroll-hint', '.hero__meta'], { y: -20, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, 0.45);

function drawFill() {
  lmFillRect.setAttribute('x', 0);
  lmFillRect.setAttribute('width', innerWidth);
  lmFillRect.setAttribute('y', lmBox.y + lmBox.h * (1 - prog.p));
  lmFillRect.setAttribute('height', lmBox.h * prog.p);
}
function layoutLoader() {
  const W = innerWidth, H = innerHeight;
  lsvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  // oversized rects so the panel still covers the screen while it scales
  lsvg.querySelectorAll('.lm-full').forEach(r => {
    r.setAttribute('x', -W); r.setAttribute('y', -H); r.setAttribute('width', W * 3); r.setAttribute('height', H * 3);
  });
  const mask = lsvg.querySelector('#lm-hole');
  mask.setAttribute('x', -W); mask.setAttribute('y', -H); mask.setAttribute('width', W * 3); mask.setAttribute('height', H * 3);
  const fs = Math.max(56, Math.min(W * 0.09, 140));
  lmTexts.forEach(t => { t.setAttribute('x', W / 2); t.setAttribute('y', H / 2 + fs * 0.36); t.setAttribute('font-size', fs); });
  const b = lsvg.querySelector('.lm-outline').getBBox();
  lmBox = { y: b.y, h: b.height, cy: b.y + b.height / 2 };
  drawFill();
}
layoutLoader();
document.fonts && document.fonts.ready.then(layoutLoader);
window.addEventListener('resize', () => { if (!finished) layoutLoader(); });

// third letter starts hidden

// entrance
gsap.timeline()
  .from('.lm-text', { opacity: 0, y: 60, duration: 1.2, ease: 'expo.out', delay: 0.3 })
  .from('.loader__name', { y: 20, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, '<0.2');

let msmShown = false;
function showMSM() {
  if (msmShown) return; msmShown = true;
  gsap.to(lsvg.querySelector('.lm-outline .lm-m3'), { strokeOpacity: 0.9, duration: 0.8, ease: 'power2.out' });
  gsap.to(lsvg.querySelector('.lm-fill .lm-m3'), { fillOpacity: 1, duration: 0.8, ease: 'power2.out' });
}

let finished = false;
function finishLoader() {
  if (finished) return; finished = true;
  showMSM();
  Sound.unlock();
  Sound.markLoaderDone();
  Sound.fadeBgm(2.8);
  gsap.delayedCall(1.2, () => Sound.play('zoom')); // whoosh + boom as the letters zoom into the hero
  gsap.timeline()
    // finish filling the letters
    .to(prog, { p: 1, duration: 0.5, ease: 'power2.out', onUpdate: drawFill })
    // letters become windows: video fades away, dark panel with MSM-shaped holes fades in, hero shows through
    .set(loaderEl, { backgroundColor: 'transparent' })
    .add(() => { window.scrollTo(0, 0); lenis.scrollTo(0, { immediate: true, force: true }); heroReveal.play(); })
    .to(['.loader__name', '.loader__shade'], { opacity: 0, duration: 0.4 }, '<')
    .to('.lm-panel', { opacity: 1, duration: 0.7, ease: 'power2.inOut' }, '<')
    .to(loaderVideo, { opacity: 0, duration: 0.7, ease: 'power2.inOut' }, '<')
    .to('.lm-text', { opacity: 0, duration: 0.6, ease: 'power2.inOut' }, '<')
    // zoom through the letters into the hero
    .to('.lm-panel', { scale: 220, svgOrigin: `${innerWidth / 2} ${lmBox.cy}`, duration: 1.4, ease: 'expo.in' }, '+=0.45')
    .to('.lm-panel', { opacity: 0, duration: 0.3 }, '-=0.3')
    .add(() => { document.body.classList.remove('is-loading'); lenis.start(); }, '-=0.25')
    .add(() => { loaderVideo.pause(); loaderEl.style.display = 'none'; });
}

// lime fill + MSM timing follow the video's progress
function trackVideo() {
  if (finished) return;
  const d = loaderVideo.duration;
  if (d && isFinite(d)) {
    // text stays full (no fill progress)
    drawFill();
    
  }
  requestAnimationFrame(trackVideo);
}
loaderVideo.addEventListener('ended', finishLoader);
loaderVideo.addEventListener('error', finishLoader);
// Start: if the browser allows sound, the intro plays right away with music.
// Otherwise (normal Chrome/Safari block sound until a click) show CLICK TO ENTER — that click unlocks all audio,
// then the video + music start together. Any tap after that skips to the hero.
let gate = false, introStarted = false;
function startIntro() {
  if (introStarted) return; introStarted = true;
  loaderVideo.currentTime = 0;
  loaderVideo.play().then(trackVideo).catch(() => {
    gsap.to(prog, { p: 1, duration: 2.2, ease: 'power2.inOut', onUpdate: drawFill, onComplete: finishLoader });
    gsap.delayedCall(1.2, showMSM);
  });
  gsap.delayedCall(16, finishLoader); // safety net if the video stalls
}
// on phones the button says TAP instead of CLICK
if (matchMedia('(hover: none)').matches) { const b = document.querySelector('.loader__enter-btn'); if (b) b.firstChild.nodeValue = 'TAP TO ENTER '; }
function openGate() { gate = true; loaderEl.classList.add('is-gate'); }
let lastTap = 0;
function onLoaderTap() {
  const now = performance.now(); if (now - lastTap < 450) return; lastTap = now; // one tap = one action
  Sound.unlock();
  if (gate) {
    gate = false; loaderEl.classList.remove('is-gate');
    Sound.startBgm().catch(() => {});
    Sound.play('click');
    startIntro();
    return;
  }
  if (introStarted) finishLoader();
}
loaderEl.addEventListener('mousedown', onLoaderTap);
loaderEl.addEventListener('touchend', e => { e.preventDefault(); onLoaderTap(); }, { passive: false });
window.addEventListener('keydown', e => { if (!finished && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) onLoaderTap(); });
Sound.startBgm().then(startIntro).catch(openGate);
setTimeout(() => { if (!introStarted && !gate) openGate(); }, 3000);

/* ---------- HERO: cursor helmet reveal + parallax ---------- */
const stage = document.querySelector('.hero__stage');
const heroEl = document.querySelector('.hero');
const helmetLayer = document.querySelector('.hero__helmet');
const overlayImg = helmetLayer.querySelector('img');

/* Liquid trail reveal: the cursor leaves a trail of blobs that shrink over time.
   - overlay canvas: blazer photo, kept only where the trail is (destination-in)
   - background canvas: soft grey blobs following the same trail
   An SVG "goo" filter thresholds the blurred blobs into hard liquid edges. */
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="goo"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter></svg>`);
const ovCanvas = document.createElement('canvas');
ovCanvas.className = 'hero__overlay';
helmetLayer.appendChild(ovCanvas);
const bgCanvas = document.createElement('canvas');
bgCanvas.className = 'hero__trail';
heroEl.insertBefore(bgCanvas, heroEl.querySelector('.hero__title'));
const maskCanvas = document.createElement('canvas');
const ov = ovCanvas.getContext('2d'), bg = bgCanvas.getContext('2d'), mk = maskCanvas.getContext('2d');
const DPR = Math.min(devicePixelRatio || 1, 1.5);
const MASK_SCALE = 0.25; // mask drawn small + blurred, then upscaled → cheap & smooth

function sizeCanvases() {
  const s = helmetLayer.getBoundingClientRect();
  ovCanvas.width = Math.round(s.width * DPR); ovCanvas.height = Math.round(s.height * DPR);
  bgCanvas.width = Math.round(heroEl.clientWidth * 0.5); bgCanvas.height = Math.round(heroEl.clientHeight * 0.5);
  maskCanvas.width = Math.round(heroEl.clientWidth * MASK_SCALE); maskCanvas.height = Math.round(heroEl.clientHeight * MASK_SCALE);
}
sizeCanvases();
window.addEventListener('resize', sizeCanvases);

const trail = []; // {x, y, r, life} in hero-local px
let last = null, lastMove = 0;
function addPoint(x, y, speed) {
  if (last) {
    const dx = x - last.x, dy = y - last.y, dist = Math.hypot(dx, dy);
    const steps = Math.min(Math.ceil(dist / 14), 30);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      trail.push({ x: last.x + dx * t, y: last.y + dy * t, r: 45 + Math.random() * 40 + Math.min(speed, 60), life: 1, decay: 0.55 + Math.random() * 0.35 });
    }
    // fast flicks drop horizontal "glitch" slices, like the reference
    if (dist > 70 && Math.random() < 0.5) trail.push({ x, y, r: 0, w: 140 + Math.random() * 220, h: 18 + Math.random() * 26, life: 1, decay: 0.9 });
  }
  last = { x, y };
  if (trail.length > 400) trail.splice(0, trail.length - 400);
}
heroEl.addEventListener('mousemove', e => {
  const h = heroEl.getBoundingClientRect();
  // hero may be scaled by the intro zoom → convert to unscaled hero px
  const k = heroEl.clientWidth / h.width;
  const x = (e.clientX - h.left) * k, y = (e.clientY - h.top) * k;
  const speed = last ? Math.hypot(x - last.x, y - last.y) : 0;
  addPoint(x, y, speed);
  lastMove = performance.now();
  const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
  gsap.to('.hero__name', { x: nx * -30, y: ny * -20, duration: 1.2, ease: 'power3' });
  gsap.to(stage, { x: nx * 20, duration: 1.2, ease: 'power3' });
});
heroEl.addEventListener('mouseleave', () => (last = null));

// autopilot sweep across the face when the pointer is idle (also covers touch devices)
let autoT = 0;
function autopilot(dt) {
  if (performance.now() - lastMove < 2500 || document.body.classList.contains('is-loading')) { autoT = 0; return; }
  autoT += dt / 1000;
  const cycle = autoT % 6; // 1.8s sweep every 6s
  if (cycle > 1.8) { last = null; return; }
  const s = stage.getBoundingClientRect(), h = heroEl.getBoundingClientRect();
  const k = cycle / 1.8;
  const x = s.left - h.left + s.width * (0.22 + 0.56 * k);
  const y = s.top - h.top + s.height * (0.26 + Math.sin(k * Math.PI * 2) * 0.06);
  addPoint(x, y, 25);
}

let heroVisible = true;
ScrollTrigger.create({ trigger: heroEl, start: 'top bottom', end: 'bottom top', onToggle: self => (heroVisible = self.isActive) });

gsap.ticker.add((time, dt) => {
  if (!heroVisible) return;
  autopilot(dt);
  // age the trail
  for (let i = trail.length - 1; i >= 0; i--) {
    trail[i].life -= (dt / 1000) * trail[i].decay;
    if (trail[i].life <= 0) trail.splice(i, 1);
  }
  // 1) mask (hero space, low-res, blurred)
  mk.setTransform(1, 0, 0, 1, 0, 0);
  mk.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
  mk.filter = 'blur(4px)';
  mk.fillStyle = '#000';
  mk.setTransform(MASK_SCALE, 0, 0, MASK_SCALE, 0, 0);
  for (const p of trail) {
    const e = Math.sin(Math.min(p.life, 1) * Math.PI * 0.5); // ease-out shrink
    mk.beginPath();
    if (p.w) mk.rect(p.x - p.w / 2, p.y - (p.h * e) / 2, p.w, p.h * e);
    else mk.arc(p.x, p.y, p.r * e, 0, Math.PI * 2);
    mk.fill();
  }
  mk.filter = 'none';

  // 2) background grey blobs (same trail, bigger, behind the name)
  bg.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  bg.globalCompositeOperation = 'source-over';
  bg.fillStyle = '#e2e2d8';
  bg.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
  bg.globalCompositeOperation = 'destination-in';
  bg.drawImage(maskCanvas, 0, 0, bgCanvas.width, bgCanvas.height);

  // 3) overlay photo, kept only inside the trail (mask mapped into stage space)
  const s = helmetLayer.getBoundingClientRect(), h = heroEl.getBoundingClientRect();
  ov.globalCompositeOperation = 'source-over';
  ov.clearRect(0, 0, ovCanvas.width, ovCanvas.height);
  if (!trail.length || !overlayImg.complete) return;
  ov.drawImage(overlayImg, 0, 0, ovCanvas.width, ovCanvas.height);
  ov.globalCompositeOperation = 'destination-in';
  const sx = ovCanvas.width / s.width, sy = ovCanvas.height / s.height;
  ov.drawImage(maskCanvas, (h.left - s.left) * sx, (h.top - s.top) * sy, h.width * sx, h.height * sy);
});

/* ---------- INTRO: pin → hero zooms into a card, rows slide, signature draws ---------- */
const sigPath = document.querySelector('.intro__sig path');
const sigLen = sigPath.getTotalLength();
gsap.set(sigPath, { strokeDasharray: sigLen, strokeDashoffset: sigLen });
gsap.set('.intro__row--a', { xPercent: -8 });
gsap.set('.intro__row--b', { xPercent: -42 });

const introTl = gsap.timeline({
  defaults: { ease: 'none' },
  scrollTrigger: {
    trigger: '.intro', start: 'top top', end: '+=260%', pin: true, scrub: 1, anticipatePin: 1,
    onUpdate: self => document.querySelector('.header').classList.toggle('is-dark', self.progress > 0.12),
    onLeaveBack: () => document.querySelector('.header').classList.remove('is-dark'),
  },
});
introTl
  // 1. hero shrinks into a centred card and fades to grey
  .to('.intro > .hero', { scale: 0.4, borderRadius: 10, ease: 'power2.inOut', duration: 0.45 }, 0)
  .to('.intro > .hero', { filter: 'grayscale(1) brightness(0.82)', duration: 0.4 }, 0.05)
  .fromTo(['.hero__meta', '.scroll-hint'], { opacity: 1 }, { opacity: 0, duration: 0.1, immediateRender: false }, 0)
  .to('.hero__name .line:first-child', { xPercent: -35, opacity: 0, duration: 0.35 }, 0)
  .to('.hero__name .line:last-child', { xPercent: 35, opacity: 0, duration: 0.35 }, 0)
  .to('.hero .topo', { opacity: 0, duration: 0.3 }, 0)
  // 2. two text rows slide past each other behind the card (whole timeline)
  .to('.intro__row--a', { xPercent: -42, duration: 1 }, 0)
  .to('.intro__row--b', { xPercent: -8, duration: 1 }, 0)
  .to('.intro__msg', { opacity: 1, duration: 0.1 }, 0.25)
  // 3. lime signature writes itself over the card
  .to(sigPath, { strokeDashoffset: 0, ease: 'power1.inOut', duration: 0.4 }, 0.35)
  // 4. card dims & drifts back, badge appears
  .to('.intro > .hero', { scale: 0.34, filter: 'grayscale(1) brightness(0.45)', ease: 'power1.inOut', duration: 0.3 }, 0.65)
  .to('.intro__badge', { opacity: 1, y: -6, duration: 0.15 }, 0.7)
  .to({}, { duration: 0.05 }); // small hold at the end

/* ---------- header theme over dark sections ---------- */
document.querySelectorAll('.manifesto,.exp,.helmets,.footer__panel').forEach(sec => {
  ScrollTrigger.create({
    trigger: sec, start: 'top 40px', end: 'bottom 40px',
    toggleClass: { targets: '.header', className: 'is-dark' },
  });
});

/* ---------- velocity marquees ---------- */
document.querySelectorAll('.marquee').forEach(m => {
  const track = m.querySelector('.marquee__track');
  const dir = +m.dataset.dir || 1;
  const speed = m.classList.contains('logos') ? 0.025 : 0.04; // % per frame-ms unit
  const wrap = gsap.utils.wrap(-50, 0);
  const st = { x: 0, boost: 1, sign: 1 };
  gsap.ticker.add((t, dt) => {
    st.x = wrap(st.x - dir * st.sign * speed * st.boost * dt * 0.06);
    gsap.set(track, { xPercent: st.x });
  });
  ScrollTrigger.create({
    trigger: m, start: 'top bottom', end: 'bottom top',
    onUpdate: self => {
      st.sign = self.direction;
      const v = Math.min(Math.abs(self.getVelocity()) / 250, 8);
      gsap.to(st, { boost: 1 + v, duration: 0.2, overwrite: true, onComplete: () => gsap.to(st, { boost: 1, duration: 1, ease: 'power2.out' }) });
    },
  });
});

/* ---------- manifesto: word-by-word light-up ---------- */
const mSplit = SplitText.create('.manifesto__text', { type: 'words', wordsClass: 'word' });
gsap.fromTo(mSplit.words, { opacity: 0.12, y: 20 }, {
  opacity: 1, y: 0, stagger: 0.08, ease: 'power1.out',
  scrollTrigger: { trigger: '.manifesto', start: 'top 70%', end: 'bottom 70%', scrub: 1 },
});
gsap.from('.laurel', { rotate: -180, scale: 0, scrollTrigger: { trigger: '.manifesto', start: 'top 80%', end: 'top 30%', scrub: 1 } });

/* ---------- horizontal pinned gallery ---------- */
const hzTrack = document.querySelector('.hz__track');
const hzDist = () => hzTrack.scrollWidth - innerWidth;
const hzTween = gsap.to(hzTrack, {
  x: () => -hzDist(), ease: 'none',
  scrollTrigger: { trigger: '.hz', start: 'top top', end: () => '+=' + hzDist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 },
});
gsap.to('.hz__progress i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.hz', start: 'top top', end: () => '+=' + hzDist(), scrub: true } });
document.querySelectorAll('.hz__item').forEach((it, i) => {
  const icon = it.querySelector('.icon');
  const img = icon.querySelector('img');
  // pop in with a spin as it enters from the right
  gsap.fromTo(icon, { scale: 0.2, rotate: i % 2 ? 40 : -40, opacity: 0 }, {
    scale: 1, rotate: 0, opacity: 1, ease: 'back.out(1.6)', duration: 1.2,
    scrollTrigger: { trigger: it, containerAnimation: hzTween, start: 'left 92%', onEnter: () => Sound.play('pop') },
  });
  // gentle idle float, offset per icon
  gsap.to(img, { y: -18, rotate: i % 2 ? 4 : -4, duration: 2 + (i % 3) * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.2 });
  // tilt while the track moves
  gsap.fromTo(icon, { rotateY: -25 }, { rotateY: 25, ease: 'none', scrollTrigger: { trigger: it, containerAnimation: hzTween, start: 'left right', end: 'right left', scrub: true } });
  gsap.to(it, { y: `+=${i % 2 ? -60 : 60}`, ease: 'none', scrollTrigger: { trigger: it, containerAnimation: hzTween, start: 'left right', end: 'right left', scrub: true } });
});
document.querySelectorAll('.hz__quote').forEach(q => {
  const s = SplitText.create(q, { type: 'lines', mask: 'lines' });
  gsap.from(s.lines, { yPercent: 110, stagger: 0.1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: q, containerAnimation: hzTween, start: 'left 80%' } });
});
gsap.from('.hz__big', { rotate: -25, scale: 0.6, ease: 'none', scrollTrigger: { trigger: '.hz__big', containerAnimation: hzTween, start: 'left right', end: 'center center', scrub: true } });

/* ---------- on / off track ---------- */
const ototTl = gsap.timeline({ scrollTrigger: { trigger: '.otot', start: 'top 75%', end: 'center center', scrub: 1 } });
ototTl.from('.otot__img--l', { xPercent: -80, rotate: -15 }, 0)
      .from('.otot__img--r', { xPercent: 80, rotate: 10 }, 0);
document.querySelectorAll('.otot__col').forEach((col, i) => {
  const s = SplitText.create(col.querySelectorAll('h3 span'), { type: 'chars', mask: 'chars' });
  gsap.timeline({ scrollTrigger: { trigger: '.otot', start: 'top 55%' } })
    .from(s.chars, { yPercent: 110, stagger: 0.03, duration: 1, ease: 'expo.out', delay: i * 0.15 })
    .from(col.querySelectorAll('p,.arrow-btn'), { y: 20, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out' }, '-=0.6');
});

/* ---------- projects: pinned horizontal card carousel ---------- */
(() => {
  const pin = document.querySelector('.proj__pin');
  if (!pin) return;
  const track = pin.querySelector('.proj__track');
  const cards = gsap.utils.toArray('.proj__track .pcard');
  const real = cards.filter(c => !c.classList.contains('pcard--end'));
  const bar = pin.querySelector('.proj__progress i');
  const countEl = pin.querySelector('.proj__count b');
  let last = 0;
  const setCount = p => {
    gsap.set(bar, { scaleX: p });
    const i = Math.min(real.length - 1, Math.round(p * (real.length - 1)));
    if (i !== last) { last = i; countEl.textContent = String(i + 1).padStart(2, '0'); Sound.play('card');
      gsap.fromTo(countEl, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4, ease: 'expo.out' }); }
  };

  // inner 3D tilt + cursor-following glow (on the inner layer so it never fights the scroll animation)
  cards.forEach(card => {
    const inner = card.querySelector('.pcard__in');
    gsap.set(inner, { transformPerspective: 900 });
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      inner.style.setProperty('--mx', x * 100 + '%'); inner.style.setProperty('--my', y * 100 + '%');
      gsap.to(inner, { rotateY: (x - 0.5) * 12, rotateX: -(y - 0.5) * 12, duration: 0.6, ease: 'power3' });
    });
    card.addEventListener('mouseleave', () => gsap.to(inner, { rotateX: 0, rotateY: 0, duration: 1, ease: 'elastic.out(1, 0.5)' }));
  });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const slide = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist() * 1.1, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: st => setCount(st.progress) },
    });
    cards.forEach(card => {
      // cards swing in from the right edge: rotated, smaller, dimmed → flat & full as they reach the centre
      gsap.fromTo(card, { rotateY: -28, scale: 0.84, opacity: 0.35, z: -120 },
        { rotateY: 0, scale: 1, opacity: 1, z: 0, ease: 'power2.out',
          scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left 105%', end: 'left 45%', scrub: true } });
      // and lean away as they leave on the left
      gsap.to(card, { rotateY: 16, scale: 0.92, opacity: 0.55, ease: 'power1.in',
        scrollTrigger: { trigger: card, containerAnimation: slide, start: 'right 40%', end: 'right -5%', scrub: true } });
      // ghost word + number parallax inside the card
      const ghost = card.querySelector('.pcard__ghost');
      if (ghost) gsap.fromTo(ghost, { xPercent: 25 }, { xPercent: -35, ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
      const n = card.querySelector('.pcard__n');
      if (n) gsap.fromTo(n, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, ease: 'expo.out',
        scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left 95%', end: 'left 60%', scrub: true } });
    });
    // cards sweep in from below when the section arrives
    gsap.from(cards.map(c => c.querySelector('.pcard__in')), { y: 140, opacity: 0, stagger: 0.08, duration: 1.3, ease: 'expo.out',
      scrollTrigger: { trigger: pin, start: 'top 80%' } });
  });
  mm.add('(max-width: 900px)', () => {
    gsap.from(cards, { x: 120, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: pin, start: 'top 85%' } });
    const onScroll = () => { const max = track.scrollWidth - track.clientWidth; setCount(max > 0 ? track.scrollLeft / max : 0); };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => track.removeEventListener('scroll', onScroll);
  });
})();

/* ---------- experience list + method ---------- */
// stacking cards: each card sticks, the next slides over it, the covered one shrinks & dims
const scards = gsap.utils.toArray('.scard');
scards.forEach((card, i) => {
  gsap.from(card.querySelectorAll('.scard__t, .scard__p, .scard__top'), { y: 50, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 75%' } });
  gsap.fromTo(card.querySelector('.scard__big'), { yPercent: 40 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top top', scrub: true } });
  // soft thud as each card locks into the stack
  if (i > 0) ScrollTrigger.create({ trigger: card, start: () => 'top ' + ((parseFloat(getComputedStyle(card).top) || 0) + 2), onEnter: () => Sound.play('card') });
  const next = scards[i + 1];
  if (!next) return;
  gsap.fromTo(card, { scale: 1, filter: 'brightness(1)' }, {
    scale: 0.9, filter: 'brightness(0.55)', transformOrigin: '50% 0%', ease: 'none',
    scrollTrigger: { trigger: next, start: 'top bottom', end: () => 'top ' + (parseFloat(getComputedStyle(next).top) || 0), scrub: true },
  });
});
// approach: two marquee rows slide in opposite directions with scroll (like the hero intro)
gsap.fromTo('.method__row--a', { xPercent: -4 }, { xPercent: -38, ease: 'none', scrollTrigger: { trigger: '.method', start: 'top bottom', end: 'bottom top', scrub: 1 } });
gsap.fromTo('.method__row--b', { xPercent: -38 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: '.method', start: 'top bottom', end: 'bottom top', scrub: 1 } });
gsap.fromTo('.proj__row--a', { xPercent: -4 }, { xPercent: -40, ease: 'none', scrollTrigger: { trigger: '.proj__marq', start: 'top bottom', end: 'bottom top', scrub: 1 } });
gsap.fromTo('.proj__row--b', { xPercent: -40 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: '.proj__marq', start: 'top bottom', end: 'bottom top', scrub: 1 } });
gsap.from('.proj__meta > *', { opacity: 0, y: 20, stagger: .1, duration: 0.8, scrollTrigger: { trigger: '.proj__marq', start: 'top 85%' } });

gsap.from('.method .mini', { opacity: 0, y: 20, duration: 0.8, scrollTrigger: { trigger: '.method', start: 'top 85%' } });

/* ---------- skills cards ---------- */
// (entrance handled by the skills carousel block at the end of this file)

/* ---------- live websites list ---------- */
gsap.utils.toArray('.wrow').forEach((row, i) => {
  gsap.fromTo(row, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut', scrollTrigger: { trigger: row, start: 'top 92%' } });
  const name = SplitText.create(row.querySelector('.wrow__name'), { type: 'chars', mask: 'chars' });
  gsap.from(name.chars, { yPercent: 110, stagger: 0.02, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 92%' }, delay: 0.3 });
});

/* ---------- education cards + soft skills ---------- */
gsap.from('.edu__card', { y: 80, opacity: 0, rotate: (i) => (i ? 3 : -3), stagger: 0.15, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.edu', start: 'top 85%' } });
gsap.from('.soft__list i', { y: 20, opacity: 0, stagger: 0.05, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '.soft', start: 'top 92%' } });

/* ---------- generic heading char reveals (non-hero) ---------- */
splits.filter(s => !s.elements[0].closest('.hero')).forEach(s => {
  gsap.from(s.chars, {
    yPercent: 115, rotate: 6, stagger: 0.025, duration: 1.1, ease: 'expo.out',
    scrollTrigger: { trigger: s.elements[0], start: 'top 85%', onEnter: () => Sound.play('reveal') },
  });
});
gsap.utils.toArray('.helmets__head p,.partners__head p,.sec-head__p,.otot__kicker,.otot__about').forEach(el =>
  gsap.from(el, { y: 30, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

/* ---------- partners: "Collabs" handwriting draw ---------- */
const ct = document.querySelector('.collabs__text');
gsap.set(ct, { strokeDasharray: 3000, strokeDashoffset: 3000 });
gsap.timeline({ scrollTrigger: { trigger: '.partners', start: 'top 70%', end: 'center center', scrub: 1 } })
  .to(ct, { strokeDashoffset: 0, ease: 'none' })
  .to(ct, { fill: '#d2ff00', duration: 0.3 }, '-=0.15');

/* ---------- socials ---------- */
gsap.to('.socials__icon', { rotate: 360, ease: 'none', scrollTrigger: { trigger: '.socials', start: 'top bottom', end: 'bottom top', scrub: true } });
gsap.from('.ccard', {
  y: 160, rotate: (i) => (i % 2 ? 6 : -6), opacity: 0, stagger: 0.08, ease: 'power3.out',
  scrollTrigger: { trigger: '.contact__grid', start: 'top 95%', end: 'top 55%', scrub: 1 },
});
gsap.from('.socials__sub', { y: 20, opacity: 0, duration: 0.8, scrollTrigger: { trigger: '.socials__sub', start: 'top 90%' } });

/* ---------- footer ---------- */
gsap.from('.footer__panel', { scale: 0.9, borderRadius: 80, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'top 20%', scrub: true } });
const sig = document.querySelector('.signature path');
const len = sig.getTotalLength();
gsap.set(sig, { strokeDasharray: len, strokeDashoffset: len });
const ftSplit = SplitText.create('.footer__title .ft-line > span', { type: 'chars', mask: 'chars' });
gsap.timeline({ scrollTrigger: { trigger: '.footer__panel', start: 'top 60%' } })
  .to(sig, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' })
  .from(ftSplit.chars, { yPercent: 120, stagger: 0.025, duration: 1.1, ease: 'expo.out' }, 0.3)
  .from('.footer__helmet', { yPercent: 60, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.5)
  .from('.footer__col', { y: 30, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out' }, 0.8)
  .from('.footer__cta', { scale: 0, duration: 0.8, ease: 'back.out(1.2)' }, 1);

/* ---------- section SFX (play once as each part animates in) ---------- */
const sfxAt = (trigger, name, start = 'top 75%', extra = {}) => ScrollTrigger.create({ trigger, start, once: true, onEnter: () => Sound.play(name), ...extra });
// intro: whoosh as the hero starts zooming into the card, swish as the rows slide, shimmer when the badge appears
ScrollTrigger.create({ trigger: '.intro', start: 'top top-=40', onEnter: () => Sound.play('nav'), onLeaveBack: () => Sound.play('close') });
ScrollTrigger.create({ trigger: '.intro', start: 'top top-=' + innerHeight * 1.6, onEnter: () => Sound.play('shimmer') });
sfxAt('.manifesto', 'shimmer', 'top 60%');
sfxAt('.hz', 'swipe', 'top 40%');
document.querySelectorAll('.hz__quote').forEach(q => ScrollTrigger.create({ trigger: q, containerAnimation: hzTween, start: 'left 80%', once: true, onEnter: () => Sound.play('reveal') }));
sfxAt('.otot', 'rise', 'top 70%');
sfxAt('.method', 'swipe', 'top 85%');
sfxAt('.proj__marq', 'swipe', 'top 85%');
sfxAt('.skills__grid', 'pop', 'top 85%');
sfxAt('.proj__grid', 'drop', 'top 85%');

document.querySelectorAll('.wrow').forEach(r => sfxAt(r, 'swipe', 'top 92%'));
sfxAt('.edu', 'drop', 'top 85%');
sfxAt('.soft', 'pop', 'top 92%');
sfxAt('.contact__grid', 'swipe', 'top 90%');
sfxAt('.footer__panel', 'rise', 'top 65%');

window.addEventListener('load', () => ScrollTrigger.refresh());

/* ---------- skills carousel: drag / swipe / arrows / progress ---------- */
(() => {
  const vp = document.querySelector('.sk-car__viewport');
  if (!vp) return;
  const cards = [...vp.querySelectorAll('.skcard')];
  const bar = document.querySelector('.sk-car__progress i');
  const countEl = document.querySelector('.sk-car__count b');
  const [prev, next] = document.querySelectorAll('.sk-car__btn');
  const step = () => cards[0].offsetWidth + 16;
  let lastIdx = -1, autoAt = 0;
  function update() {
    const max = vp.scrollWidth - vp.clientWidth;
    const p = max > 0 ? vp.scrollLeft / max : 0;
    gsap.to(bar, { scaleX: Math.max(0.04, p), duration: 0.3, ease: 'power2.out', overwrite: true });
    const idx = Math.min(cards.length - 1, Math.round(vp.scrollLeft / step()));
    if (idx !== lastIdx) { countEl.textContent = String(idx + 1).padStart(2, '0'); if (lastIdx !== -1 && Date.now() - autoAt > 1600) Sound.play('hover'); lastIdx = idx; }
    prev.disabled = vp.scrollLeft < 4; next.disabled = vp.scrollLeft > max - 4;
  }
  vp.addEventListener('scroll', update, { passive: true });
  [prev, next].forEach(b => b.addEventListener('click', () => { vp.scrollBy({ left: step() * +b.dataset.dir, behavior: 'smooth' }); Sound.play('swipe'); }));
  vp.addEventListener('keydown', e => { if (e.key === 'ArrowRight') next.click(); if (e.key === 'ArrowLeft') prev.click(); });
  // mouse drag (touch uses native swipe)
  let down = false, sx = 0, sl = 0, moved = 0;
  vp.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = vp.scrollLeft; });
  window.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
    if (moved > 4) vp.classList.add('is-drag');
    vp.scrollLeft = sl - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!down) return; down = false;
    if (!vp.classList.contains('is-drag')) return;
    vp.classList.remove('is-drag');
    // snap to nearest card after a drag
    vp.scrollTo({ left: Math.round(vp.scrollLeft / step()) * step(), behavior: 'smooth' });
    Sound.play('swipe');
  });
  // autoplay: glide one card every 2.8s, loop to start; pause on hover / drag / touch / off-screen
  let inView = false, hover = false, idleUntil = 0;
  ScrollTrigger.create({ trigger: '.sk-car', start: 'top bottom', end: 'bottom top', onToggle: st => { inView = st.isActive; } });
  const car = document.querySelector('.sk-car');
  car.addEventListener('mouseenter', () => { hover = true; });
  car.addEventListener('mouseleave', () => { hover = false; idleUntil = Date.now() + 1200; });
  const nudge = () => { idleUntil = Date.now() + 5000; };
  vp.addEventListener('pointerdown', nudge); vp.addEventListener('touchstart', nudge, { passive: true }); vp.addEventListener('wheel', nudge, { passive: true });
  [prev, next].forEach(b => b.addEventListener('click', e => { if (e.isTrusted) nudge(); }));
  setInterval(() => {
    if (!inView || hover || down || document.hidden || Date.now() < idleUntil) return;
    const max = vp.scrollWidth - vp.clientWidth;
    autoAt = Date.now();
    const atEnd = vp.scrollLeft > max - 4;
    const to = atEnd ? 0 : Math.min(max, (Math.round(vp.scrollLeft / step()) + 1) * step());
    vp.classList.add('is-drag'); // turn snap off while gsap glides
    gsap.to(vp, { scrollLeft: to, duration: atEnd ? 1.4 : 0.9, ease: atEnd ? 'expo.inOut' : 'power3.inOut', overwrite: true,
      onComplete: () => vp.classList.remove('is-drag') });
    if (atEnd) Sound.play('swipe');
  }, 2800);
  // cards slide in from the right when the section arrives
  gsap.from(cards, { x: 160, opacity: 0, rotate: 4, stagger: 0.07, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.sk-car', start: 'top 85%' } });
  update();
})();
