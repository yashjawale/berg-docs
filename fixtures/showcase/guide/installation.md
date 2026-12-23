---
title: Installation
order: 1
---
Install Acme with the package manager of your choice.

> [!NOTE]
> Acme needs PHP 8.4 or newer. Older versions are not supported.

```bash
npm install --global acme
acme --version
```

> [!TIP]
> Run `acme doctor` after installing. It checks your environment and suggests fixes.

## Configuration

Create `acme.toml` in the root of your project:

```toml
[site]
title = "My site"
output = "dist"

[build]
minify = true
```

> [!IMPORTANT]
> Never commit credentials to `acme.toml`; use environment variables instead.

### Options

| Option | Type | Default | Description |
| ------ | ---- | ------- | ----------- |
| `site.title` | string | `""` | The title shown in the header. |
| `site.output` | string | `"dist"` | The folder that receives the built site. |
| `build.minify` | boolean | `false` | Minify the generated files. |
| `build.workers` | integer | `4` | How many files to build at once. A larger number is not always faster. |

> [!WARNING]
> Changing `site.output` after a build leaves the old folder behind. Delete it yourself.

> [!CAUTION]
> `acme clean --all` deletes the output folder **and** the cache without asking.

## Checklist

- [x] Install Acme
- [x] Create `acme.toml`
- [ ] Run `acme build`
- [ ] Publish the result
