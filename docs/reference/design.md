---
title: Design
order: 3
---
Docusaurus's default theme is the reference for layout and rhythm.

## Layout

- A 3.75rem top bar that stays at the top while you scroll.
- An 18.75rem sidebar that is sticky below the top bar at 997px and wider. Below 997px the sidebar becomes a disclosure above the content.
- A column of text of about 52rem.
- 16px text at a 1.65 line height, and headings of 3, 2, 1.5, 1.25, 1 and 0.875rem.
- Rounded code blocks with a light shadow.

## Colors

The colors are the default admin scheme of WordPress 7.1, called "Modern".

| Use | Color |
| --- | --- |
| Text | `#1e1e1e` |
| Links, current page, buttons | `#3858e9`, hover `#2145e6`, active `#183ad6` |
| Backgrounds and borders | `#ffffff`, and the grays `#f0f0f0`, `#e0e0e0`, `#dddddd`, `#cccccc` |
| Secondary text | `#757575` |
| Alerts | primary (note), success `#4ab866` (tip), synced `#7a00df` (important), warning `#f0b849` (warning), error `#cc1818` (caution) |

The tip and warning colors are mixed with the text color so they stay readable.

## Fonts and styles

The fonts are the system stacks of Docusaurus, so nothing is downloaded. Spacing follows WordPress's 4px grid.

Almost all styling is in `theme.json`. The few rules that block settings cannot express are in the `styles.css` entry there, scoped to classes of this theme. They are the sticky layout, the sidebar tree, and the table borders that must beat core's. `style.css` only carries the theme header, because a block theme's `style.css` is not printed on the front end.
