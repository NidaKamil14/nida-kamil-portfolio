function celebrateGame(board, { pieces = 18, spread = 1, duration = 640 } = {}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const burst = document.createElement('div');
  burst.className = 'game-confetti';
  burst.setAttribute('aria-hidden', 'true');
  board.append(burst);

  const { clientWidth, clientHeight } = burst;
  const colors = ['#e3ac55', '#b4687a', '#778555', '#a180ad', '#dc8b76'];
  const animations = Array.from({ length: pieces }, (_, index) => {
    const piece = document.createElement('span');
    piece.style.backgroundColor = colors[index % colors.length];
    burst.append(piece);

    const angle = 2 * Math.PI * (index + Math.random() * 0.5) / pieces;
    const distance = 0.55 + Math.random() * 0.35;
    const x = Math.cos(angle) * clientWidth * 0.45 * distance * spread;
    const y = Math.sin(angle) * clientHeight * 0.42 * distance * spread;
    const spin = index % 2 ? 160 : -160;
    return piece.animate([
      { opacity: 0, transform: 'translate(0, 0) scale(0.5)' },
      { opacity: 1, transform: 'translate(' + x * 0.66 + 'px, ' + y * 0.73 + 'px) rotate(' + spin / 2 + 'deg)', offset: 0.43 },
      { opacity: 0, transform: 'translate(' + x + 'px, ' + (y + 12) + 'px) rotate(' + spin + 'deg)' },
    ], { delay: 160, duration, easing: 'ease-out', fill: 'both' });
  });

  Promise.allSettled(animations.map((animation) => animation.finished)).then(() => burst.remove());
}
