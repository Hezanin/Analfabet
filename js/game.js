/* What the player can do: open a puzzle, select, type, check, reveal. */

import { build, draw, say } from './drawing.js';
import { ACROSS, DOWN, isLetter } from './puzzle.js';
import {
  emptyProgress, firstLetterSquare, isEmpty, isFull, otherDirection, progress, puzzle,
  selectedWord, selection, state, typedSquares, unfinishedWords, wordAt, wrongSquares,
} from './state.js';
import { save } from './storage.js';

/* Every action ends by showing and saving what changed. */
function update() {
  draw();
  save();
}


/* Opening and solving a puzzle */

export function openPuzzle(index) {
  state.current = index;
  selection.square = -1;
  selection.direction = ACROSS;
  say('');
  build();
  update();
}

let onSolved = () => {};

/* Sets what happens when the player solves a puzzle. */
export function whenSolved(action) {
  onSolved = action;
}

function afterNewLetters() {
  if (progress().won || !isFull()) {
    update();
    return;
  }

  if (wrongSquares().length) {
    say('Careul e plin, dar ceva nu se potrivește.');
    update();
    return;
  }

  progress().won = true;
  progress().wrong = [];
  say('Careu rezolvat.');
  update();
  onSolved();
}


/* Selecting */

/* Selects a square. The direction changes if the square has no word that way. */
function select(square) {
  selection.square = square;
  selection.direction = selectedWord().direction;
}

function turn() {
  if (wordAt(selection.square, otherDirection())) selection.direction = otherDirection();
}

/* A second click on the same square turns the direction. */
export function selectOrTurn(square) {
  if (square === selection.square) turn();
  else select(square);
  draw();
}

/* Arrow keys: turn first if the arrow points the other way, then step. */
export function move(stepX, stepY) {
  const wanted = stepY ? DOWN : ACROSS;

  if (selection.square < 0) {
    select(firstLetterSquare());
  } else if (wanted !== selection.direction && wordAt(selection.square, wanted)) {
    selection.direction = wanted;
  } else {
    const next = nextLetterSquare(stepX, stepY);
    if (next !== undefined) select(next);
  }
  draw();
}

function nextLetterSquare(stepX, stepY) {
  const { width, height, squares } = puzzle();
  let row = Math.floor(selection.square / width) + stepY;
  let col = (selection.square % width) + stepX;

  while (row >= 0 && col >= 0 && row < height && col < width) {
    const square = row * width + col;
    if (isLetter(squares[square])) return square;
    row += stepY;
    col += stepX;
  }
}

/* Goes to the next word that still has empty squares: all the rows, then all the
   columns, then around again. */
export function goToNextWord() {
  const words = unfinishedWords();
  if (!words.length) return;

  const now = selectedWord();
  const isAfterNow = word => word.direction > now.direction
    || (word.direction === now.direction && word.number > now.number);
  const next = (now && words.find(isAfterNow)) || words[0];

  selection.square = next.squares.find(isEmpty);
  selection.direction = next.direction;
  draw();
}


/* Typing */

const canType = () => !progress().won && selection.square >= 0;

/* Changes one letter and forgets its check mark. */
function setLetter(square, char) {
  const now = progress();
  now.letters[square] = char;
  now.wrong = now.wrong.filter(other => other !== square);
  now.right = now.right.filter(other => other !== square);
}

export function typeLetter(char) {
  if (!canType()) return;

  const wasFilled = progress().letters[selection.square] !== '';
  if (!progress().revealed.includes(selection.square)) setLetter(selection.square, char);

  say('');
  select(squareAfterTyping(wasFilled) ?? selection.square);
  afterNewLetters();
}

/* Moves on inside the same word, but never jumps to another word. */
function squareAfterTyping(wasFilled) {
  const { squares } = selectedWord();
  const rest = squares.slice(squares.indexOf(selection.square) + 1);

  if (wasFilled || isFull()) return rest[0];
  return rest.find(isEmpty) ?? squares.find(isEmpty);
}

/* Erases the selected letter, or the one before it if there is nothing to erase. */
export function eraseLetter() {
  if (!canType()) return;

  const { letters, revealed } = progress();
  const canErase = square => letters[square] && !revealed.includes(square);

  if (!canErase(selection.square)) {
    const { squares } = selectedWord();
    const previous = squares[squares.indexOf(selection.square) - 1];
    if (previous !== undefined) select(previous);
  }
  if (canErase(selection.square)) setLetter(selection.square, '');

  say('');
  update();
}


/* Check and help */

export function check() {
  const now = progress();
  now.wrong = wrongSquares();
  now.right = typedSquares().filter(square => !now.wrong.includes(square));

  if (!typedSquares().length) say('Scrie întâi câteva litere.');
  else if (!now.wrong.length) say('Totul e corect până aici.');
  else if (now.wrong.length === 1) say('O literă e greșită.');
  else say(`${now.wrong.length} litere sunt greșite.`);

  update();
}

export function clearCheckMarks() {
  const now = progress();
  if (!now.wrong.length && !now.right.length) return;

  now.wrong = [];
  now.right = [];
  say('');
  update();
}

export const revealLetter = () => reveal([selection.square]);
export const revealWord = () => reveal(selectedWord().squares);

function reveal(squares) {
  const { letters, revealed } = progress();

  squares
    .filter(square => letters[square] !== puzzle().squares[square])
    .forEach(square => {
      setLetter(square, puzzle().squares[square]);
      if (!revealed.includes(square)) revealed.push(square);
    });

  say('');
  afterNewLetters();
}

export function startOver() {
  if (!typedSquares().length) return;

  const index = state.current;
  const old = progress();
  const replaceProgress = newProgress => {
    state.progress[index] = newProgress;
    openPuzzle(index);
  };

  replaceProgress(emptyProgress(puzzle()));
  say('Am golit careul.', 'Anulează', () => replaceProgress(old));
}

export function setLevel(level) {
  state.level = level;
  update();
}
