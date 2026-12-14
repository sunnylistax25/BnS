// BONNY & SERIN — Invitation behaviour
// 1. Invitation content
history.scrollRestoration = 'manual';
const c = window.invitation;

// Timing controls (milliseconds)
const cardPauseMs = 30000;
const venueRollMs = 2400;
const manualUnfoldMs = 2400;
const autoUnfoldMs = 1800;
const glowMs = 1900;
const autoOpenDelayMs = 600;
const reducedGlowMs = 650;
const reducedAutoOpenDelayMs = 1850;

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const date = new Date(c.date);
const formatted = options => date.toLocaleString('en-US', { ...options, timeZone: c.timeZone });
const pair = c.shortNames.join(' & ');
document.title = pair + ' · Wedding invitation';
$('.embossed-art > img').alt = c.names.join(' and ');
all('.pair').forEach(el => {
  el.innerHTML = `
    <span class="groom-name">${c.shortNames[0]}</span>
    <span class="name-ampersand">&amp;</span>
    <span class="bride-name">${c.shortNames[1]}</span>
  `;
});
all('.place').forEach(el => { el.textContent = c.venue; });
const weddingDateParts = {
  weekday: formatted({ weekday: 'long' }),
  month: formatted({ month: 'long' }),
  number: formatted({ day: 'numeric' }),
  year: formatted({ year: 'numeric' }),
  time: 'At ' + formatted({ hour: 'numeric', minute: '2-digit' }).replace(/:00(?=\s|$)/, '')
};
all('.wedding-date').forEach(block => {
  block.dateTime = c.date;
  block.setAttribute('aria-label', formatted({
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit'
  }));
  block.querySelectorAll('[data-date-part]').forEach(part => {
    part.textContent = weddingDateParts[part.dataset.datePart];
  });
});
$('#city').textContent = c.location;

// 2. Scroll-driven envelope animation
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = n => Math.max(0, Math.min(1, n));
const intro = $('.intro');
const stage = $('.stage');
const cover = $('.cover');
const layers = ['top', 'bottom', 'left', 'right'].map(n => $('.flap.' + n));
const openDistance = () => Math.max(0,
  intro.getBoundingClientRect().height - stage.getBoundingClientRect().height
);
const cardPosition = () => window.scrollY + intro.getBoundingClientRect().top + openDistance();
const cardText = $('.card > div');
const seal = $('.seal');
function paint() {
  const remaining = cardPosition() - window.scrollY;
  const p = remaining <= 1 ? 1 : clamp(-intro.getBoundingClientRect().top / Math.max(1, openDistance()));
  const fullyOpen = p >= 1;
  cardText.inert = !fullyOpen;
  const fold = clamp((p - .07) / .75);
  const side = clamp((p - .22) / .76);
  const transforms = [
    'rotateX(' + fold * 111 + 'deg)',
    'rotateX(' + (-fold * 111) + 'deg)',
    'rotateY(' + (-side * 110) + 'deg)',
    'rotateY(' + side * 110 + 'deg)'
  ];

  layers.forEach((el, i) => {
    const progress = i < 2 ? fold : side;
    el.style.transform = reduced.matches ? 'none' : transforms[i];
    el.style.visibility = fullyOpen ? 'hidden' : 'visible';
    el.style.opacity = reduced.matches ? 1 - progress : clamp((1 - progress) / .23);
  });

  cardText.style.opacity = clamp((p - .52) / .48);
  seal.style.transform = 'translate(-50%, -50%) scale(' + (1 + (reduced.matches ? 0 : p * .45)) + ')';
  cover.style.opacity = clamp(1 - p * 4);
  cover.inert = p > .25;
  cover.style.visibility = fullyOpen ? 'hidden' : 'visible';
}
let queued = false;
function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    paint();
  });
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
reduced.addEventListener('change', schedule);

// 3. Responsive venue fit
const venueSection = $('.ceremony');
const venueArch = venueSection?.querySelector('.arch');
let venueFrame;
let fitFrame;

