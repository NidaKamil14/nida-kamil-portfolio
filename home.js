const navigationLinks = document.querySelectorAll('.site-header nav a');

function markCurrentLocation() {
  const fragment = window.location.hash;
  const current = [...navigationLinks].find(link => link.getAttribute('href') === fragment) ?? navigationLinks[0];

  for (const link of navigationLinks) {
    if (link === current) {
      link.setAttribute('aria-current', fragment && fragment !== '#home' ? 'location' : 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

markCurrentLocation();
window.addEventListener('hashchange', markCurrentLocation);

function typeGreeting() {
  const heading = document.getElementById('intro-title');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  const lines = [...heading.querySelectorAll('.intro-title-line')].map((line) => {
    const text = line.textContent;
    const visual = document.createElement('span');
    visual.className = 'intro-typed-line';
    visual.setAttribute('aria-hidden', 'true');
    line.append(visual);
    return { text, visual };
  });

  heading.classList.add('is-typing');
  let lineIndex = 0;
  let letterCount = 0;

  function typeLetter() {
    if (reducedMotion.matches || lineIndex === lines.length) {
      heading.classList.remove('is-typing');
      lines.forEach(({ visual }) => visual.remove());
      return;
    }

    const { text, visual } = lines[lineIndex];
    letterCount += 1;
    visual.classList.add('has-caret');
    visual.textContent = text.slice(0, letterCount);

    if (letterCount === text.length) {
      lineIndex += 1;
      letterCount = 0;
      window.setTimeout(() => {
        visual.classList.remove('has-caret');
        typeLetter();
      }, 150);
    } else {
      window.setTimeout(typeLetter, 65);
    }
  }

  lines[0].visual.classList.add('has-caret');
  window.setTimeout(typeLetter, 100);
}

typeGreeting();

const skyLantern = document.querySelector('.sky-lantern');
const lanternTouch = window.matchMedia('(hover: none)');
const lanternReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

skyLantern.addEventListener('click', (event) => {
  const tapped = event.pointerType === 'touch' || (lanternTouch.matches && event.detail > 0);
  if (!tapped || lanternReducedMotion.matches || event.defaultPrevented ||
      event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  event.preventDefault();
  if (skyLantern.classList.contains('is-lit')) return;

  skyLantern.classList.add('is-lit');
  window.setTimeout(() => window.location.assign(skyLantern.href), 170);
});

window.addEventListener('pageshow', () => skyLantern.classList.remove('is-lit'));

document.querySelectorAll('.floating-lanterns .sky-lantern-body').forEach((lantern) => {
  lantern.style.setProperty('--wander-x', (Math.random() * 28 - 14) + 'px');
  lantern.style.setProperty('--wander-y', -(14 + Math.random() * 24) + 'px');
  lantern.style.setProperty('--wander-speed', (7 + Math.random() * 6) + 's');
  lantern.style.setProperty('--wander-delay', -(Math.random() * 7) + 's');
});
