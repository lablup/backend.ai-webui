# 0074 — Initial chunk group for the boot modules

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- Rolldown은 `react/src/hooks`와 `react/src/helper`의 [boot module](#용어)을 `boot`라는 [initial chunk group](#용어) 하나로 모은다.
- 이 결정은 [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.ko.md) 5절의 두 부분을 대신한다. **No group for `react/src`** 항목과, 여덟이 되는 group 수다. ADR 0048의 나머지는 그대로 발효 중이다.

## Context

- **Cycles removed**: [ADR 0073](0073-folder-dependency-direction.ko.md)은 파일 순환을 금지한다. `react/src`의 파일 10개짜리 순환 하나가 그 주변 모듈을 chunk 하나에 묶어 두고 있었다.
- **Split chunks**: 순환이 없으면 lazy chunk도 import하는 모듈과 entry만 import하는 모듈이 서로 다른 자동 chunk에 들어간다. 그러면 로그인 페이지는 한도 32개를 넘는 chunk 35개를 load한다.
- **Stylesheet order**: entry와 lazy chunk가 함께 쓰는 모듈의 stylesheet가 entry sheet 뒤에 연결되므로 `scripts/check-stylex-sheet.sh`가 실패한다.

## 설계도

```mermaid
flowchart LR
  entry["index.tsx"] -- "정적 import" --> boot["boot chunk: hooks, helper, 그 dependency"]
  lazy["lazy chunk"] -- "정적 import" --> boot
  entry -- "정적 import" --> libs["ADR 0048의 library group 일곱 개"]
```

## Decision

### 1. `boot` is the eighth initial chunk group

- **Config**: `react/vite.config.ts`의 `initialChunkGroups`에 test `/[\\/]react[\\/]src[\\/](hooks|helper)[\\/]/`, priority 10, `tags: ['$initial']`인 `boot`를 `maxSize` 없이 둔다.
- **Dependencies**: group은 자기 모듈의 dependency 가운데 priority가 더 높은 group이 가져가지 않은 것도 가져간다. `react/src/jotaiStore.ts`와 `react/src/global-stores.ts`가 그 예다.

2026-12-29에 production build로 측정한 값:

| Login page               | `boot` 없음      | `boot` 있음      |
| ------------------------ | ---------------- | ---------------- |
| Initial chunks           | 35               | 12               |
| Raw, gzip                | 2.37 MB, 0.74 MB | 2.36 MB, 0.73 MB |
| Modules                  | 1,655            | 같은 1,655       |
| `react/src`의 모듈       | 132              | 같은 132         |
| `zod`, `ai`, `@ai-sdk/*` | 0                | 0                |
| StyleX 검사              | 실패             | 통과             |

- **AI libraries**: ADR 0048은 `app` group이 `zod`와 AI SDK를 로그인 페이지로 끌어왔기 때문에 기각했다. `boot` group은 둘 다 끌어오지 않는다.

## 대안과 기각 사유

- **`react/src` 전체를 받는 group**: 규칙 하나로 앱 모듈 전부를 받고 chunk는 10개가 된다. 그 group이 `index.tsx`와 `stylex-output.css`를 가져가 entry sheet가 `cssInjectionTarget`에 맞지 않게 되고 `scripts/check-stylex-sheet.sh`가 실패하므로 기각한다.
- **chunk 한도 올리기**: 새 group이 필요 없다. 로그인 페이지가 늘어난 request를 그대로 보내고 stylesheet 순서도 틀린 채로 남으므로 기각한다.
- **파일 이동 되돌리기**: 설정은 ADR 0048이 정한 대로 남는다. ADR 0073이 금지한 파일 순환이 다시 생기므로 기각한다.

## Consequences

- **Login page**: 로그인 페이지는 chunk 12개를 load한다.
- **Cache**: `boot`의 모듈 하나만 바뀌어도 브라우저는 chunk 전체를 다시 받는다.
- **Scope of the rule**: 어떤 initial chunk group도 가져가지 않는 boot module은 자동 chunk에 남아 chunk 수를 늘린다.

## 출처

- #11969 — 작업 항목.
- 결정일: 2026-12-29.
- 관련: [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.ko.md), [ADR 0073](0073-folder-dependency-direction.ko.md).

## 용어

| Term                | Meaning                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| boot module         | entry `react/src/index.tsx`가 정적으로 load해서 로그인 페이지가 첫 paint 전에 내려받는 모듈이다.                                      |
| initial chunk group | `$initial` tag가 붙은 Rolldown `codeSplitting` group. 자기에게 맞는 모듈과 그 dependency 가운데 boot module을 담는 출력 chunk 하나다. |
