# 0047 — Router state updates outside React transitions

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- WebUI는 React Router 7(`react-router-dom`과 `react-router` 7.18.7)을 쓰고, React Router 6에서의 내비게이션 렌더링을 그대로 유지한다.
- `App.tsx`는 `<RouterProvider router={router} useTransitions={false} />`를 렌더링한다. 그래서 router는 모든 location 변경을 `React.startTransition` 안이 아니라 urgent update로 commit한다.
- 내용이 suspend하는 route로 이동하면 가장 가까운 `<Suspense>` boundary가 React Router 6에서처럼 fallback을 보여 준다.
- `RouterProvider`를 렌더링하는 test도 `useTransitions={false}`를 넘겨, 앱과 같은 방식으로 router를 실행한다.
- **Out of scope**: 내비게이션에 [transition](#용어)을 도입하는 것은 다루지 않는다.

## Context

- **Version 6 behaviour**: React Router 6은 `future.v7_startTransition` flag가 있을 때만 router state update를 `React.startTransition`으로 감쌌다. WebUI는 이 flag를 켠 적이 없으므로 location 변경이 즉시 commit되었고, suspend하는 page는 `<Suspense>` fallback을 보여 주었다.
- **Version 7 default**: React Router 7은 이 flag를 없앴다. `useTransitions`가 `undefined`이면 `RouterProvider`가 state update마다 `React.startTransition`으로 감싼다. 그러면 React는 새 route가 suspend를 멈출 때까지 이전 화면을 유지한다. `BAIButton` `action`처럼 component 자신의 transition이 pending인 동안에는 React가 router의 transition을 그보다 먼저 commit하지 않는다.
- **Code that depends on version 6 behaviour**: ADR 0021 section 6은 nuqs가 router 변경을 transition 안에서 적용하므로, router가 tab을 바꾸는 host가 nuqs 대신 `useWebUILocation().search`를 읽게 한다. version 7 기본값에서는 router location도 transition 안에서 갱신된다. `UserSettingsModalOpener`, `FolderExplorerOpener`, `RecentlyCreatedSession`, `useCreateActionArrival`의 test는 async action이 pending인 동안 이동하며, router가 transition 안에서 동작하면 실패한다.
- **Upgrade trigger**: 2026-12-01에 공개된 `react-router` 보안 권고 두 건, route matching의 ReDoS와 open redirect에는 수정된 6.x 릴리스가 없다.

## 설계도

```mermaid
flowchart LR
  nav["router.navigate 또는 Link 클릭"]
  router["DataRouter<br/>새 state 계산"]
  provider["RouterProvider<br/>useTransitions false"]
  tree["Route element<br/>suspend 시 Suspense fallback"]
  nav -- "location" --> router
  router -- "subscribe callback: 새 state" --> provider
  provider -- "setState, urgent update" --> tree
```

## Decision

### 1. React Router 7 with transitions turned off

- **Prop**: `react/src/App.tsx`는 `RouterProvider`에 `useTransitions={false}`를 넘긴다. 7.18.7에서 provider의 state callback은 이때 `React.startTransition`과 `useOptimistic` 밖에서 `setStateImpl(newState)`를 직접 호출한다. `flushSync`나 view transition을 요청한 내비게이션은 router의 별도 분기를 타며, WebUI는 이를 쓰지 않는다.
- **Entry point**: `RouterProvider`는 계속 `react-router-dom`에서 import한다. `react-router-dom`은 `ReactDOM.flushSync`를 연결하는 `react-router/dom` build를 re-export한다.
- **Imports**: 애플리케이션 코드는 계속 `react-router-dom`에서 import한다. nuqs adapter `nuqs/adapters/react-router/v7`이 `react-router`에서 import하므로 `react/package.json`에 `react-router`도 넣는다. 두 패키지는 설치된 한 벌로 resolve된다.

### 2. Tests run the router the way the app does

- **Test prop**: `*.test.tsx`의 모든 `RouterProvider`는 `useTransitions={false}`를 넘긴다. 이를 검사하는 것은 review뿐이며 lint rule은 없다.
- **MemoryRouter**: `MemoryRouter`를 쓰는 test는 기본값을 유지하므로 router를 transition 안에서 실행한다. 앱 코드는 `MemoryRouter`를 렌더링하지 않고, 그런 test는 내비게이션 로딩 상태를 검사하지 않는다.

## 대안과 기각 사유

- **Accept the version 7 default**: prop이 필요 없다. 하지만 suspend하는 page로 이동하면 fallback 대신 이전 page가 화면에 남고, async action이 pending인 동안의 이동이 commit되지 않으므로 기각한다.
- **`useTransitions={true}`**: pending location을 `useOptimistic`으로 보여 준다. 하지만 새 route를 여전히 transition 안에서 렌더링하므로 fallback이 보이지 않아 기각한다.
- **Stay on React Router 6 with an allowlist entry**: 코드를 바꾸지 않는다. 하지만 어떤 6.x 릴리스도 GHSA-7m2v-44vx-v55w나 GHSA-x8j4-g9rr-8j87을 고치지 않으므로 기각한다.

## Consequences

- **Prop removal**: `App.tsx`에서 `useTransitions={false}`를 지우면 모든 page의 로딩 상태가 바뀌고 ADR 0021의 tab 읽기가 깨진다. 그런 변경에는 새 ADR이 필요하다.
- **Relative links in splat routes**: React Router 7은 `path: '*'` route 안의 상대 경로를 전체 URL 기준으로 resolve한다. `routes.tsx`의 `path: '*'` route 네 개는 `UnknownRoutePage`를 렌더링한다. 그 안의 유일한 이동은 `Page404`의 버튼이며, `getPathFromMenuKey`가 준 절대 경로나 `/start`로 이동하므로 바뀐 링크가 없다.

## 출처

- #11547(이 업그레이드)과 #11544(GHSA-x8j4-g9rr-8j87 allowlist 항목을 두었던 audit gate).
- React Router 7.15.0 changelog: `unstable_useTransitions`가 `useTransitions`로 안정화되었다.
- `react-router` 7.18.7의 `RouterProvider`(React Router 저장소의 `lib/components.tsx`).
- 결정일: 2026-12-02.
- 관련: [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.ko.md).

## 용어

| Term       | Meaning                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------- |
| transition | `React.startTransition`으로 표시한 React state update다. React는 이 update가 suspend 없이 렌더링될 때까지 현재 화면을 유지한다. |
