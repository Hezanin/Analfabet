/* Keeps the player's progress in this browser.

   Saved as { current: id, level, puzzles: { id: progress } }. Progress is found
   by puzzle id, so the order of the puzzles does not matter. */

import { isLetter } from './puzzle.js';
import { EASY, HARD, MEDIUM, PUZZLES, puzzle, state } from './state.js';
import { OLD_SAVE_KEY, convertOldSave } from './old-saves.js';

const SAVE_KEY = 'analfabet-v3';

export const takeSnapshot = () => ({
  current: puzzle().id,
  level: state.level,
  puzzles: Object.fromEntries(PUZZLES.map(({ id }, index) => [id, state.progress[index]])),
});

export function restoreSnapshot(snapshot) {
  const saved = convertOldSave(snapshot);
  if (!saved?.puzzles) return;

  state.level = [EASY, MEDIUM, HARD].includes(saved.level) ? saved.level : MEDIUM;
  state.current = Math.max(0, PUZZLES.findIndex(({ id }) => id === saved.current));

  PUZZLES.forEach(({ id, squares }, index) => {
    const old = saved.puzzles[id];
    if (!Array.isArray(old?.letters) || old.letters.length !== squares.length) return;

    const isValid = (char, square) => isLetter(squares[square]) && /^[A-Z]$/.test(char);
    state.progress[index] = {
      letters: old.letters.map((char, square) => (isValid(char, square) ? char : '')),
      wrong: old.wrong || [],
      right: old.right || [],
      revealed: old.revealed || [],
      won: !!old.won,
    };
  });
}

function readStorage() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY) || localStorage.getItem(OLD_SAVE_KEY));
  } catch (error) {
    return null;
  }
}

export const load = () => restoreSnapshot(readStorage());

/* Progress on puzzles this page does not know is kept as it is. They may come
   from a newer version of the game that is open in another tab. */
export function save() {
  const snapshot = takeSnapshot();
  const stored = convertOldSave(readStorage());
  snapshot.puzzles = { ...stored?.puzzles, ...snapshot.puzzles };

  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
  } catch (error) {}
}
