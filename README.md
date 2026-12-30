# Analfabet

A crossword game in Romanian. Play it at https://hezanin.github.io/Analfabet/

It is plain HTML, CSS and JavaScript: nothing to install or build. Every push to
`main` updates the live site.

## Files

```
index.html            the page
css/
  themes.css          colors, corners and fonts of each theme
  page.css            base styles, header, clue
  grid.css            the crossword grid
  controls.css        buttons, menus, on-screen keyboard
  dialogs.css         puzzle list, finish message
  programac.css       extra details of the "programac" theme
js/
  puzzles.js          every puzzle: grid and clues
  puzzle.js           turns a grid into numbered words
  state.js            what the game remembers
  storage.js          saving and loading progress
  old-saves.js        brings over progress saved before puzzles had ids
  game.js             what the player can do: select, type, check, reveal
  drawing.js          shows the state on the page
  dialogs.js          puzzle list, finish message
  menus.js            pop-up menus
  keyboard.js         on-screen and real keyboard
  skins.js            theme choice
  dom.js              short names for finding elements
  main.js             starts everything
```

## Adding a puzzle

Add an entry anywhere in the list in `js/puzzles.js`. The top of that file
explains the format. Never change the `id` of a puzzle people have played: their
saved letters are found by it.

## Trying it on your computer

Browsers do not load JavaScript modules from a double-clicked file, so the page
needs a small local server. In VS Code, install the "Live Server" extension,
then right-click `index.html` and choose "Open with Live Server".
