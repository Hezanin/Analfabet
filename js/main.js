/* Starts the game and connects the buttons to what they do. */

import { setUpDialogs, showWin } from './dialogs.js';
import { byId } from './dom.js';
import {
  check, clearCheckMarks, goToNextWord, openPuzzle, revealLetter, revealWord,
  selectOrTurn, setLevel, startOver, whenSolved,
} from './game.js';
import { setUpKeyboard } from './keyboard.js';
import { setUpMenus } from './menus.js';
import { chooseSkin, currentSkin, setSkin } from './skins.js';
import { state } from './state.js';
import { load, restoreSnapshot, takeSnapshot } from './storage.js';

/* Any click on the grid also clears the marks of the last check. */
byId('grid').onclick = event => {
  clearCheckMarks();
  const square = event.target.closest('.square');
  if (square) selectOrTurn(Number(square.dataset.square));
};

byId('next-word').onclick = goToNextWord;
byId('check').onclick = check;
byId('reveal-letter').onclick = revealLetter;
byId('reveal-word').onclick = revealWord;
byId('start-over').onclick = startOver;

byId('level-menu').onclick = ({ target }) => {
  if (target.dataset.level) setLevel(Number(target.dataset.level));
};

byId('skin-menu').onclick = ({ target }) => {
  if (target.dataset.skinName) chooseSkin(target.dataset.skinName);
};

whenSolved(showWin);
setUpDialogs();
setUpMenus();
setUpKeyboard();

setSkin(currentSkin());
load();
openPuzzle(state.current);

/* The private preview on claude.ai reloads itself when it is updated. This
   carries the game over. It does nothing on the live site. */
const preview = window.claude?.hot;
preview?.snapshot?.(() => ({ S: takeSnapshot(), skin: currentSkin() }));
preview?.ready?.(snapshot => {
  if (snapshot?.S) {
    restoreSnapshot(snapshot.S);
    openPuzzle(state.current);
  }
  if (snapshot?.skin) setSkin(snapshot.skin === 'kewl' ? 'programac' : snapshot.skin);
});