function fitVenueToScreen() {
  if (!venueFrame) return;

  const page = document.scrollingElement || document.documentElement;
  const layoutHeight = page.clientHeight || window.innerHeight;
  const viewport = window.visualViewport;
  // Keep browser zoom available for guests. Only fit at the normal page scale.
  const visibleHeight = viewport && Math.abs(viewport.scale - 1) < 0.01
    ? Math.min(layoutHeight, viewport.height)
    : layoutHeight;
  const style = getComputedStyle(venueSection);
  const paddingTop = parseFloat(style.paddingTop) || 0;
  const paddingBottom = parseFloat(style.paddingBottom) || 0;
  const available = Math.max(1, visibleHeight - paddingTop - paddingBottom);
  const naturalHeight = venueArch.offsetHeight;

  if (!naturalHeight) return;

  const scale = Math.min(1, available / naturalHeight);
  const scaledHeight = naturalHeight * scale;

  venueSection.style.setProperty('--venue-layout-height', layoutHeight + 'px');
  venueArch.style.setProperty('--venue-scale', scale);
  venueFrame.style.height = Math.ceil(scaledHeight) + 'px';
  venueFrame.style.marginTop = Math.max(0, (available - scaledHeight) / 2) + 'px';
}

function scheduleVenueFit() {
  if (fitFrame !== undefined) return;
  fitFrame = requestAnimationFrame(() => {
    fitFrame = undefined;
    fitVenueToScreen();
  });
}

if (venueArch) {
  venueFrame = document.createElement('div');
  venueFrame.className = 'venue-fit-frame';
  venueArch.before(venueFrame);
  venueFrame.append(venueArch);

  fitVenueToScreen();
  window.addEventListener('resize', scheduleVenueFit);
  window.addEventListener('load', scheduleVenueFit);
  window.visualViewport?.addEventListener('resize', scheduleVenueFit);
  document.fonts?.ready.then(scheduleVenueFit);

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(scheduleVenueFit).observe(venueArch);
  }
}

// 4. Invitation progress controls and pausable playback
const glow = seal.querySelector('.seal-flower');
const controls = document.createElement('nav');
controls.className = 'inv-progress';
controls.setAttribute('aria-label', 'Invitation playback and navigation');
controls.innerHTML = `
  <div class="inv-progress-track" role="group" aria-label="Invitation pages">
    <button type="button" class="inv-step" data-page="0" aria-label="Page 1: Envelope"><span></span></button>
    <button type="button" class="inv-step" data-page="1" aria-label="Page 2: Invitation"><span></span></button>
    <button type="button" class="inv-step" data-page="2" aria-label="Page 3: Wedding details"><span></span></button>
  </div>
  <button type="button" class="inv-play" aria-label="Pause automatic playback">
    <svg viewBox="0 0 20 20" aria-hidden="true"><path class="inv-pause-icon" d="M7 4.5v11M13 4.5v11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path class="inv-play-icon" d="M7 4.5 15 10 7 15.5Z" fill="currentColor"/><path class="inv-replay-icon" d="M4 6v5h5M4.5 10a6 6 0 1 1 1.4 4.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>
  <button type="button" class="inv-next" aria-label="Go to the next page">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 6 7 7 7-7M5 12l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
  </button>
`;
document.body.append(controls);

const steps = [...controls.querySelectorAll('.inv-step')];
const playButton = controls.querySelector('.inv-play');
const nextButton = controls.querySelector('.inv-next');

function venueDestination() {
  const page = document.scrollingElement || document.documentElement;
  const venueTop = window.scrollY + venueSection.getBoundingClientRect().top;
  return Math.max(0, Math.min(venueTop, page.scrollHeight - page.clientHeight));
}

function pageDestination(index) {
  return index === 0 ? 0 : index === 1 ? cardPosition() : venueDestination();
}

function currentPage() {
  const y = window.scrollY;
  const cardY = cardPosition();
  const venueY = venueDestination();
  if (venueY > cardY && y >= venueY - 8) return 2;
  if (y >= cardY - 10) return 1;
  return 0;
}

const waitDuration = () => reduced.matches ? reducedAutoOpenDelayMs : autoOpenDelayMs;
const glowDuration = () => reduced.matches ? reducedGlowMs : glowMs;
const motionDuration = ms => reduced.matches ? 0 : ms;

