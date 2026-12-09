
history.scrollRestoration = 'manual';const c = window.invitation;
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const date = new Date(c.date);
const formatted = options => date.toLocaleString('en-US', {...options,timeZone:c.timeZone});
const pair = c.shortNames.join(' & ');
document.title = pair + ' · Wedding invitation';
$('#name1').textContent=c.names[0];
$('#name2').textContent=c.names[1];
all('.pair').forEach(el=>el.textContent=pair);
all('.date').forEach(el=>el.textContent=formatted({weekday:'long',month:'long',day:'numeric',year:'numeric'}));
all('.place').forEach(el=>el.textContent=c.venue);
$('#weekday').textContent=formatted({weekday:'long'});
$('#shortdate').textContent=formatted({month:'long',day:'numeric',year:'numeric'});
$('#time').textContent=formatted({hour:'numeric',minute:'2-digit'});
$('#city').textContent=c.location;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(n)=>Math.max(0,Math.min(1,n));
const intro=$('.intro'),stage=$('.stage'), cover=$('.cover');
const layers=['top','bottom','left','right'].map(n=>$('.flap.'+n));
const openDistance=()=>intro.offsetHeight-stage.offsetHeight;
const cardText = $('.card > div');
const seal = $('.seal');
function paint(){
  const p=clamp(-intro.getBoundingClientRect().top/Math.max(1,openDistance()));
  if (p >= .27 && seal.classList.contains('lit')) seal.classList.remove('lit');
  const fold=clamp((p-.07)/.75);
  const side=clamp((p-.22)/.76);
  const transforms=['rotateX('+fold*111+'deg)','rotateX('+(-fold*111)+'deg)','rotateY('+(-side*110)+'deg)','rotateY('+side*110+'deg)'];
  layers.forEach((el,i)=>{
    const progress=i<2?fold:side;
    el.style.transform=reduced.matches?'none':transforms[i];
    el.style.opacity=reduced.matches?1-progress:clamp((1-progress)/.23);
  });
  cardText.style.opacity=clamp((p-.52)/.48);
  seal.style.transform='translate(-50%, -50%) scale('+(1+(reduced.matches?0:p*.45))+')';
  cover.style.opacity=clamp(1-p*4);
  cover.inert=p>.25;
}
let queued=false;
function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;paint()})}}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
addEventListener('load',schedule);
reduced.addEventListener('change',schedule);
let lighting = false;
async function openCard(){
  if(lighting) return;
  lighting = true;
  const startingScroll = window.scrollY;
  const flower = seal.querySelector('.seal-flower');
  const duration = reduced.matches ? 650 : 1850;
  const light = flower.animate([
    {opacity:0, color:'#ffa757', offset:0},
    {opacity:.48, color:'#ffae66', offset:.48},
    {opacity:1, color:'#ffb46b', offset:.85},
    {opacity:1, color:'#ffb46b', offset:1}
  ], {duration, easing:'ease-in-out', fill:'forwards'});
  try {
    await light.finished;
    // Respect a guest who has already started scrolling manually.
    if(Math.abs(window.scrollY-startingScroll)<8){
      seal.classList.add('lit');
      const openingMs = 2000; // 1.6 seconds for the flaps to unfold
const from = window.scrollY;
const to = openDistance();

if (reduced.matches) {
  window.scrollTo({ top: to, behavior: 'instant' });
} else {
  const start = performance.now();

  await new Promise(resolve => {
    function unfold(now) {
      const progress = Math.min((now - start) / openingMs, 1);
      const eased = progress * progress * (3 - 2 * progress);
      window.scrollTo({
        top: from + (to - from) * eased,
        behavior: 'instant'
      });

      if (progress < 1) requestAnimationFrame(unfold);
      else resolve();
    }
    requestAnimationFrame(unfold);
  });
}
    }
  } finally {
    light.cancel();
    lighting = false;
  }
}
$('#open')?.addEventListener('click', openCard);
seal.onclick = openCard;
paint();
window.addEventListener('load', () => {
  window.scrollTo({ top: 0, behavior: 'instant' });

  const openingMs = 1800;
  let openingFrame;

  const autoOpenTimer = window.setTimeout(() => {
    if (window.scrollY > 2) return;

    const from = window.scrollY;
    const to = openDistance();

    if (reduced.matches) {
      window.scrollTo({ top: to, behavior: 'instant' });
      return;
    }

    let startedAt;

    function unfold(now) {
      startedAt ??= now;
      const progress = Math.min((now - startedAt) / openingMs, 1);
      const eased = progress * progress * (3 - 2 * progress);

      window.scrollTo({
        top: from + (to - from) * eased,
        behavior: 'instant'
      });

      if (progress < 1) {
        openingFrame = requestAnimationFrame(unfold);
      }
    }

    openingFrame = requestAnimationFrame(unfold);
  }, 2500);

  seal.addEventListener('click', () => {
    window.clearTimeout(autoOpenTimer);
    cancelAnimationFrame(openingFrame);
  }, { once: true });
}, { once: true });
