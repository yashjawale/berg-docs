---
title: Development
order: 2
---
Berg Docs is developed in its own repository, separate from the plugin. Almost all styling lives in `theme.json`, and there is no build step.

## Commands

```bash
npm install
npm test                 # theme.json against the 7.1 schema, templates, the contract, PHP syntax
npm run test:render      # builds the fixtures with the plugin and checks the static output
npm run i18n:make-pot    # regenerates languages/berg-docs.pot
./scripts/theme-check.sh # WordPress's Theme Check, in the plugin's wp-env site
npm run package          # dist/berg-docs-<version>.zip, from the committed files
```

> [!CAUTION]
> `test:render`, `scripts/build-site.sh`, `scripts/theme-check.sh` and `i18n:make-pot` use the plugin's own wp-env site. They need Docker, a Staticberg checkout next to this one (or `STATICBERG_DIR`), and `npm run env:start` run in it. **They wipe that site**, as the plugin's own tests do. Keep nothing in it.

## Look at the result

Build into a scratch directory and serve it without PHP:

```bash
scripts/build-site.sh --source fixtures/showcase --output /tmp/docs-site
python3 -I -m http.server 8765 -d /tmp/docs-site     # http://127.0.0.1:8765/
```

`--mixed` adds the posts, pages and blog of `fixtures/mixed-overlay`. The `fixtures/showcase` source uses every block the Markdown importer produces, all five alerts, and a menu three levels deep.

## Rules the repository follows

- All text a visitor can read comes from core blocks or from the translatable patterns in `patterns/`, with the text domain `berg-docs`.
- Alerts are styled only through `settings.custom.staticberg.alert.*`. The lint rejects alert selectors.
- No comments in JSON, no scripts, and no `functions.php`.
- A bug fix comes with a check that fails without it, in the lint or the render test.

## Releasing

Set `Version` in `style.css` and `readme.txt`, commit, tag `vX.Y.Z`, and push the tag. The release workflow checks the tag against `style.css` and attaches the ZIP. To pin a site, use the commit SHA of the release.
