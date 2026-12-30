/* Shows the state on the page. Nothing here changes the game. */

import { all, byId } from './dom.js';
import { DOWN } from './puzzle.js';
import { dealCostumes } from './skins.js';
import { PUZZLES, firstLetterSquare, isFull, progress, puzzle, selectedWord, selection, state } from './state.js';

/* Status line under the grid, with an optional button (used for "undo"). */
export function say(text, buttonText, onClick) {
  byId('message').textContent = text;
  if (!buttonText) return;

  const button = document.createElement('button');
  button.textContent = buttonText;
  button.onclick = onClick;
  byId('message').append(' ', button);
}


/* Build the grid of a newly opened puzzle. draw() then fills it in. */

export function build() {
  const { name, width, height, squares } = puzzle();
  const grid = byId('grid');

  grid.style.setProperty('--columns', width);
  grid.style.setProperty('--rows', height);
  grid.innerHTML = [...squares].map(squareHtml).join('');
  dealCostumes();

  byId('open-picker').innerHTML =
    `<span class="puzzle-name">${name}: </span>${state.current + 1} din ${PUZZLES.length}`;
}

function squareHtml(char, square) {
  if (char === '.') return '<span></span>';
  if (char === '#') return '<div class="black" aria-hidden="true"><span class="eye"></span><span class="eye"></span></div>';

  const number = puzzle().numbers[square];
  return `
    <button class="square" data-square="${square}" tabindex="-1">
      ${number ? `<span class="number">${number}</span>` : ''}
      <span class="letter"></span>
    </button>`;
}


/* Bring everything on the page in line with the state. */

export function draw() {
  const word = selectedWord();
  const { won } = progress();

  byId('grid').classList.toggle('solved', won);
  [...byId('grid').children].forEach((element, square) => {
    if (element.matches('.black')) drawEyes(element, square);
    if (element.matches('.square')) drawSquare(element, square, word);
  });

  byId('clue').textContent = clueText(word);
  byId('next-word').disabled = isFull();
  byId('check').disabled = won;
  byId('reveal-letter').disabled = won || !word;
  byId('reveal-word').disabled = won || !word;

  all('#level-menu button').forEach(button =>
    button.setAttribute('aria-checked', Number(button.dataset.level) === state.level));
}

/* Point a black square's eyes at the selected square. */
function drawEyes(element, square) {
  const { width } = puzzle();
  const isSelected = selection.square >= 0;
  const x = isSelected ? (selection.square % width) - (square % width) : 0;
  const y = isSelected ? Math.floor(selection.square / width) - Math.floor(square / width) : 0;
  const distance = Math.hypot(x, y) || 1;

  element.style.setProperty('--look-x', `${(x / distance) * 50}%`);
  element.style.setProperty('--look-y', `${(y / distance) * 50}%`);
}

function drawSquare(element, square, word) {
  const { letters, wrong, right, revealed } = progress();
  const letter = letters[square];
  const isWrong = wrong.includes(square);
  const isRight = right.includes(square);

  element.classList.toggle('in-word', !!word?.squares.includes(square));
  element.classList.toggle('selected', square === selection.square);
  element.classList.toggle('wrong', isWrong);
  element.classList.toggle('right', isRight);
  element.classList.toggle('revealed', revealed.includes(square));

  element.querySelector('.letter').textContent = letter;
  element.tabIndex = square === (word ? selection.square : firstLetterSquare()) ? 0 : -1;

  const { width } = puzzle();
  const place = `Rândul ${Math.floor(square / width) + 1}, coloana ${(square % width) + 1}`;
  const verdict = isWrong ? ', greșit' : isRight ? ', corect' : '';
  element.setAttribute('aria-label', `${place}: ${letter || 'gol'}${verdict}`);
}

function clueText(word) {
  if (word) {
    const label = word.direction === DOWN ? 'vertical' : 'orizontal';
    return `${word.number} ${label}: ${word.clues[state.level]}`;
  }
  if (progress().won) return 'Careu rezolvat.';
  return 'Apasă pe un rând sau pe o coloană ca să vezi definiția.';
}
