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
}

export function chooseSkin(name) {
  setSkin(name);
  try {
    localStorage.setItem(SAVE_KEY, name);
  } catch (error) {}
}
