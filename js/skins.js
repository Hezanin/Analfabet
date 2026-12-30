/* Color themes. Their names are in the menu in index.html and their colors in
   css/themes.css. index.html applies the saved theme before the first paint. */

import { all } from './dom.js';

const SAVE_KEY = 'analfabet-tema';
const DEFAULT = 'cacat';
const root = document.documentElement;

export const currentSkin = () => root.dataset.skin || DEFAULT;

export function setSkin(name) {
  if (name === DEFAULT) delete root.dataset.skin;
  else root.dataset.skin = name;

  all('#skin-menu button').forEach(button =>
    button.setAttribute('aria-checked', button.dataset.skinName === name));
  dealCostumes();
}

export function chooseSkin(name) {
  setSkin(name);
  try {
    localStorage.setItem(SAVE_KEY, name);
  } catch (error) {}
}

/* Some themes draw the black squares as characters, and set --costumes to how many
   they have. Every black square gets a random one, and none repeats until all have
   been used. */
export function dealCostumes() {
  const count = Number(getComputedStyle(root).getPropertyValue('--costumes'));
  if (!count) return;

  let deck = [];
  all('.black').forEach(element => {
    if (!deck.length) deck = Array.from({ length: count }, (_, index) => index + 1);
    const pick = Math.floor(Math.random() * deck.length);
    [element.dataset.costume] = deck.splice(pick, 1);
  });
}
