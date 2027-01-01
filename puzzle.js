const puzzle = document.getElementById('tangled-puzzle');
const scene = document.getElementById('puzzle-scene');
const board = puzzle.querySelector('.puzzle-board');
const picture = puzzle.querySelector('.puzzle-picture');
const preview = puzzle.querySelector('.puzzle-preview');
const status = puzzle.querySelector('.puzzle-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const tileCount = 9;
let order = [];
let selected = null;
let moves = 0;
let swapAnimations = [];

const tiles = Array.from({ length: tileCount }, (_, position) => {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.addEventListener('click', () => swapTile(position));
  board.append(tile);
  return tile;
});

function isComplete() {
  return order.every((piece, index) => piece === index);
}

function renderTiles() {
  const solved = isComplete();
  board.classList.toggle('is-solved', solved);
  tiles.forEach((tile, position) => {
    const piece = order[position];
    tile.style.backgroundPosition = (piece % 3) * 50 + '% ' + Math.floor(piece / 3) * 50 + '%';
    tile.setAttribute('aria-label', 'Piece ' + (piece + 1) + ' in space ' + (position + 1));
    tile.setAttribute('aria-pressed', String(selected === position));
    tile.setAttribute('aria-disabled', String(solved));
  });
}

function setPreview(show) {
  board.hidden = show;
  picture.hidden = !show;
  preview.setAttribute('aria-pressed', String(show));
}

function shuffle() {
  swapAnimations.forEach((animation) => animation.cancel());
  swapAnimations = [];
  board.querySelector('.game-confetti')?.remove();
  order = Array.from({ length: tileCount }, (_, index) => index);
  const available = [...order];
  for (let pair = 0; pair < 3; pair++) {
    const [first] = available.splice(Math.floor(Math.random() * available.length), 1);
    const [second] = available.splice(Math.floor(Math.random() * available.length), 1);
    [order[first], order[second]] = [order[second], order[first]];
  }
  selected = null;
  moves = 0;
  setPreview(false);
  renderTiles();
  status.textContent = '0 moves';
}

function swapTile(position) {
  if (isComplete()) return;

  if (selected === null || selected === position) {
    selected = selected === null ? position : null;
    renderTiles();
    return;
  }

  swapAnimations.forEach((animation) => animation.cancel());
  swapAnimations = [];
  const from = tiles[selected].getBoundingClientRect();
  const to = tiles[position].getBoundingClientRect();
  const movedTiles = [tiles[selected], tiles[position]];

  [order[selected], order[position]] = [order[position], order[selected]];
  selected = null;
  moves += 1;
  renderTiles();

  if (!reducedMotion.matches) {
    const x = to.left - from.left;
    const y = to.top - from.top;
    swapAnimations = movedTiles.map((tile, index) => {
      const direction = index === 0 ? 1 : -1;
      return tile.animate([
        { transform: 'translate(' + x * direction + 'px, ' + y * direction + 'px)', zIndex: 2 },
        { transform: 'translate(0, 0)', zIndex: 2 },
      ], { duration: 230, easing: 'cubic-bezier(.22,.75,.32,1)' });
    });
  }

  const solved = isComplete();
  status.textContent = solved
    ? 'Solved in ' + moves + (moves === 1 ? ' move!' : ' moves!')
    : moves + (moves === 1 ? ' move' : ' moves');
  if (solved) celebrateGame(board);
}

function loadScene() {
  const source = 'images/puzzle/' + scene.value + '.jpg';
  board.style.setProperty('--puzzle-picture', 'url("' + source + '")');
  picture.src = source;
  picture.alt = scene.selectedOptions[0].dataset.description;
  shuffle();
}

scene.addEventListener('change', loadScene);
preview.addEventListener('click', () => setPreview(picture.hidden));
puzzle.querySelector('.puzzle-shuffle').addEventListener('click', shuffle);
loadScene();
puzzle.hidden = false;
