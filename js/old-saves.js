/* Before puzzles had ids, progress was saved as a list, in the order below.
   This file only brings those saves over. New puzzles do not belong here. */

export const OLD_SAVE_KEY = 'analfabet-v2';

const ORDER_BEFORE_IDS = [
  'inima', 'litera-a', 'casa', 'pisica', 'octogon', 'brad',
  'covrig', 'cana', 'zigzag', 'coroana', 'fantoma', 'plus',
  'lalea', 'palarie', 'iepure', 'stea', 'cactus', 'cupa',
  'clopot', 'peste', 'robot', 'mosor', 'racheta', 'sageata',
  'fereastra', 'umbrela', 'potcoava', 'ciuperca', 'barca', 'ulcior',
  'cizma', 'biserica',
];

/* Returns saves that are already in the current format unchanged. */
export function convertOldSave(saved) {
  if (!Array.isArray(saved?.g)) return saved;

  const puzzles = {};
  saved.g.forEach((old, position) => {
    const id = ORDER_BEFORE_IDS[position];
    if (!id || !old) return;

    puzzles[id] = {
      letters: old.f,
      wrong: old.bad,
      right: old.ok,
      revealed: old.rev,
      won: old.won,
    };
  });

  return { current: ORDER_BEFORE_IDS[saved.at], level: saved.lvl, puzzles };
}
