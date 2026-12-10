// BONNY & SERIN — Invitation behaviour
// 1. Invitation content
history.scrollRestoration = 'manual';
const c = window.invitation;

// Timing controls (milliseconds)
const cardPauseMs = 6000;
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
all('.pair').forEach(el => { el.textContent = pair; });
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
addEventListener('load', schedule);
reduced.addEventListener('change', schedule);
let opening = false;
let autoOpenTimer;
let venueScrollTimer;
let venueScrollHandled = false;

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

// 4. Automatic movement to the venue
function rollToVenue() {
  fitVenueToScreen();
  const from = window.scrollY;
  const destination = () => {
    const page = document.scrollingElement || document.documentElement;
    const venueTop = window.scrollY + venueSection.getBoundingClientRect().top;
    return Math.max(0, Math.min(venueTop, page.scrollHeight - page.clientHeight));
  };

  if (reduced.matches) {
    window.scrollTo({ top: destination(), behavior: 'instant' });
    return;
  }

  let frame;
  let startedAt;
  const inputEvents = ['wheel', 'touchstart', 'keydown'];

  function stopRoll() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    inputEvents.forEach(type => window.removeEventListener(type, stopRoll));
  }

  function step(now) {
    startedAt ??= now;
    const progress = clamp((now - startedAt) / venueRollMs);
    // A gradual acceleration followed by an equally gradual deceleration.
    const eased = (1 - Math.cos(Math.PI * progress)) / 2;
    if (progress === 1) fitVenueToScreen();
    const top = from + (destination() - from) * eased;

    window.scrollTo({ top, behavior: 'instant' });

    if (progress < 1) {
      frame = requestAnimationFrame(step);
    } else {
      stopRoll();
    }
  }

  inputEvents.forEach(type => window.addEventListener(type, stopRoll, { passive: true }));
  frame = requestAnimationFrame(step);
}


function checkVenueScroll() {
  if (opening || venueScrollHandled || !venueSection) return;

  // The invitation is fully visible at the end of the envelope's scroll range.
  const cardIsFullyOpen = Math.abs(window.scrollY - cardPosition()) <= 10;

  if (!cardIsFullyOpen) {
    // Let guests who scroll away continue browsing at their own pace.
    if (venueScrollTimer !== undefined) {
      window.clearTimeout(venueScrollTimer);
      venueScrollTimer = undefined;
      venueScrollHandled = true;
    }
    return;
  }

  if (venueScrollTimer !== undefined) return;

  venueScrollTimer = window.setTimeout(() => {
    venueScrollTimer = undefined;
    venueScrollHandled = true;

    if (Math.abs(window.scrollY - cardPosition()) <= 10) {
      rollToVenue();
    }
  }, cardPauseMs);
}

addEventListener('scroll', checkVenueScroll, { passive: true });


// 5. Wax seal glow and timed envelope opening
function unfoldEnvelope(duration) {
  const from = window.scrollY;

  if (reduced.matches) {
    window.scrollTo({ top: cardPosition(), behavior: 'instant' });
    paint();
    return Promise.resolve();
  }

  return new Promise(resolve => {
    let startedAt;
    function unfold(now) {
      startedAt ??= now;
      const progress = clamp((now - startedAt) / duration);
      const eased = progress * progress * (3 - 2 * progress);
      // The visible viewport can change while mobile browser bars move.
      const to = cardPosition();
      window.scrollTo({ top: from + (to - from) * eased, behavior: 'instant' });
      if (progress < 1) {
        requestAnimationFrame(unfold);
      } else {
        // Settle on the live card position on the next rendered frame.
        requestAnimationFrame(() => {
          window.scrollTo({ top: cardPosition(), behavior: 'instant' });
          paint();
          resolve();
        });
      }
    }
    requestAnimationFrame(unfold);
  });
}

async function openCard(unfoldMs) {
  window.clearTimeout(autoOpenTimer);
  if (opening || window.scrollY >= cardPosition() - 1) return;

  opening = true;
  const startingScroll = window.scrollY;
  const glow = seal.querySelector('.seal-flower');
  const light = glow?.animate([
    { opacity: 0, offset: 0 },
    { opacity: .55, offset: .52 },
    { opacity: 1, offset: .86 },
    { opacity: 1, offset: 1 }
  ], {
    duration: reduced.matches ? reducedGlowMs : glowMs,
    easing: 'ease-in-out',
    fill: 'forwards'
  });

  try {
    await light?.finished;
    // Respect guests who started unfolding the envelope by scrolling.
    if (Math.abs(window.scrollY - startingScroll) >= 8) return;
    if (light) {
      seal.classList.add('lit');
      light.cancel();
    }
    await unfoldEnvelope(unfoldMs);
  } finally {
    light?.cancel();
    seal.classList.remove('lit');
    opening = false;
    checkVenueScroll();
  }
}

seal.addEventListener('click', () => openCard(manualUnfoldMs));
paint();
window.addEventListener('load', () => {
  window.scrollTo({ top: 0, behavior: 'instant' });
  autoOpenTimer = window.setTimeout(() => {
    if (window.scrollY <= 2) openCard(autoUnfoldMs);
  }, reduced.matches ? reducedAutoOpenDelayMs : autoOpenDelayMs);
}, { once: true });
