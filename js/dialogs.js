/* The puzzle list and the finish message. */

import { byId } from './dom.js';
import { openPuzzle } from './game.js';
import { PUZZLES, state } from './state.js';

/* Puzzle list */

function showPicker() {
  byId('puzzle-list').innerHTML = PUZZLES.map(pickerButton).join('');
  byId('picker').showModal();
}

/* The card's color shows the status. Screen readers get it in words. */
function pickerButton(puzzle, index) {
  const [status, label] = statusOf(state.progress[index]);
  const current = index === state.current ? 'current' : '';

  return `
    <button class="${status} ${current}" data-index="${index}" aria-label="${puzzle.name}, ${label}">
      ${shapeSvg(puzzle)}
      <span>${puzzle.name}</span>
    </button>`;
}

function statusOf({ won, letters }) {
  if (won) return ['solved', 'gata'];
  if (letters.some(Boolean)) return ['started', 'început'];
  return ['', 'nou'];
}

/* The puzzle's outline. Squares overlap a little, so no gaps show between them. */
function shapeSvg({ width, height, squares }) {
  const rects = [...squares].map((char, square) => {
    if (char === '.') return '';
    return `<rect x="${square % width}" y="${Math.floor(square / width)}" width="1.04" height="1.04"/>`;
  });

  return `
    <svg viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges" aria-hidden="true">
      ${rects.join('')}
    </svg>`;
}


/* Finish message */

export function showWin() {
  const solved = state.progress.filter(({ won }) => won).length;
  const next = nextUnsolved();

  byId('solved-count').textContent = `Ai rezolvat ${solved} din ${PUZZLES.length}.`;
  byId('next-puzzle').textContent = next === undefined ? 'Alege un careu' : 'Careul următor';
  byId('next-puzzle').onclick = () => {
    byId('win').close();
    if (next === undefined) showPicker();
    else openPuzzle(next);
  };
  byId('win').showModal();
}

/* The first unsolved puzzle after the current one, starting again from the top. */
function nextUnsolved() {
  return PUZZLES
    .map((_, step) => (state.current + 1 + step) % PUZZLES.length)
    .find(index => !state.progress[index].won);
}


/* Clicks */

export function setUpDialogs() {
  byId('open-picker').onclick = showPicker;
  byId('close-picker').onclick = () => byId('picker').close();
  byId('close-win').onclick = () => byId('win').close();

  byId('puzzle-list').onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    byId('picker').close();
    openPuzzle(Number(button.dataset.index));
  };
}