let phase = { name: 'cover-wait', elapsed: 0, duration: waitDuration(), from: 0 };
let playing = true;
let ready = false;
let frameId = null;
let lastTime = null;
let interacted = false;

function setPhase(name, duration = 0, extra = {}) {
  phase = { name, elapsed: 0, duration, from: window.scrollY, ...extra };
}

function clearGlow() {
  if (glow) glow.style.opacity = '';
  seal.classList.remove('lit');
}

function scrollImmediately(top) {
  window.scrollTo({ top, behavior: 'instant' });
}

function renderControls() {
  const active = currentPage();
  controls.hidden = active === 0;
  if (active === 0) return;

  let progress = 0;

  if (active === 1) {
    const total = Math.max(1, cardPauseMs + motionDuration(venueRollMs));
    if (phase.name === 'card-wait') progress = phase.elapsed / total;
    else if (phase.name === 'roll') progress = (cardPauseMs + phase.elapsed) / total;
    else if (phase.name === 'seek') progress = clamp(phase.elapsed / Math.max(1, phase.duration));
    else progress = clamp((window.scrollY - cardPosition()) / Math.max(1, venueDestination() - cardPosition()));
  } else progress = 1;

  steps.forEach((button, i) => {
    button.classList.toggle('is-current', i === active);
    button.classList.toggle('is-complete', i < active || (i === 2 && active === 2));
    button.style.setProperty('--inv-fill', (i < active ? 1 : i === active ? clamp(progress) : 0) * 100 + '%');
    if (i === active) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });

  const replay = active === 2 && !playing && ['complete', 'manual'].includes(phase.name);
  controls.dataset.playback = playing ? 'playing' : replay ? 'replay' : 'paused';
  playButton.setAttribute('aria-label', playing ? 'Pause automatic playback' : replay ? 'Replay invitation' : 'Resume automatic playback');
  nextButton.hidden = false;
  nextButton.setAttribute('aria-label', active === 2 ? 'Go to previous page' : 'Go to next page');
  controls.classList.toggle('is-final', active === 2);
}

function stopPlayback() {
  playing = false;
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = null;
  lastTime = null;
  renderControls();
}

function requestTick() {
  if (ready && playing && frameId === null) frameId = requestAnimationFrame(tick);
}

function startPlayback() {
  playing = true;
  lastTime = null;
  renderControls();
  requestTick();
}

function advancePhase() {
  switch (phase.name) {
    case 'cover-wait':
      setPhase('glow', glowDuration(), { unfoldMs: autoUnfoldMs });
      break;
    case 'glow':
      if (glow) glow.style.opacity = '1';
      seal.classList.add('lit');
      setPhase('unfold', motionDuration(phase.unfoldMs ?? autoUnfoldMs));
      break;
    case 'unfold':
      scrollImmediately(cardPosition());
      clearGlow();
      setPhase('card-wait', cardPauseMs);
      break;
    case 'card-wait':
      fitVenueToScreen();
      setPhase('roll', motionDuration(venueRollMs));
      break;
    case 'roll':
      fitVenueToScreen();
      scrollImmediately(venueDestination());
      setPhase('complete');
      stopPlayback();
      break;
    case 'seek': {
      const targetPage = phase.targetPage;
      const resume = phase.resume;
      if (targetPage === 2) fitVenueToScreen();
      scrollImmediately(pageDestination(targetPage));
      clearGlow();
      if (targetPage === 2) {
        setPhase('complete');
        stopPlayback();
      } else if (resume) {
        setPhase(targetPage === 0 ? 'cover-wait' : 'card-wait', targetPage === 0 ? waitDuration() : cardPauseMs);
      } else {
        setPhase('manual');
        stopPlayback();
      }
      break;
    }
  }
}

