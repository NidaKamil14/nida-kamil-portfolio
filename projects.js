const workFilters = document.querySelector('.work-filters');
const filterButtons = workFilters.querySelectorAll('[data-work-filter]');
const projectList = document.getElementById('work-list');
const projectCards = projectList.querySelectorAll('[data-work-categories]');
const visTalk = document.getElementById('vistalk');
const projectAfterVisTalk = visTalk.nextElementSibling;
const projectReveal = 'IntersectionObserver' in window ? new IntersectionObserver((entries, observer) => {
  let visibleIndex = 0;
  entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting || target.hidden) return;

    target.style.setProperty('--work-reveal-delay', Math.min(visibleIndex, 3) * 65 + 'ms');
    target.classList.replace('is-awaiting-reveal', 'is-revealing');
    observer.unobserve(target);
    visibleIndex += 1;
  });
}, { threshold: 0.12 }) : null;

function queueProjectReveals() {
  if (!projectReveal) return;

  projectReveal.disconnect();
  projectReveal.takeRecords();
  projectCards.forEach((card) => {
    card.classList.remove('is-revealing');
    card.classList.toggle('is-awaiting-reveal', !card.hidden);
    if (!card.hidden) projectReveal.observe(card);
  });
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const category = button.dataset.workFilter;
    workFilters.dataset.activeFilter = category;

    filterButtons.forEach((filter) => {
      filter.setAttribute('aria-pressed', String(filter === button));
    });

    projectCards.forEach((card) => {
      const categories = card.dataset.workCategories.split(' ');
      card.hidden = category !== 'all' && !categories.includes(category);
    });

    if (category === 'web') {
      projectList.append(visTalk);
    } else {
      projectAfterVisTalk.before(visTalk);
    }

    queueProjectReveals();
  });
});

workFilters.hidden = false;
queueProjectReveals();

document.querySelectorAll('.work-flip').forEach((card) => {
  const toggle = card.querySelector('.work-flip-toggle');
  const label = toggle.querySelector('span');
  const front = card.querySelector('.work-flip-front');
  const note = document.getElementById(toggle.getAttribute('aria-controls'));
  const frontLabel = toggle.getAttribute('aria-label');
  const projectName = card.closest('article').querySelector('h2').textContent;
  const returnLabel = card.classList.contains('work-image') ? 'Back to screenshot' : 'Close note';

  note.setAttribute('aria-hidden', 'true');
  toggle.hidden = false;
  card.classList.add('is-interactive');

  toggle.addEventListener('click', () => {
    const flipped = card.classList.toggle('is-flipped');

    toggle.setAttribute('aria-expanded', String(flipped));
    toggle.setAttribute('aria-label', flipped ? returnLabel + ' for ' + projectName : frontLabel);
    label.textContent = flipped ? returnLabel : 'Behind the Build';
    front.setAttribute('aria-hidden', String(flipped));
    note.setAttribute('aria-hidden', String(!flipped));
  });
});

const chameleon = workFilters.querySelector('.work-chameleon-button');
const fly = chameleon.querySelector('.work-chameleon-fly');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function catchFly() {
  chameleon.classList.add('is-catching');
}

chameleon.addEventListener('click', catchFly);
fly.addEventListener('animationend', () => chameleon.classList.remove('is-catching'));

function scheduleFly() {
  window.setTimeout(() => {
    if (!reduceMotion.matches && !document.hidden) {
      const bounds = chameleon.getBoundingClientRect();
      if (bounds.top >= 0 && bounds.bottom <= window.innerHeight) catchFly();
    }

    scheduleFly();
  }, 9000 + Math.random() * 9000);
}

scheduleFly();
