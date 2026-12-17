# 0049 — Error boundary fallback policy

## Summary

- `react/`와 `packages/backend.ai-ui/`의 error boundary는 fallback으로 `null`을 render하지 않는다. ESLint가 이를 거부하고, `ErrorBoundaryWithNullFallback`은 삭제한다.
- component는 자신이 예상하는 error(validation, 설명할 수 있는 4xx, manager가 지원하지 않는 기능, 없는 데이터)를 자신의 visible state로 처리한다.
- card나 tab panel은 `BAIErrorBoundary`를 가진다. 그 밖의 것은 자신의 boundary를 갖지 않고, 예상하지 못한 error는 가장 가까운 바깥 boundary까지 propagate한다.

## Context

- PR #4430(FR-1578, 2025-10-22)이 helper와 선택적 banner 주위에서 app shell을 살려 두려고 `ErrorBoundaryWithNullFallback`을 추가했다. 이후 데이터를 보여 주는 component까지 퍼지면서, query가 실패하면 값이 흔적 없이 사라졌다. 불러오지 못한 mount permission 행은 permission이 없는 것처럼 보였다.
- 실패한 permission query는 값이나 action이 없는 것처럼 보이게 만들지 않고 boundary까지 도달해야 한다. 어떤 action을 막을지는 그 action을 가진 component가 정한다.

## Decision

- **Lint**: `packages/eslint-config-bai/react.js`의 `nullFallbackErrorBoundaryRestrictions`가 `*ErrorBoundary`의 `fallback={null}`과, `null`을 반환하는 `fallbackRender`·`FallbackComponent`를 거부한다. React와 BUI가 모두 사용한다.
- **card 또는 tab panel**: 내용을 `BAIErrorBoundary`로 감싸서, card나 tab 하나가 실패해도 페이지의 나머지는 쓸 수 있게 한다.
- **그 밖의 것**: modal, drawer, popover, inline piece(field 하나, button 하나, link 하나), 아무것도 render하지 않는 helper, banner는 자신의 boundary를 갖지 않는다.
- **기존 사용처**: 이 결정 이전에 `null`을 render하던 boundary는 모두 그대로 `null` fallback을 유지하고, 이 ADR을 적은 `eslint-disable-next-line` 주석이 붙은 inline `ErrorBoundary`로 둔다. 규칙은 새 코드에 적용되고, 기존 사용처는 다른 이유로 그 component를 고칠 때 정책에 맞춘다.

## Consequences

- 새 코드에서 실패한 modal, drawer, inline piece는 자신을 감싼 card, tab, 페이지를 함께 가져가고, 실패한 shell helper나 banner는 `/` route boundary 또는 `MainLayout` boundary를 통해 shell을 함께 가져간다.
- 기존 사용처 약 50곳은 고쳐지기 전까지 실패를 계속 숨긴다.
- `BAIErrorBoundary`가 error 상태인 동안 `WebUILink`는 full page load를 사용한다.

## 출처

- #11492, 2026-12-01 결정.
- `ErrorBoundaryWithNullFallback`을 도입한 PR #4430(FR-1578).