function tick(now) {
  frameId = null;
  if (!playing) return;
  const delta = lastTime === null ? 0 : Math.min(100, Math.max(0, now - lastTime));
  lastTime = now;
  phase.elapsed = Math.min(phase.duration, phase.elapsed + delta);
  const p = phase.duration ? clamp(phase.elapsed / phase.duration) : 1;

  if (phase.name === 'glow' && glow) {
    // Match the original gradual wax-seal illumination.
    const eased = p * p * (3 - 2 * p);
    const opacity = eased < .52 ? .55 * eased / .52 :
      eased < .86 ? .55 + .45 * (eased - .52) / .34 : 1;
    glow.style.opacity = String(opacity);
  }

  if (phase.name === 'unfold' || phase.name === 'roll' || phase.name === 'seek') {
    const destination = phase.name === 'unfold' ? cardPosition() :
      phase.name === 'roll' ? venueDestination() : pageDestination(phase.targetPage);
    const eased = phase.name === 'unfold' ? p * p * (3 - 2 * p) : (1 - Math.cos(Math.PI * p)) / 2;
    scrollImmediately(phase.from + (destination - phase.from) * eased);
    paint();
  }

  if (p >= 1) advancePhase();
  renderControls();
  requestTick();
}

function seekPage(index, resume = playing) {
  interacted = true;
  ready = true;
  if (index === 2) fitVenueToScreen();
  clearGlow();
  setPhase('seek', motionDuration(index === 1 ? manualUnfoldMs : venueRollMs),
    { targetPage: index, resume });
  startPlayback();
}

function resumeFromScroll() {
  const active = currentPage();
  if (active === 2 && ['complete', 'manual'].includes(phase.name)) {
    seekPage(1, true);
    return;
  }

  if (phase.name === 'manual' || phase.name === 'complete') {
    if (active === 0) {
      if (window.scrollY <= 2) setPhase('cover-wait', waitDuration());
      else setPhase('unfold', motionDuration(autoUnfoldMs));
    } else if (Math.abs(window.scrollY - cardPosition()) <= 10) {
      setPhase('card-wait', cardPauseMs);
    } else {
      setPhase('roll', motionDuration(venueRollMs));
    }
  }
  startPlayback();
}

playButton.addEventListener('click', () => {
  interacted = true;
  ready = true;
  if (playing) stopPlayback();
  else resumeFromScroll();
});

steps.forEach((button, index) => button.addEventListener('click', () => seekPage(index, false)));
nextButton.addEventListener('click', () => {
  const active = currentPage();

  if (active === 2) {
    seekPage(1, false);
  } else {
    seekPage(active + 1, playing);
  }
});

seal.addEventListener('click', () => {
  if (currentPage() !== 0) return;
  interacted = true;
  ready = true;
  if (phase.name === 'glow' || phase.name === 'unfold') {
    startPlayback();
    return;
  }
  setPhase('glow', glowDuration(), { unfoldMs: manualUnfoldMs });
  startPlayback();
});

function manualNavigation(event) {
  if (event.target?.closest?.('.inv-progress')) return;
  if (event.type === 'wheel' && event.ctrlKey) return;
  if (event.type === 'keydown' && !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) return;
  interacted = true;
  clearGlow();
  setPhase('manual');
  stopPlayback();
}

['wheel', 'touchmove', 'keydown'].forEach(type =>
  window.addEventListener(type, manualNavigation, { passive: true })
);

window.addEventListener('scroll', renderControls, { passive: true });
window.addEventListener('resize', renderControls);
window.visualViewport?.addEventListener('resize', renderControls);

function waitForImage(image) {
  if (typeof image.decode === 'function') return image.decode();
  return new Promise((resolve, reject) => {
    if (image.complete) {
      if (image.naturalWidth) resolve();
      else reject(new Error('Envelope image failed to load'));
      return;
    }
    image.addEventListener('load', resolve, { once: true });
    image.addEventListener('error', reject, { once: true });
  });
}

// Every visible cover layer must be ready before the first envelope frame.
async function initializePlayback() {
  try {
    await Promise.all(all('.envelope img, .seal > img').map(waitForImage));
  } catch {
    // Guests can still read the invitation when a cover image is unavailable.
    intro.setAttribute('data-envelope-unavailable', '');
    setPhase('manual');
    stopPlayback();
  }

  ready = true;
  if (!interacted && playing) {
    scrollImmediately(0);
    setPhase('cover-wait', waitDuration());
  }
  paint();
  stage.removeAttribute('data-envelope-loading');
  renderControls();
  requestTick();
}

initializePlayback();
