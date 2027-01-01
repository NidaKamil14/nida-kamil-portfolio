(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const showButterflies = document.currentScript.hasAttribute('data-butterflies');
  const colors = [
    ['#fff0e8', '#e9a9a4', '#bd7778', '#b77c79'],
    ['#fff1ce', '#edc378', '#c08443', '#ad763e'],
    ['#f4eafe', '#cbb1e0', '#997bba', '#9278ae'],
    ['#e4f5f7', '#9fccd9', '#6b9eb4', '#668fa7'],
    ['#f2f6df', '#cada9c', '#8f9e67', '#7f8d62'],
    ['#fff0da', '#eab093', '#ca876e', '#b37b66'],
  ];
  const random = (min, max) => min + Math.random() * (max - min);
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  const at = ({ x, y }) => 'translate3d(' + x + 'px, ' + y + 'px, 0)';

  document.body.classList.add('has-sky-decorations');

  const butterflyTemplate = document.createElement('template');
  butterflyTemplate.innerHTML = `
    <svg viewBox="0 0 120 110" aria-hidden="true">
      <defs>
        <linearGradient x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="var(--wing-highlight)"/>
          <stop offset=".5" stop-color="var(--wing-mid)"/>
          <stop offset="1" stop-color="var(--wing-color)"/>
        </linearGradient>
      </defs>
      <g class="butterfly-wings">
        <g class="butterfly-wing-panels" stroke="var(--wing-outline)">
          <path d="M57 51 C42 8 2 1 5 32 C7 51 29 61 57 60Z"/>
          <path d="M57 57 C24 43 12 70 29 91 C42 104 53 79 59 61Z"/>
          <g transform="translate(120 0) scale(-1 1)">
            <path d="M57 51 C42 8 2 1 5 32 C7 51 29 61 57 60Z"/>
            <path d="M57 57 C24 43 12 70 29 91 C42 104 53 79 59 61Z"/>
          </g>
        </g>
        <g fill="none" stroke="#fff4e7" stroke-width="1.3">
          <path d="M57 52 Q30 24 12 24"/>
          <path d="M57 58 Q31 60 29 85"/>
          <path d="M63 52 Q90 24 108 24"/>
          <path d="M63 58 Q89 60 91 85"/>
        </g>
      </g>
      <ellipse cx="60" cy="57" rx="2.8" ry="15" fill="#704b43"/>
      <circle cx="60" cy="42" r="3.5" fill="#704b43"/>
      <path d="M59 41 Q48 23 43 29 M61 41 Q72 23 77 29"
        fill="none" stroke="#704b43" stroke-width="1.3" stroke-linecap="round"/>
    </svg>`;
  let butterflyCount = 0;

  function createButterfly(colorIndex) {
    const flight = document.createElement('span');
    const artwork = butterflyTemplate.content.cloneNode(true);
    const gradientId = 'butterfly-wing-' + butterflyCount++;
    const [highlight, mid, color, outline] = colors[colorIndex % colors.length];
    flight.className = 'butterfly-flight';
    flight.style.setProperty('--wing-highlight', highlight);
    flight.style.setProperty('--wing-mid', mid);
    flight.style.setProperty('--wing-color', color);
    flight.style.setProperty('--wing-outline', outline);
    flight.style.setProperty('--butterfly-size', random(28, 39) + 'px');
    flight.style.setProperty('--wing-speed', random(0.98, 1.45) + 's');
    artwork.querySelector('linearGradient').id = gradientId;
    artwork.querySelector('.butterfly-wing-panels').setAttribute('fill', 'url(#' + gradientId + ')');
    flight.append(artwork);
    return flight;
  }

  function createBalloon() {
    const balloon = document.createElement('img');
    balloon.className = 'balloon-flight';
    balloon.alt = '';
    balloon.width = 1536;
    balloon.height = 1024;
    balloon.src = 'images/hot-balloon.png';
    balloon.decoding = 'async';
    balloon.style.setProperty('--balloon-size', random(74, 122) + 'px');
    return balloon;
  }

  function createSky(className, count, create, flight) {
    const layer = document.createElement('div');
    layer.className = 'page-sky ' + className;
    layer.setAttribute('aria-hidden', 'true');
    const decorations = Array.from({ length: count }, (_, index) => {
      const element = create(index);
      layer.append(element);
      return { element, animation: null };
    });
    document.body.append(layer);
    return { layer, decorations, flight };
  }

  const skies = [createSky('balloon-sky', 10, createBalloon, {
    edgeInset: 0.075, rightSpace: 130, bottomSpace: 88,
    sideways: 90, up: 155, down: 85, millisecondsPerPixel: [105, 155], duration: [9000, 27000],
  })];
  if (showButterflies) {
    skies.push(createSky('butterfly-sky', 11, createButterfly, {
      edgeInset: 0.29, rightSpace: 45, bottomSpace: 43,
      sideways: 185, up: 200, down: 170, millisecondsPerPixel: [54, 78], duration: [5400, 15800],
    }));
  }

  let width = 0;
  let height = 0;
  let refreshFrame = 0;

  function flyToNextSpot(decoration, start, flight) {
    const right = width - flight.rightSpace;
    const bottom = height - flight.bottomSpace;
    const end = {
      x: clamp(start.x + random(-flight.sideways, flight.sideways), 7, right),
      y: clamp(start.y + random(-flight.up, flight.down), 8, bottom),
    };
    const middle = {
      x: clamp((start.x + end.x) / 2 + random(-30, 30), 7, right),
      y: clamp((start.y + end.y) / 2 - random(9, 34), 8, bottom),
    };
    decoration.element.style.transform = at(end);
    const distance = Math.hypot(end.x - start.x, end.y - start.y);
    const animation = decoration.element.animate([
      { transform: at(start) },
      { transform: at(middle) },
      { transform: at(end) },
    ], {
      duration: clamp(distance * random(...flight.millisecondsPerPixel), ...flight.duration),
      easing: 'ease-in-out',
    });
    decoration.animation = animation;
    animation.addEventListener('finish', () => {
      if (decoration.animation === animation && !reducedMotion.matches) flyToNextSpot(decoration, end, flight);
    }, { once: true });
  }

  function refreshSky() {
    refreshFrame = 0;
    const { clientWidth: nextWidth, clientHeight: nextHeight } = skies[0].layer;
    if (nextWidth === width && nextHeight === height) return;

    width = nextWidth;
    height = nextHeight;
    skies.forEach(({ decorations, flight }) => {
      decorations.forEach((decoration, index) => {
        decoration.animation?.cancel();
        decoration.animation = null;
        const inset = random(0.02, flight.edgeInset);
        const space = width - flight.rightSpace;
        const position = {
          x: clamp(space * (index % 2 === 0 ? inset : 1 - inset), 7, space),
          y: clamp(height * (index + random(0.25, 0.85)) / decorations.length, 8, height - flight.bottomSpace),
        };
        decoration.element.style.transform = at(position);
        if (!reducedMotion.matches) flyToNextSpot(decoration, position, flight);
      });
    });
  }

  function scheduleRefresh() {
    if (!refreshFrame) refreshFrame = requestAnimationFrame(refreshSky);
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(scheduleRefresh).observe(skies[0].layer);
  } else {
    window.addEventListener('resize', scheduleRefresh);
  }
  refreshSky();
  reducedMotion.addEventListener('change', () => {
    width = 0;
    refreshSky();
  });

  if (!showButterflies) return;

  const follower = createButterfly(0);
  follower.classList.add('butterfly-follower');
  follower.setAttribute('aria-hidden', 'true');
  follower.hidden = true;
  document.body.append(follower);

  let current;
  let target;
  let cursor;
  let followFrame = 0;
  let previousTime = 0;

  function followCursor(time) {
    followFrame = 0;
    const elapsed = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 1 / 60;
    previousTime = time;
    const dx = target.x - current.x;
    const dy = target.y - current.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 0.75) return;

    const fraction = Math.min(1 - Math.exp(-5 * elapsed), 170 * elapsed / distance);
    current = { x: current.x + dx * fraction, y: current.y + dy * fraction };
    follower.style.transform = at(current);
    followFrame = requestAnimationFrame(followCursor);
  }

  function hideFollower() {
    cancelAnimationFrame(followFrame);
    followFrame = 0;
    previousTime = 0;
    cursor = null;
    follower.hidden = true;
  }

  document.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches || (event.pointerType !== 'mouse' && event.pointerType !== 'pen')) return;

    const direction = cursor && event.clientX < cursor.x ? 1 : -1;
    cursor = { x: event.clientX, y: event.clientY };
    target = {
      x: clamp(cursor.x + direction * 32, 5, window.innerWidth - 45),
      y: clamp(cursor.y + 16, 5, window.innerHeight - 43),
    };
    if (follower.hidden) {
      current = target;
      follower.style.transform = at(current);
      follower.hidden = false;
    }
    if (!followFrame) {
      previousTime = 0;
      followFrame = requestAnimationFrame(followCursor);
    }
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', hideFollower);
  window.addEventListener('blur', hideFollower);
  reducedMotion.addEventListener('change', hideFollower);
})();
