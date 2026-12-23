---
title: Markdown reference
navLabel: Markdown
order: 1
---
Everything on this page is plain Markdown. Press <kbd>Ctrl</kbd> + <kbd>K</kbd> to do nothing at all.

## Text

Paragraphs flow as you would expect. A paragraph can hold **bold**, *italic*, ~~struck through~~ and `inline code`
text, and a [link to the installation guide](../installation.md). A long line has to wrap, so this sentence keeps
going for a while to make sure that the measure of the text column is comfortable to read at any width of the window.

> A plain quote is not an alert. It keeps a quiet border and a soft background, so it fits a quotation
> as well as a callout.
>
> It can have more than one paragraph.

## Lists

1. First
2. Second
   1. Nested and numbered
   2. Still nested
3. Third

- Loose items

- Are separated by blank lines
- And can hold code:

  ```js
  console.log("inside a list");
  ```

## Code

A fenced block with a language:

```php
<?php
/**
 * Says hello.
 *
 * @param string $name Who to greet.
 * @return string
 */
function hello( string $name ): string {
	return sprintf( 'Hello, %s!', $name );
}
```

A block with a very long line, to check that it scrolls instead of breaking the page:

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

## Images

![Inline image](/public/images/diagram.png)
