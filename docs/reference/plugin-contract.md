---
title: Plugin contract
order: 1
---
The plugin and this theme meet at a few names. Changing one in either repository breaks the other.

| What | Name | Who provides it |
| --- | --- | --- |
| Documentation template | `templates/single-staticberg_doc.html`, WordPress's name for one item of the `staticberg_doc` post type | Theme |
| Documentation menu | A Navigation block that names no menu. The plugin's `staticberg-docs` menu is the newest, so a site without a menu of its own shows it. | Plugin; the theme never sets `ref` |
| Title and content | `core/post-title` and `core/post-content` in the template; the plugin removes a first heading that repeats the title | Theme |
| Alert colors | `settings.custom.staticberg.alert.*` in `theme.json` | Theme sets them; the plugin reads them |
| Alert markup | A `core/quote` with the alert classes and a title paragraph | Plugin |
| Task lists | `li.task-list-item`; the plugin hides the bullet, the theme only colors the checkbox | Plugin |
| Code, tables | `core/code` and `core/table`, styled through `theme.json` | Theme |

## Alert keys

The theme sets these keys under `settings.custom.staticberg.alert` in `theme.json`. WordPress turns them into custom properties named `--wp--custom--staticberg--alert--<key>`, which the plugin's alert styles read.

| Key | Value |
| --- | --- |
| `note` | any CSS color |
| `tip` | any CSS color |
| `important` | any CSS color |
| `warning` | any CSS color |
| `caution` | any CSS color |
| `width` | the width of the alert's left border |

> [!NOTE]
> The theme adds no CSS of its own for alerts. Its general quote style (padding, soft background, rounded corners) applies to them as to any quote.

`npm run lint` checks the parts of this contract that live in the theme: the five alert keys and `width`, no alert selectors, no `ref` on a Navigation block, and the blocks the template must contain.
