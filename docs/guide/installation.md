---
title: Installation
order: 1
---
A Staticberg source declares its theme in `.staticberg/site.json`. Berg Docs is not a child theme, and Staticberg does not support child themes.

> [!NOTE]
> Berg Docs needs Staticberg with Markdown documentation and `install-theme`, WordPress 7.1 or newer, and PHP 8.4. Those are the versions Staticberg targets.

## From GitHub, pinned to a commit

The repository root is the theme, so no `subdirectory` is needed. Use the full 40-character SHA of a commit or release.

```json
"theme": {
    "source": "git",
    "slug": "berg-docs",
    "repository": "https://github.com/yashjawale/berg-docs",
    "commit": "<full 40-character commit SHA>"
}
```

To try it on an existing site, install and activate it with WP-CLI:

```bash
wp --user=<administrator> staticberg install-theme \
  --repository=https://github.com/yashjawale/berg-docs \
  --commit=<sha> --slug=berg-docs --yes
```

Later exports declare that commit. Move to a newer one with `--replace`.

> [!WARNING]
> Always pass `--slug=berg-docs`. Without it the folder takes the repository's name, and the slug is part of the URLs of the built site's assets.

## Committed with the content

Unpack a release ZIP, or copy `style.css`, `theme.json`, `templates/`, `parts/`, `patterns/`, `languages/` and `screenshot.png` into `themes/berg-docs/` of your source repository. Then declare it as a local theme:

```json
"theme": { "source": "local", "slug": "berg-docs" }
```

This site is built that way. Its workflow copies the theme from the same commit into the source before it builds, so every change to the theme is shown here.

## Build the site

```bash
wp --user=<administrator> staticberg ci-build \
  --source=. --destination=<url> --output=<dir> --yes
```

The destination can be the root of a domain or a project path such as `https://owner.github.io/project/`. The theme uses only the site's own address functions, so both work. This site is served from a project path.

Both routes also work with `wp staticberg install-theme --source=<dir|.zip>`, which reads the declaration from the source.

## Publish to GitHub Pages

Staticberg ships a [workflow template](https://github.com/yashjawale/staticberg/blob/main/examples/github-pages/staticberg.yml) that builds a source and deploys it to GitHub Pages. This site uses a small variation of it, [`pages.yml`](https://github.com/yashjawale/berg-docs/blob/main/.github/workflows/pages.yml), that assembles the source from `docs/` and the theme files first.
