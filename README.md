# Berg Docs

A documentation theme for [Staticberg](https://github.com/yashjawale/staticberg) sites. It follows the look of Docusaurus's default theme and the colors of the WordPress 7.1 admin's default color scheme, and it is a standalone block theme: `theme.json`, templates, parts and patterns of core blocks, with no JavaScript, no build step, and nothing that needs a server once the site is exported.

**Documentation and demo:** https://yashjawale.in/berg-docs/ is a Staticberg site built with this theme from the Markdown in [`docs/`](docs/). The [workflow](.github/workflows/pages.yml) assembles the source from `docs/` and the theme files, builds it with Staticberg, and deploys it to GitHub Pages.

- A sticky top bar with the site title, logo, and the site's own pages.
- A sidebar built from the documentation menu the plugin creates, with the current page and its parents highlighted.
- A menu for small screens, made from a core Details block, so it needs no script.
- Breadcrumbs, a readable column of text, and styled headings, lists, task lists, tables, code, quotes and alerts.
- Templates for a post, a page, the posts list, archives, and the 404 page, so a site with a blog beside its docs still looks right. Documentation is the main target.

**Light mode only.** There is one style and no `prefers-color-scheme` rules. Dark mode is not supported yet; a future style variation would also have to override the alert colors below, which are set explicitly.

## Requirements

- Staticberg with Markdown documentation (the `staticberg_doc` post type) and `install-theme` (milestones 4A and 4B).
- WordPress 7.1 and PHP 8.4, the versions Staticberg targets. `theme.json` uses the 7.1 schema.

## Use it

A source declares its theme in `.staticberg/site.json`. Staticberg does not support child themes, and this one is not one.

**From GitHub, pinned to a commit** (the repository root is the theme, so no `subdirectory` is needed):

```json
"theme": {
    "source": "git",
    "slug": "berg-docs",
    "repository": "https://github.com/yashjawale/berg-docs",
    "commit": "<full 40-character commit SHA>"
}
```

To try it on an existing site, `wp --user=<administrator> staticberg install-theme --repository=https://github.com/yashjawale/berg-docs --commit=<sha> --slug=berg-docs --yes` installs and activates it, and later exports declare that commit. Move to a newer commit with `--replace`. Pass `--slug=berg-docs`: without it the folder is named after the repository, and the slug is part of the URLs of the built site's assets.

**Committed with the content** (the `local` source). Unpack a release ZIP, or copy `style.css`, `theme.json`, `templates/`, `parts/`, `patterns/`, `languages/` and `screenshot.png` into `themes/berg-docs/` of the source repository, and declare:

```json
"theme": { "source": "local", "slug": "berg-docs" }
```

Then `wp --user=<administrator> staticberg ci-build --source=. --destination=<url> --output=<dir> --yes` builds the site. The destination can be the root of a domain or a project path such as `https://owner.github.io/project/`; the theme uses only the site's own address functions, so both work.

Both routes work with `wp staticberg install-theme --source=<dir|.zip>` too, which reads the declaration from the source.

## The contract with the plugin

The plugin and this theme meet at a few names. Changing one in either repository breaks the other.

| What | Name | Who provides it |
| --- | --- | --- |
| Documentation template | `templates/single-staticberg_doc.html`, WordPress's name for one item of the `staticberg_doc` post type | Theme |
| Documentation menu | A Navigation block that names no menu (`parts/docs-sidebar.html` through a pattern). The plugin's `staticberg-docs` menu is the newest, so a site without a menu of its own shows it. | Plugin; the theme never sets `ref` |
| Title and content | `core/post-title` and `core/post-content` in the template; the plugin removes a first heading that repeats the title | Theme |
| Alert colors | `settings.custom.staticberg.alert.note`, `.tip`, `.important`, `.warning`, `.caution` (any CSS color) and `.width` (the border width) in `theme.json`, which WordPress turns into `--wp--custom--staticberg--alert--*` | Theme sets them; the plugin reads them |
| Alert markup | `core/quote` with `markdown-alert` and `markdown-alert-<kind>`, and `p.markdown-alert-title` | Plugin. The theme adds **no CSS of its own for alerts**; its general quote style (padding, soft background, rounded corners) applies to them as to any quote. |
| Task lists | `li.task-list-item`; the plugin hides the bullet, the theme only colors the checkbox | Plugin |
| Code, tables | `core/code` and `core/table`, styled through `theme.json` | Theme |

`npm run lint` checks the parts of this that live in the theme: the five alert keys and `width`, no `markdown-alert` selectors, no `ref` on a Navigation block, and the template's blocks.

### What the theme cannot do

These are limits of core blocks on a static site, not oversights:

- **No table of contents or previous/next links.** Core has no block for either that follows a menu, and the post navigation block orders by date. They would need the plugin to provide data or a block.
- **No search.** A static export has no search; `wp staticberg` reports search links as unsupported.
- **The sidebar is always fully open.** Collapsing categories needs JavaScript. A long tree scrolls inside the sidebar.
- **Every Navigation block shows the same menu** unless the Site Editor picks one, as described in the plugin's [documentation theme contract](https://github.com/yashjawale/staticberg/blob/main/docs/documentation-themes.md). On documentation pages the header lists only the site's pages and posts page (empty on a docs-only site), so it does not repeat the sidebar; the other templates use a Navigation block with no menu, which on a docs-only site shows the documentation tree as dropdowns.

## Design

Docusaurus's default theme is the reference for layout and rhythm: a 3.75rem top bar, a 18.75rem sidebar that is sticky below it at 997px and wider, a column of about 52rem, 16px text at a 1.65 line height, headings of 3, 2, 1.5, 1.25, 1 and .875rem, and rounded code blocks with a light shadow. The sidebar becomes a disclosure above the content below 997px.

Colors are the default admin scheme of WordPress 7.1 ("Modern"), from `wp-admin/css/colors/_tokens.scss`:

| Use | Color |
| --- | --- |
| Text | `#1e1e1e` |
| Links, current page, buttons | `#3858e9`, hover `#2145e6`, active `#183ad6` |
| Backgrounds and borders | `#ffffff`, and the grays `#f0f0f0`, `#e0e0e0`, `#dddddd`, `#cccccc` |
| Secondary text | `#757575` |
| Alerts | primary (note), success `#4ab866` (tip), synced `#7a00df` (important), warning `#f0b849` (warning), error `#cc1818` (caution); tip and warning are mixed with the text color so they stay readable |

Fonts are the system stacks of Docusaurus; nothing is downloaded. Spacing follows WordPress's 4px grid.

Almost all styling is in `theme.json`. The few rules that block settings cannot express (the sticky layout, the sidebar tree, table borders that must beat core's) are in `styles.css` there, scoped to classes of this theme. `style.css` only carries the theme header, because a block theme's `style.css` is not printed on the front end.

## Develop

```bash
npm install
npm test                 # theme.json against the 7.1 schema, templates, the contract, PHP syntax
npm run test:render      # builds the fixtures with the plugin and checks the static output
npm run i18n:make-pot    # regenerates languages/berg-docs.pot
./scripts/theme-check.sh # WordPress's Theme Check, in the plugin's wp-env site
npm run package          # dist/berg-docs-<version>.zip, from the committed files
```

`test:render`, `scripts/build-site.sh`, `scripts/theme-check.sh` and `i18n:make-pot` use the plugin's own wp-env site, so they need Docker, a Staticberg checkout next to this one (or `STATICBERG_DIR`), and `npm run env:start` run in it. **They wipe that site**, as the plugin's own tests do, and leave it reset. Nothing they generate is committed.

To look at the result, build into a scratch directory and serve it without PHP:

```bash
scripts/build-site.sh --source fixtures/showcase --output /tmp/docs-site
python3 -I -m http.server 8765 -d /tmp/docs-site     # http://127.0.0.1:8765/
```

`--mixed` adds the posts, pages and blog of `fixtures/mixed-overlay`. [`fixtures/showcase/`](fixtures/showcase/) uses every block the Markdown importer produces, all five alerts, and a menu three levels deep.

All text a visitor can read comes from core blocks or from the translatable patterns in `patterns/` (text domain `berg-docs`).

## Releasing

Set `Version` in `style.css` and `readme.txt`, commit, tag `vX.Y.Z`, and push the tag. The release workflow checks the tag against `style.css` and attaches the ZIP. To pin a site, use the commit SHA of the release.

## License

GPL-2.0-or-later, the same as Staticberg. See [LICENSE](LICENSE).
