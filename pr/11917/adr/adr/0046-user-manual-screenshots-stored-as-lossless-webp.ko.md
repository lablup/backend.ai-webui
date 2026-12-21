# 0046 — User manual screenshots stored as lossless WebP

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `packages/backend.ai-webui-docs/src/<lang>/images/` 아래의 모든 스크린샷은 [lossless WebP](#용어) 파일이고, 매뉴얼의 Markdown은 이를 `images/<name>.webp`로 참조한다.
- 스크린샷은 지금처럼 PNG로 캡처한다. 모든 캡처가 매뉴얼에 들어갈 때 거치는 [gate](#용어)인 `docs-toolkit accept:images`가 받아들인 캡처 `<name>.png`를 `<name>.webp`로 저장한다.
- gate는 `<name>.png`가 남아 있는 디렉터리에 `<name>.webp`를 쓰기를 거부한다. 그래서 images 디렉터리는 한 스크린샷을 두 포맷으로 갖지 않는다.
- 기존 PNG 1,588개는 제자리에서 변환했다. 188.3 MB가 63.9 MB가 되었고, 변환한 모든 파일은 원래 PNG와 같은 픽셀로 디코딩된다.
- **Out of scope**: `.svg` 다이어그램과 `packages/backend.ai-webui-docs/assets/` 아래의 파일. 이들은 포맷을 그대로 둔다.

## Context

- **Size**: 매뉴얼은 PNG 스크린샷 1,588개, 188.3 MB를 Git LFS에 두고 있었다(ADR 0029). 자동 문서 업데이트가 한 달에 50–160 MiB를 더하고, 문서 빌드는 매번 이 전부를 내려받아 복사한다.
- **Build-time variants do not shrink the output**: `docs-toolkit build:web --optimize-images`는 50 KB를 넘는 PNG마다 lossy WebP(quality 82)를 옆에 쓰고 PNG를 fallback으로 남긴다. 2026-12-01 측정에서 사이트의 이미지는 디스크에서 188.3 MB가 258.8 MB로 늘었고, 원본은 PNG로 남았다.
- **Lossless WebP is smaller than that lossy setting**: 영어 스크린샷(397개, 45.0 MB)에서 quality 82는 19.3 MB, lossless는 15.2 MB였다. 스크린샷이 평평한 UI 색과 선명한 글자로 이루어져 있기 때문이다.
- **One entry point**: 캡처는 `docs-toolkit accept:images`(`packages/backend.ai-docs-toolkit/src/image-gate.ts`)로만 매뉴얼에 들어간다. 이 명령은 디코딩한 픽셀을 비교해, 저장된 이미지와 똑같아 보이는 캡처를 건너뛴다.

## 설계도

```mermaid
flowchart LR
  capture["Playwright 캡처<br/>name.png"]
  gate["docs-toolkit accept:images<br/>디코딩한 픽셀을 비교"]
  stored["src/lang/images/name.webp<br/>lossless, Git LFS"]
  md["Markdown<br/>images/name.webp"]
  site["dist/web과 PDF"]
  capture -- "PNG bytes" --> gate
  stored -- "기존 픽셀" --> gate
  gate -- "new 또는 changed: lossless WebP (파일을 쓴다)" --> stored
  stored -- "그대로 복사" --> site
  md -- "img src와 width, height" --> site
```

## Decision

### 1. 저장 포맷은 lossless WebP다

- **Files**: `packages/backend.ai-webui-docs/src/<lang>/images/` 아래의 스크린샷은 `<name>.webp`이고, sharp의 `webp({ lossless: true, effort: 6 })`으로 인코딩한다. 모든 언어 디렉터리가 같은 `<name>`을 쓴다.
- **References**: Markdown은 `![](images/<name>.webp)`로 쓴다. 아직 캡처하지 않은 스크린샷의 placeholder도 `.webp` 이름을 쓴다.
- **Git LFS**: `.gitattributes`가 이미 `packages/backend.ai-webui-docs/src/` 아래의 `*.webp`를 추적한다(ADR 0029). 그래서 pointer check, pull 스크립트, toolkit의 pointer guard가 그대로 적용된다.

### 2. gate가 들어오는 길에 변환한다

| `--from`의 입력               | `--to`에 저장되는 것                         |
| ----------------------------- | -------------------------------------------- |
| `<name>.png`                  | `<name>.webp`, `encodeLosslessWebp`로 인코딩 |
| `<name>.webp`                 | `<name>.webp`, 그대로 복사                   |
| `<name>.png`와 `--format png` | `<name>.png`, 그대로 복사                    |

- **Default**: `image-gate.ts`의 `acceptImages`는 `format`을 받고, `--format png`를 주지 않으면 `"webp"`다. 매뉴얼은 이 옵션을 주지 않는다.
- **Comparison**: gate는 캡처를 저장된 `<name>.webp`와 디코딩한 픽셀로 비교하고, 임계값은 이전과 같다.
- **Refusals**: gate는 `--to`가 캡처의 이름을 다른 포맷으로 이미 갖고 있거나(`<name>.webp`로 저장할 캡처에 대해 `<name>.png`, `--format png`일 때 `<name>.webp`), `--from`이 한 이름을 `.png`와 `.webp` 둘 다로 갖고 있으면 `ImageGateError`를 던지고 아무것도 쓰지 않는다.
- **Report**: report의 각 항목은 캡처의 이름인 `file`과 저장되는 이름인 `dest`를 갖는다. `--force`는 캡처의 이름을 받는다.

### 3. toolkit이 WebP의 크기를 읽는다

- **Parser**: `packages/backend.ai-docs-toolkit/src/image-meta.ts`의 `parseWebpDimensions`가 `VP8L`, `VP8 `, `VP8X` 헤더를 읽는다. `readImageDimensions`는 PNG를 먼저, 그다음 WebP를 시도한다.
- **Callers**: `collectImageDimensions`(`website-generator.ts`)는 사이트 `<img>` 태그의 `width`, `height` 속성에, `getImageDimensions`(`markdown-processor.ts`)는 PDF의 이미지 배율에 이를 쓴다.
- **Command**: `docs-toolkit image:size <file>...`는 `<width>x<height>  <file>`을 출력한다. `file`은 WebP의 크기를 알려주지 않으므로, 캡처 가이드라인은 표시 너비 hint를 구할 때 이 명령을 쓴다.

## 대안과 기각 사유

- **Turn on `--optimize-images` in every site build**: 원본 파일을 바꾸지 않는다. 출력이 두 포맷을 모두 갖게 되어 37% 커지고, LFS 저장량은 188 MB로 남고, 빌드마다 이미지 약 1,100개를 다시 인코딩하므로 기각한다.
- **Store lossy WebP**: quality 82는 픽셀 검증 없이 쓸 수 있다. 이 이미지들에서는 lossless보다 크고, lossy로 저장한 이미지는 새 캡처와 항상 달라 gate가 `changed`로 보고하므로 기각한다.
- **Recompress the PNG files**: 파일 이름과 참조가 그대로 남는다. lossless PNG 재압축은 25%를 줄여 lossless WebP의 66%에 못 미치고, 256색 palette PNG는 lossy이므로 기각한다.

## Consequences

- **Size**: 매뉴얼의 이미지는 188.3 MB 대신 63.9 MB를 차지하고, 네 언어 사이트 빌드는 약 195 MB 대신 약 71 MB다.
- **History**: PNG object는 그것을 참조하는 commit을 위해 Git LFS 저장소에 남는다. 절감은 checkout, 빌드, 이후의 캡처에 적용된다.
- **Browsers**: 호스팅 사이트는 PNG fallback 없이 WebP를 내보낸다. WebUI가 지원하는 모든 브라우저가 WebP를 디코딩한다.
- **Other toolkit users**: PNG 스크린샷을 유지하는 프로젝트는 `--format png`를 넘겨야 하고, 그러지 않으면 gate가 첫 기존 PNG에서 멈춘다.
- **Archived versions**: `docs-archive/<minor>` 브랜치는 PNG 파일과 참조를 그대로 둔다.

## 출처

- 2026-12-01에 `main`의 `8396b2f460`에서 측정: `build:web --optimize-images`의 출력, 영어 스크린샷의 sharp 인코딩.
- 결정일: 2026-12-01.
- 관련: [ADR 0029](0029-user-manual-images-in-git-lfs.ko.md), [ADR 0045](0045-user-manual-read-from-the-hosted-docs-site.ko.md).

## 용어

| 용어          | 뜻                                                                                                 |
| ------------- | -------------------------------------------------------------------------------------------------- |
| lossless WebP | 원본의 모든 픽셀을 PNG처럼 정확히 재현하면서 더 적은 바이트를 쓰는 WebP 인코딩.                    |
| gate          | `docs-toolkit accept:images`. 캡처가 저장된 이미지와 눈에 보이게 다를 때만 매뉴얼에 복사하는 명령. |
