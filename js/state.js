/* Everything the game remembers, and questions about it. */

import { PUZZLES as WRITTEN_PUZZLES } from './puzzles.js';
import { ACROSS, isLetter, readPuzzle } from './puzzle.js';

export const PUZZLES = WRITTEN_PUZZLES.map(readPuzzle);

export const EASY = 0;
export const MEDIUM = 1;
export const HARD = 2;

/* One puzzle's progress. "wrong", "right" and "revealed" hold square indexes. */
export const emptyProgress = ({ squares }) => ({
  letters: Array(squares.length).fill(''),
  wrong: [],
  right: [],
  revealed: [],
  won: false,
});

/* Saved on the player's device */
export const state = {
  current: 0,
  level: MEDIUM,
  progress: PUZZLES.map(emptyProgress),
};

/* Not saved. square = -1 means nothing is selected, so no clue is visible. */
export const selection = {
  square: -1,
  direction: ACROSS,
};


/* The current puzzle */

export const puzzle = () => PUZZLES[state.current];
export const progress = () => state.progress[state.current];

export const firstLetterSquare = () => [...puzzle().squares].findIndex(isLetter);

export const isEmpty = square => !progress().letters[square];

export const isFull = () =>
  [...puzzle().squares].every((char, square) => !isLetter(char) || progress().letters[square]);

/* Words with at least one empty square, all the rows first and then the columns */
export const unfinishedWords = () =>
  puzzle().words
    .filter(word => word.squares.some(isEmpty))
    .sort((one, other) => one.direction - other.direction);

/* Squares that have a letter typed in them */
export const typedSquares = () => [...progress().letters.keys()].filter(square => progress().letters[square]);

export const wrongSquares = () =>
  typedSquares().filter(square => progress().letters[square] !== puzzle().squares[square]);


/* The selected word */

export const otherDirection = () => 1 - selection.direction;

export const wordAt = (square, direction) =>
  puzzle().words.find(word => word.direction === direction && word.squares.includes(square));

export const selectedWord = () =>
  wordAt(selection.square, selection.direction) || wordAt(selection.square, otherDirection());
