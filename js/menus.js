/* Pop-up menus under the grid. Only one is open at a time. */

import { all, byId } from './dom.js';

const menuButtons = all('.menu-button');
const menuOf = button => byId(button.getAttribute('aria-controls'));

export const openMenu = () => document.querySelector('.menu:not([hidden])');

/* Closes the open menu, if any, and returns the button it belongs to. */
function closeMenu() {
  const button = menuButtons.find(each => each.getAttribute('aria-expanded') === 'true');
  if (button) {
    button.setAttribute('aria-expanded', false);
    menuOf(button).hidden = true;
  }
  return button;
}

function toggleMenu(button) {
  if (closeMenu() === button) return;

  const menu = menuOf(button);
  button.setAttribute('aria-expanded', true);
  menu.hidden = false;

  const first = menu.querySelector('[aria-checked=true]') || menu.querySelector('button:not(:disabled)');
  first?.focus({ preventScroll: true });
}

/* Keys pressed while a menu is open */
export function menuKeydown(event) {
  const items = [...openMenu().querySelectorAll('button:not(:disabled)')];
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];

  if (event.key === 'Escape') {
    closeMenu().focus();
    event.preventDefault();
  } else if (step) {
    const next = items.indexOf(document.activeElement) + step;
    items[(next + items.length) % items.length]?.focus();
    event.preventDefault();
  } else if (event.key === 'Tab') {
    closeMenu();
  }
}

/* Choosing something in a menu, or pressing anywhere else, closes it. */
export function setUpMenus() {
  menuButtons.forEach(button => {
    button.onclick = () => toggleMenu(button);
  });

  all('.menu').forEach(menu => menu.addEventListener('click', event => {
    if (event.target.closest('button')) closeMenu()?.focus({ preventScroll: true });
  }));

  addEventListener('pointerdown', event => {
    if (!event.target.closest('.menu, .menu-button')) closeMenu();
  });
}
