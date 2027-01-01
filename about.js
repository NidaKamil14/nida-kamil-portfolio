for (const card of document.querySelectorAll('[data-profile-card]')) {
  const toggle = card.querySelector('.profile-flip');
  const photo = card.querySelector('.profile-photo-front');
  const note = document.getElementById(toggle.getAttribute('aria-controls'));
  const frontLabel = toggle.getAttribute('aria-label');

  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const flipped = toggle.getAttribute('aria-expanded') === 'false';
    toggle.setAttribute('aria-expanded', String(flipped));
    toggle.setAttribute('aria-label', flipped ? 'Flip back to the photo' : frontLabel);
    photo.setAttribute('aria-hidden', String(flipped));
    note.setAttribute('aria-hidden', String(!flipped));
    card.classList.toggle('is-flipped', flipped);
  });
}
