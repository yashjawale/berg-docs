---
title: Limitations
order: 2
---
These are limits of core blocks on a static site, not oversights.

> [!WARNING]
> There is no table of contents, no previous and next links, and no search.

- **No table of contents or previous and next links.** Core has no block for either that follows a menu, and the post navigation block orders by date. They would need the plugin to provide data or a block.
- **No search.** A static export has no search, and `wp staticberg` reports search links as unsupported.
- **The sidebar is always fully open.** Collapsing categories needs JavaScript. A long tree scrolls inside the sidebar.
- **Light mode only.** Dark mode is not supported yet. A future style variation would also have to override the alert colors, which the theme sets explicitly.
- **Every Navigation block shows the same menu** unless the Site Editor picks one. On documentation pages the header lists only the site's pages and posts page, which is empty on a docs-only site, so it does not repeat the sidebar. The other templates use a Navigation block with no menu, which on a docs-only site shows the documentation tree as dropdowns.
- **No syntax highlighting.** Code blocks are core Code blocks, and the plugin does not highlight them.
