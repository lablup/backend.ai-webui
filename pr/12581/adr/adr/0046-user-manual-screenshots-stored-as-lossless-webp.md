# 0046 — User manual screenshots stored as lossless WebP

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- Every screenshot under `packages/backend.ai-webui-docs/src/<lang>/images/` is a [lossless WebP](#glossary) file, and the manual's Markdown references it as `images/<name>.webp`.
- A screenshot is still captured as PNG. `docs-toolkit accept:images`, the [gate](#glossary) every capture passes on its way into the manual, stores an accepted capture `<name>.png` as `<name>.webp`.
- The gate refuses to write `<name>.webp` into a directory that still holds `<name>.png`, so an images directory never holds one screenshot in two formats.
- The 1,588 existing PNG files were converted in place: 188.3 MB became 63.9 MB, and every converted file decodes to the same pixels as its PNG.
- **Out of scope**: the `.svg` diagrams and the files under `packages/backend.ai-webui-docs/assets/`, which keep their formats.

## Context

- **Size**: The manual held 1,588 PNG screenshots, 188.3 MB, in Git LFS (ADR 0029). Automated docs updates add 50–160 MiB a month, and every docs build downloads and copies all of them.
- **Build-time variants do not shrink the output**: `docs-toolkit build:web --optimize-images` writes a lossy WebP (quality 82) next to each PNG over 50 KB and keeps the PNG as the fallback. Measured on 2026-12-01, the site's images grew from 188.3 MB to 258.8 MB on disk, and the sources stayed PNG.
- **Lossless WebP is smaller than that lossy setting**: On the English screenshots (397 files, 45.0 MB), quality 82 gave 19.3 MB and lossless gave 15.2 MB, because the screenshots are flat UI colour with sharp text.
- **One entry point**: Captures reach the manual only through `docs-toolkit accept:images` (`packages/backend.ai-docs-toolkit/src/image-gate.ts`), which compares decoded pixels and skips a capture that looks the same as the stored image.

## Diagram

```mermaid
flowchart LR
  capture["Playwright capture<br/>name.png"]
  gate["docs-toolkit accept:images<br/>compares decoded pixels"]
  stored["src/lang/images/name.webp<br/>lossless, Git LFS"]
  md["Markdown<br/>images/name.webp"]
  site["dist/web and PDFs"]
  capture -- "PNG bytes" --> gate
  stored -- "existing pixels" --> gate
  gate -- "new or changed: lossless WebP (writes a file)" --> stored
  stored -- "copied as it is" --> site
  md -- "img src and width, height" --> site
```

## Decision

### 1. The stored format is lossless WebP

- **Files**: A screenshot under `packages/backend.ai-webui-docs/src/<lang>/images/` is `<name>.webp`, encoded with sharp's `webp({ lossless: true, effort: 6 })`. The same `<name>` is used in every language directory.
- **References**: Markdown writes `![](images/<name>.webp)`. A placeholder for a screenshot not captured yet uses the `.webp` name too.
- **Git LFS**: `.gitattributes` already tracks `*.webp` under `packages/backend.ai-webui-docs/src/` (ADR 0029), so the pointer check, the pull script and the toolkit's pointer guard apply unchanged.

### 2. The gate converts on the way in

| Input in `--from`                | Stored in `--to`                               |
| -------------------------------- | ---------------------------------------------- |
| `<name>.png`                     | `<name>.webp`, encoded by `encodeLosslessWebp` |
| `<name>.webp`                    | `<name>.webp`, copied as it is                 |
| `<name>.png` with `--format png` | `<name>.png`, copied as it is                  |

- **Default**: `acceptImages` in `image-gate.ts` takes `format`, `"webp"` unless `--format png` is passed. The manual never passes it.
- **Comparison**: The gate compares the capture with the stored `<name>.webp` by decoded pixels, with the thresholds it had before.
- **Refusals**: The gate throws `ImageGateError` and writes nothing when `--to` already holds the capture's name in the other format (`<name>.png` for a capture it would store as `<name>.webp`, or `<name>.webp` under `--format png`), or when `--from` holds one name as both `.png` and `.webp`.
- **Report**: Each entry of the report carries `file`, the capture's name, and `dest`, the name it is stored under. `--force` takes the capture's name.

### 3. The toolkit reads WebP dimensions

- **Parser**: `parseWebpDimensions` in `packages/backend.ai-docs-toolkit/src/image-meta.ts` reads the `VP8L`, `VP8 ` and `VP8X` headers. `readImageDimensions` tries PNG and then WebP.
- **Callers**: `collectImageDimensions` (`website-generator.ts`) uses it for the `width` and `height` attributes of the site's `<img>` tags, and `getImageDimensions` (`markdown-processor.ts`) uses it for the PDF's image scale.
- **Command**: `docs-toolkit image:size <file>...` prints `<width>x<height>  <file>`. The capture guidelines use it for the display-width hint, because `file` does not report a WebP's size.

## Rejected alternatives

- **Turn on `--optimize-images` in every site build**: It changes no source file. It is rejected because the output keeps both formats and grows by 37%, the LFS storage stays at 188 MB, and each build re-encodes about 1,100 images.
- **Store lossy WebP**: At quality 82 it needs no pixel check to write. It is rejected because it is larger than lossless on these images, and a lossy stored image differs from every fresh capture, which the gate would report as `changed`.
- **Recompress the PNG files**: File names and references stay as they are. It is rejected because lossless PNG recompression saved 25% against 66% for lossless WebP, and a 256-colour palette PNG is lossy.

## Consequences

- **Size**: The manual's images take 63.9 MB instead of 188.3 MB, and a four-language site build is about 71 MB instead of about 195 MB.
- **History**: The PNG objects stay in Git LFS storage for the commits that reference them. The saving applies to checkouts, builds and later captures.
- **Browsers**: The hosted site serves WebP with no PNG fallback. Every browser the WebUI supports decodes WebP.
- **Other toolkit users**: A project that keeps PNG screenshots passes `--format png`, or the gate stops at its first existing PNG.
- **Archived versions**: The `docs-archive/<minor>` branches keep their PNG files and references.

## Sources

- Measurements of 2026-12-01 on `main` at `8396b2f460`: `build:web --optimize-images` output, and sharp encodings of the English screenshots.
- Decision date: 2026-12-01.
- Related: [ADR 0029](0029-user-manual-images-in-git-lfs.md), [ADR 0045](0045-user-manual-read-from-the-hosted-docs-site.md).

## Glossary

| Term          | Meaning                                                                                                                             |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| lossless WebP | The WebP encoding that reproduces every pixel of its source exactly, as PNG does, in fewer bytes.                                   |
| gate          | `docs-toolkit accept:images`: the command that copies a capture into the manual only when it differs visibly from the stored image. |
