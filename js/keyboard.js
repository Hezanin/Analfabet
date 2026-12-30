/* The on-screen keyboard and the real one. */

import { byId } from './dom.js';
import { eraseLetter, move, selectOrTurn, typeLetter } from './game.js';
import { menuKeydown, openMenu } from './menus.js';
import { selection } from './state.js';

/* On-screen keyboard */

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const ERASE_KEY = '<button class="erase" aria-label="Șterge">⌫</button>';

function buildKeyboard() {
  const rows = KEY_ROWS.map(row => [...row].map(key => `<button data-key="${key}">${key}</button>`).join(''));
  rows[rows.length - 1] += ERASE_KEY;
  byId('keyboard').innerHTML = rows.map(keys => `<div class="row">${keys}</div>`).join('');

  byId('keyboard').onclick = ({ target }) => {
    if (target.matches('.erase')) eraseLetter();
    else if (target.dataset.key) typeLetter(target.dataset.key);
  };
}


/* Real keyboard */

const ARROWS = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/* ă, â, î, ș, ț count as A, A, I, S, T */
const withoutDiacritics = key => key.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

function onKeydown(event) {
  if (openMenu()) {
    menuKeydown(event);
    return;
  }

  const isShortcut = event.ctrlKey || event.metaKey || (event.altKey && event.key.length > 1);
  if (isShortcut || document.querySelector('dialog[open]')) return;
  if (!playKey(event.key)) return;

  event.preventDefault();
  if (byId('grid').contains(document.activeElement)) {
    document.querySelector('.square.selected')?.focus();
  }
}

/* Does what the key means in the game. Returns false if it means nothing. */
function playKey(key) {
  const focused = document.activeElement;
  const isOnGrid = focused === document.body || byId('grid').contains(focused);
  const letter = withoutDiacritics(key);

  if (ARROWS[key]) move(...ARROWS[key]);
  else if (key === 'Backspace' || key === 'Delete') eraseLetter();
  else if (isOnGrid && (key === ' ' || key === 'Enter')) selectFocused(focused);
  else if (/^[A-Z]$/.test(letter)) typeLetter(letter);
  else return false;

  return true;
}

/* Space and Enter: select the focused square, or turn if one is selected. */
function selectFocused(focused) {
  if (selection.square >= 0) selectOrTurn(selection.square);
  else if (focused.matches('.square')) selectOrTurn(Number(focused.dataset.square));
}

export function setUpKeyboard() {
  buildKeyboard();
  addEventListener('keydown', onKeydown);
}
