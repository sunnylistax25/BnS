(() => {
  const artwork = document.querySelector('.card .embossed-art');
  if (!artwork || artwork.querySelector('.wedding-firefly-layer')) return;

  const layer = document.createElement('span');
  layer.className = 'wedding-firefly-layer';
  layer.setAttribute('aria-hidden', 'true');

  const style = document.createElement('style');
  style.textContent = `
    .wedding-firefly-layer {
      position: absolute;
      inset: 0;
      display: block;
      pointer-events: none;
      z-index: 5;
    }

    .wedding-firefly-layer > span {
      position: absolute;
      top: var(--firefly-height, 50%);
      width: 5px;
      height: 5px;
      border: 1px solid #c57c18;
      border-radius: 50%;
      background: #fff5b8;
      box-shadow: 0 0 5px 2px #eeac37, 0 0 12px 3px #d48d3d80;
      opacity: .65;
    }

    @media (prefers-reduced-motion: no-preference) {
      .wedding-firefly-layer > span {
        animation: wedding-firefly-drift var(--duration) ease-in-out var(--delay) infinite;
      }
    }

    @keyframes wedding-firefly-drift {
      0%, 100% { transform: translate(0, 5px); opacity: .27; }
      24% { transform: translate(var(--drift), -10px); opacity: .95; }
      50% { transform: translate(var(--drift), 4px) scale(.75); opacity: .4; }
      75% { transform: translate(0, 11px); opacity: .85; }
    }
  `;
  document.head.append(style);

  const flightPaths = [
    { left: '26%', drift: '17px', duration: '5.5s', delay: '-0.8s' },
    { left: '36%', drift: '-13px', duration: '7s', delay: '-3.2s' },
    { left: '65%', drift: '15px', duration: '6s', delay: '-1.7s' },
    { left: '75%', drift: '-12px', duration: '8s', delay: '-4.5s' }
  ];

  for (const path of flightPaths) {
    const firefly = document.createElement('span');
    firefly.style.left = path.left;
    firefly.style.setProperty('--drift', path.drift);
    firefly.style.setProperty('--duration', path.duration);
    firefly.style.setProperty('--delay', path.delay);
    layer.append(firefly);
  }

  if (getComputedStyle(artwork).position === 'static') {
    artwork.style.position = 'relative';
  }
  artwork.append(layer);
})();
