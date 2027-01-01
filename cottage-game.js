(() => {
  const cottage = document.querySelector('.collection-cottage');
  const game = document.getElementById('cottage-game');
  const artwork = game.querySelector('.cottage-game-board');
  const grid = game.querySelector('.cottage-game-grid');
  const status = game.querySelector('.cottage-game-status');
  const pieces = {
    snail: 'images/cottage-snail.png',
    mushroom: 'images/cottage-mushroom.png',
  };
  const winningLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  const board = Array(9).fill(null);
  let computerTimer = null;
  const cells = board.map((_, index) => {
    const button = document.createElement('button');
    const piece = document.createElement('img');
    button.type = 'button';
    piece.alt = '';
    button.append(piece);
    button.addEventListener('click', () => play(index));
    grid.append(button);
    return { button, piece };
  });

  function winningLine() {
    return winningLines.find(([first, second, third]) =>
      board[first] && board[first] === board[second] && board[first] === board[third]);
  }

  function drawBoard() {
    const line = winningLine();
    const draw = !line && board.every(Boolean);

    cells.forEach(({ button, piece }, index) => {
      const mark = board[index];
      piece.hidden = !mark;
      if (mark) piece.setAttribute('src', pieces[mark]);
      button.setAttribute('aria-label', 'Row ' + (Math.floor(index / 3) + 1) +
        ', column ' + (index % 3 + 1) + ', ' + (mark || 'empty'));
      button.setAttribute('aria-disabled', String(Boolean(mark || line || draw || computerTimer !== null)));
      button.classList.toggle('is-winning', Boolean(line?.includes(index)));
    });

    if (line) {
      status.textContent = board[line[0]] === 'snail' ? 'You win!' : 'The mushroom wins!';
    } else if (draw) {
      status.textContent = 'It’s a draw!';
    } else {
      status.textContent = computerTimer === null ? 'Your turn. Choose an empty square.' : 'The mushroom is thinking…';
    }
  }

  function nextMoveFor(mark) {
    const line = winningLines.find((spaces) =>
      spaces.filter((index) => board[index] === mark).length === 2 &&
      spaces.some((index) => !board[index]));
    return line?.find((index) => !board[index]);
  }

  function computerMove() {
    computerTimer = null;
    const available = board.flatMap((mark, index) => mark ? [] : [index]);
    const index = nextMoveFor('mushroom') ?? nextMoveFor('snail') ??
      available[Math.floor(Math.random() * available.length)];
    board[index] = 'mushroom';
    drawBoard();
  }

  function play(index) {
    if (computerTimer !== null || board[index] || winningLine()) return;

    board[index] = 'snail';
    const won = Boolean(winningLine());
    if (!won && board.some((mark) => !mark)) {
      computerTimer = window.setTimeout(computerMove, 380);
    }
    drawBoard();
    if (won) celebrateGame(artwork, { pieces: 36, spread: 1.17, duration: 840 });
  }

  function stopComputer() {
    window.clearTimeout(computerTimer);
    computerTimer = null;
  }

  function resetGame() {
    stopComputer();
    artwork.querySelector('.game-confetti')?.remove();
    board.fill(null);
    drawBoard();
  }

  cottage.addEventListener('click', () => {
    resetGame();
    game.showModal();
    game.scrollTop = 0;
  });
  game.addEventListener('close', () => {
    stopComputer();
    artwork.querySelector('.game-confetti')?.remove();
  });
  game.querySelector('.cottage-game-reset').addEventListener('click', resetGame);
  cottage.disabled = false;

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      document.body.classList.toggle('cottage-corner-clear', entry.isIntersecting);
    }).observe(document.querySelector('.cottage-corner-marker'));
  }
})();
