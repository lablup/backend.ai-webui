# 0065 — Deployments listed by kind, each kind through its own API

## Summary

- 세 콘솔의 배포 목록에 종류 탭 두 개를 둔다. 모델 배포(기본)와 기본 배포다.
- 모델 배포는 모델 배포 API 로 읽고 종료한다. 기본 배포는 배포 API 를 쓴다.
- 고른 종류는 `useTabQuerySnapshot`(ADR 0021)으로 URL 에 둔다(`?tab=`, 관리자 페이지는 `?kind=`).
- 두 종류는 배포 상세 주소를 함께 쓴다.

## Context

- **Two entities**: 서버는 같은 UUID 의 배포 위에 모델 배포를 두고, 그 배포를 `managedBy: MODEL_DEPLOYMENT` 로 표시한다. 모델 배포는 권한, 필터 입력, 정렬 입력이 배포와 다르다.
- **One list**: 각 콘솔은 모든 배포를 배포 API 로 읽어, 모델 배포와 기본 배포가 같은 열을 보였다.
- **Tabs already there**: 관리자 페이지 `/admin/deployments` 는 배포, 프리셋, 모델 카드 등에 이미 `?tab=` 을 쓴다.

## 설계도

```mermaid
flowchart LR
  list["deployment list of a console"]
  model["model tab"]
  general["general tab"]
  modelApi["scopedModelDeployments / adminModelDeployments"]
  api["scopedDeployments / adminDeployments"]
  detail["DeploymentDetailPage"]
  list --> model
  list --> general
  model -->|"rows: ModelDeployment.deployment"| modelApi
  general -->|"managedBy notEquals MODEL_DEPLOYMENT"| api
  model -->|"deploymentId"| detail
  general -->|"deploymentId"| detail
```

## Decision

### 1. 종류 탭 두 개, 종류마다 다른 API

- **Model tab**: `scopedModelDeployments`(관리자 페이지는 `adminModelDeployments`)로 읽고 `terminateModelDeployment` 로 종료한다.
- **General tab**: `scopedDeployments`(`adminDeployments`)를 `managedBy: { notEquals: MODEL_DEPLOYMENT }` 로 읽는다. 관리 주체가 없는 배포도 여기에 든다. 종료는 `terminateDeployment` 다.
- **One table**: 두 탭 모두 `Deployment` 행으로 `BAIModelDeploymentNodes` 를 그린다. 모델 탭은 모델과 런타임 열을 위해 모델 배포도 넘기고, 기본 탭은 이미지와 포트 열을 보인다.
- **Filter and order**: 탭은 자기 필터 입력에 있는 조건만 제공하고, URL 의 나머지 조건은 버린다. 모델 탭에는 라벨 조건과 복제본 조건이 없다.

### 2. URL 의 종류 탭

- **Values**: `model`, `general` 이다. 모르는 값이나 빈 값은 `model` 이다.
- **User and project admin lists**: key 는 `tab` 이다.
- **Admin page**: 종류 탭은 배포 탭 안의 두 번째 탭 묶음이고 key 는 `kind` 다. 페이지가 `useTabQuerySnapshot` 을 갖고 배포 탭에서만 `isActive` 로 두며, `kind` 를 그 탭의 다른 상태와 함께 지우고 되살린다.

### 3. 함께 쓰는 상세 주소

- **Detail**: 두 종류 모두 그 콘솔의 `deployments/:deploymentId` 를 연다.
- **Back to the list**: 목록은 자기 주소를 location state 의 `listHref` 로 넘기고, 그 목록으로 가는 breadcrumb 링크가 이 주소를 쓴다.

### 4. 배포 그룹

배포 그룹 탭은 공개 API 가 생기면 같은 탭 묶음의 세 번째 값이 된다.

## 대안과 기각 사유

- **One list with a kind column**: query 하나에 탭이 없다. 두 종류는 열, 필터, 권한이 달라 기각했다.
- **Every list through the deployment API, split by `managedBy`**: API 가 하나다. 모델 배포의 권한과 공유는 모델 배포에 있고 모델 리비전도 거기서 읽으므로 기각했다.
- **Kind as more values of the admin page's `tab`**: key 가 하나다. 종류는 프리셋이나 모델 카드와 나란한 화면이 아니라 배포 탭의 두 보기라서 기각했다.

## Consequences

- **No `managedBy`**: 서버가 기존 모델 배포를 모두 이관했으므로 `managedBy` 가 없는 배포는 일반 배포이고, 그 화면은 배포의 모델 칸을 읽지 않는다.
- **Detail opened without a list**: 주소나 대시보드 패널로 연 상세에서 목록으로 돌아가면 `managedBy` 로 읽은 그 배포 종류의 탭이다.

## 출처

- #11969 (에픽), 2026-12-24.

관련: [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.ko.md).
