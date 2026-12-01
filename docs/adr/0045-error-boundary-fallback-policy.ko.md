# 0045 — Error boundary fallback policy

## Summary

- `react/`와 `packages/backend.ai-ui/`의 error boundary는 fallback으로 `null`을 render하지 않는다. ESLint가 이를 거부하고, `ErrorBoundaryWithNullFallback`은 삭제한다.
- component는 자신이 예상하는 error(validation, 설명할 수 있는 4xx, manager가 지원하지 않는 기능, 없는 데이터)를 자신의 visible state로 처리한다.
- 스스로 실패해도 되는 region(tab panel, drawer panel, modal body, section 등)은 `BAIErrorBoundary` 또는 Retry가 있는 `ErrorState` fallback을 가진다.
- 그 밖의 것은 자신의 boundary를 갖지 않고, 예상하지 못한 error는 가장 가까운 바깥 boundary까지 propagate한다.

## Context

- PR #4430(FR-1578, 2025-10-22)이 helper와 선택적 banner 주위에서 app shell을 살려 두려고 `ErrorBoundaryWithNullFallback`을 추가했다. 이후 데이터를 보여 주는 component까지 퍼지면서, query가 실패하면 값이 흔적 없이 사라졌다. 불러오지 못한 mount permission 행은 permission이 없는 것처럼 보였다.
- 실패한 permission query는 값이나 action이 없는 것처럼 보이게 만들지 않고 boundary까지 도달해야 한다. 어떤 action을 막을지는 그 action을 가진 component가 정한다.

## Decision

- **Lint**: `packages/eslint-config-bai/react.js`의 `nullFallbackErrorBoundaryRestrictions`가 `*ErrorBoundary`의 `fallback={null}`과, `null`을 반환하는 `fallbackRender`·`FallbackComponent`를 거부한다. React와 BUI가 모두 사용하고, 이를 끄는 파일은 없다.
- **Region**: `BAIErrorBoundary`를 쓰고, 기존 `key`·`resetKeys`·`onError`는 그대로 둔다. `EmptyState`가 너무 큰 곳(modal header, popover)에서는 `ErrorBoundary`가 ui-common `ErrorState`를 render하고, `button.Retry` action이 `resetErrorBoundary`를 호출한다.
- **Placement**: region은 이웃 없이 혼자 실패할 수 있을 때만 자신의 boundary를 가진다. 데이터를 가져오는 component마다 boundary가 필요하지는 않다.
- **그 밖의 것**: inline piece(field 하나, button 하나, link 하나), event handler, opener, tour, banner는 자신의 boundary를 갖지 않는다.

## Consequences

- 실패한 inline piece는 자신의 region을 함께 가져가고, 실패한 shell helper나 banner는 `/` route boundary 또는 `MainLayout` boundary를 통해 shell을 함께 가져간다.
- `BAIErrorBoundary`가 error 상태인 동안 `WebUILink`는 full page load를 사용한다.

## 출처

- #11492, 2026-12-01 결정.
- `ErrorBoundaryWithNullFallback`을 도입한 PR #4430(FR-1578).
