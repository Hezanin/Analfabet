/* Turns a puzzle written in puzzles.js into numbered words. */

export const ACROSS = 0;
export const DOWN = 1;

export const isLetter = char => char >= 'A' && char <= 'Z';

/* Returns { id, name, width, height, squares, words, numbers }.

   squares   all rows joined into one string; a square is known by its index
   words     [{ direction, number, squares: [index], clues: [easy, medium, hard] }]
   numbers   { square index: number shown in its corner } */
export function readPuzzle({ id, name, grid, clues }) {
  const height = grid.length;
  const width = grid[0].length;
  const squares = grid.join('');
  const words = [];
  const numbers = {};

  const hasLetter = (row, col) =>
    row >= 0 && col >= 0 && row < height && col < width && isLetter(squares[row * width + col]);

  const squaresFrom = (row, col, direction) => {
    const found = [];
    while (hasLetter(row, col)) {
      found.push(row * width + col);
      if (direction === DOWN) row++;
      else col++;
    }
    return found;
  };

  const addWord = (row, col, direction, number) => {
    const wordSquares = squaresFrom(row, col, direction);
    const answer = wordSquares.map(square => squares[square]).join('');
    const [medium, hard] = clues[answer];
    const easy = `${medium} (începe cu ${answer[0]})`;
    words.push({ direction, number, squares: wordSquares, clues: [easy, medium, hard] });
  };

  let count = 0;
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      if (!hasLetter(row, col)) continue;

      const startsAcross = !hasLetter(row, col - 1) && hasLetter(row, col + 1);
      const startsDown = !hasLetter(row - 1, col) && hasLetter(row + 1, col);
      if (!startsAcross && !startsDown) continue;

      numbers[row * width + col] = ++count;
      if (startsAcross) addWord(row, col, ACROSS, count);
      if (startsDown) addWord(row, col, DOWN, count);
    }
  }

  return { id, name, width, height, squares, words, numbers };
}
