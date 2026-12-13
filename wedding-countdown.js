(() => {
  const cardContent = document.querySelector('.card > div');
  const date = window.invitation?.date;
  // Use the same ceremony timestamp as the invitation, including its UTC offset.
  const weddingTime = typeof date === 'string' && /(?:Z|[+-]\d{2}:?\d{2})$/i.test(date)
    ? Date.parse(date)
    : NaN;

  if (!cardContent || !Number.isFinite(weddingTime) ||
      cardContent.querySelector('.forever-countdown')) return;

  const countdown = document.createElement('section');
  countdown.className = 'forever-countdown';
  countdown.setAttribute('aria-labelledby', 'forever-countdown-title');
  countdown.innerHTML = `
    <h2 id="forever-countdown-title">Counting Down to Forever</h2>
    <div class="forever-countdown-grid" role="timer" aria-live="off">
      <div><span data-unit="days"></span><small>Days</small></div>
      <div><span data-unit="hours"></span><small>Hours</small></div>
      <div><span data-unit="minutes"></span><small>Minutes</small></div>
      <div><span data-unit="seconds"></span><small>Seconds</small></div>
    </div>
  `;

  const timer = countdown.querySelector('[role="timer"]');
  const values = [...timer.querySelectorAll('[data-unit]')];

  function update() {
    const seconds = Math.max(0, Math.ceil((weddingTime - Date.now()) / 1000));
    if (!seconds) {
      timer.remove();
      countdown.firstElementChild.textContent = 'Forever Starts Here';
      return;
    }

    const parts = [
      Math.floor(seconds / 86400),
      Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60,
      seconds % 60
    ];
    values.forEach((element, index) => {
      element.textContent = String(parts[index]).padStart(2, '0');
    });

    setTimeout(update, Math.min(1000, Math.max(1, weddingTime - Date.now())));
  }

  update();
  cardContent.append(countdown);
  const card = cardContent.parentElement;
  card.classList.add('has-forever-countdown');
  cardContent.classList.add('countdown-card-content');

  function fitCardContent() {
    const availableHeight = cardContent.clientHeight;
    if (!availableHeight) return;

    const groups = [...cardContent.children].filter(group => group.getClientRects().length);
    const gap = parseFloat(getComputedStyle(cardContent).rowGap) || 0;
    const naturalHeight = groups.reduce((height, group) => height + group.offsetHeight, 0)
      + Math.max(0, groups.length - 1) * gap;
    const scale = naturalHeight > availableHeight ? availableHeight / naturalHeight : 1;

    cardContent.classList.toggle('is-countdown-tight', scale < 1);
    cardContent.style.setProperty('--countdown-content-scale', scale);
  }

  fitCardContent();
  const observer = new ResizeObserver(fitCardContent);
  observer.observe(cardContent);
  [...cardContent.children].forEach(group => observer.observe(group));
})();
