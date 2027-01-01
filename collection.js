const ecoink = document.getElementById('graphic-ecoink-gallery');
const magazine = ecoink.querySelector('.ecoink-pages');
const pages = [...magazine.querySelectorAll('figure')];
const previous = ecoink.querySelector('.ecoink-prev');
const next = ecoink.querySelector('.ecoink-next');
const magazineStatus = ecoink.querySelector('.ecoink-page-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let currentPage = 0;
let pageTurn;
let swipeStart = null;

function showMagazinePage(index, animate = false) {
  if (index < 0 || index >= pages.length) return;

  const forward = index > currentPage;
  pageTurn?.cancel();
  currentPage = index;
  pages.forEach((page, number) => { page.hidden = number !== index; });
  previous.setAttribute('aria-disabled', String(index === 0));
  next.setAttribute('aria-disabled', String(index === pages.length - 1));
  magazineStatus.textContent = 'Page ' + (index + 1) + ' of ' + pages.length;

  if (animate && !reducedMotion.matches) {
    const direction = forward ? -1 : 1;
    pageTurn = pages[index].animate([
      { opacity: 0.35, transform: 'perspective(700px) rotateY(' + 13 * direction + 'deg) translateX(' + 9 * -direction + 'px)' },
      { opacity: 1, transform: 'perspective(700px) rotateY(0deg) translateX(0)' },
    ], {
      duration: 300,
      easing: 'cubic-bezier(.22,.72,.32,1)',
    });
  }
}

previous.addEventListener('click', () => showMagazinePage(currentPage - 1, true));
next.addEventListener('click', () => showMagazinePage(currentPage + 1, true));

ecoink.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showMagazinePage(currentPage + (event.key === 'ArrowRight' ? 1 : -1), true);
  }
});

magazine.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'touch' && event.isPrimary) {
    swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }
});

magazine.addEventListener('pointerup', (event) => {
  if (swipeStart?.id !== event.pointerId) return;

  const x = event.clientX - swipeStart.x;
  const y = event.clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.4) {
    showMagazinePage(currentPage + (x < 0 ? 1 : -1), true);
  }
});

magazine.addEventListener('pointercancel', () => { swipeStart = null; });

document.querySelectorAll('.collection-project-view, .graphic-view').forEach((trigger) => {
  const gallery = document.getElementById(trigger.getAttribute('aria-controls'));

  trigger.addEventListener('click', () => {
    if (gallery === ecoink) showMagazinePage(0);
    gallery.showModal();
    gallery.scrollTop = 0;
  });
});
