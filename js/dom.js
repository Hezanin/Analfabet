/* Short names for finding elements on the page. */

export const byId = id => document.getElementById(id);
export const all = selector => [...document.querySelectorAll(selector)];
