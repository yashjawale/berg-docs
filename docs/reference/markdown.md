---
title: Markdown showcase
navLabel: Markdown
order: 4
---
This page shows how the theme renders each kind of Markdown. Press <kbd>Ctrl</kbd> + <kbd>K</kbd> to do nothing at all.

## Alerts

> [!NOTE]
> Useful information that users should know, even when skimming.

> [!TIP]
> Helpful advice for doing things better or more easily.

> [!IMPORTANT]
> Key information users need to know to achieve their goal.

> [!WARNING]
> Urgent info that needs immediate user attention to avoid problems.

> [!CAUTION]
> Advises about risks or negative outcomes of certain actions.

## Text

A paragraph can hold **bold**, *italic*, ~~struck through~~ and `inline code` text, and a [link to the installation guide](../guide/installation.md).

> A plain quote is not an alert. It keeps a quiet border and a soft background, so it fits a quotation as well as a callout.

## Lists

1. First
2. Second
   1. Nested and numbered
   2. Still nested
3. Third

- [x] A finished task
- [ ] An open task
  - [ ] With a nested task

## Code

```json
{
    "settings": {
        "custom": {
            "staticberg": { "alert": { "note": "var(--wp--preset--color--primary)", "width": "5px" } }
        }
    }
}
```

A very long line scrolls inside the block instead of widening the page:

```text
This line is deliberately much longer than any column of text could be, because a code block must scroll sideways instead of pushing the page wider than the screen.
```

## Tables

| Left | Center | Right |
| :--- | :----: | ----: |
| a | b | c |
| longer text | more text | 1,000 |
| `code` | **bold** | *italic* |

## HTML

<details>
<summary>An HTML disclosure</summary>

Hidden until opened.

</details>
