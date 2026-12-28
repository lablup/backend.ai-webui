---
navTitle: 관리자 기능
---

<a id="admin-features"></a>
<a id="admin-menus"></a>

# 관리자 기능

슈퍼 관리자는 관리자 콘솔에서 클러스터 전체를 관리합니다. 로그인하면 바로 이 콘솔이 열립니다. 사용자의 작업은 세션에서 실행되고, 세션을 실행하는 서버를 에이전트라고 합니다.

모든 사용자가 쓰는 화면으로 가려면 오른쪽 위의 사용자 메뉴에서 **사용자 콘솔로 전환**을 클릭합니다. 돌아올 때는 같은 메뉴에서 **관리자 콘솔로 전환**을 클릭합니다.

![](../images/admin_user_page.webp)

프로젝트 관리자는 이 콘솔을 쓰지 않습니다. 사용자 콘솔의 [**프로젝트 설정**](#project-admin-features)에서 자기 프로젝트를 관리합니다.

<a id="admin-console-menu"></a>

## 관리자 콘솔의 메뉴

| 메뉴 | 하는 일 |
|---|---|
| **대시보드** | [클러스터 전체의 상태 보기](#admin-dashboard) |

**운영**

| 메뉴 | 하는 일 |
|---|---|
| **사용자** | [사용자 생성, 수정, 삭제](#create-and-update-users)와 [키페어(API 키) 관리](#manage-users-keypairs) |
| **프로젝트** | [프로젝트 생성, 동시에 쓸 자원의 한도 설정, 프로젝트 관리자 지정](#manage-projects) |
| **데이터** | 모든 사용자의 [스토리지 폴더](#vfolders) 보기 |
| **세션** | [모든 사용자의 세션을 찾아 종료하기](#admin-sessions), [대기 중인 세션의 순서 정하기](#unified-view-for-pending-sessions) |
| **배포** | [배포](#admin-deployments-page), [모델 스토어](#admin-model-store-management), [배포 프리셋](#deployment-presets), [런타임 파라미터](#runtime-variant-presets), [프로메테우스 프리셋](#prometheus-query-presets) 관리 |
| **실행 환경** | [이미지, 자원 프리셋, 레지스트리 관리](#manage-images) |
| **리저버** | Hugging Face의 모델을 가져와 모델 폴더에 넣기. [시스템 설정](#system-settings)에서 **Reservoir 사용**을 켜면 보임 |
| **스케줄러** | [사용자 사이에 자원을 공평하게 나누기](#fair-share-scheduler) |
| **자원 정책** | [키페어의 자원과 세션 수, 사용자와 프로젝트의 폴더 제한](#manage-resource-policy) |

**플레이그라운드**

| 메뉴 | 하는 일 |
|---|---|
| **채팅** | [배포한 모델과 대화해 보기](#chat-page) |

**인프라**

| 메뉴 | 하는 일 |
|---|---|
| **자원** | [서버와 자원 그룹](#manage-agent-nodes), [스토리지 호스트](#storages) 확인 |
| **관리** | [사용량 수치 바로잡기, 이미지 다시 불러오기, 오래된 데이터 정리](#server-management) |
| **진단** | [클러스터 설정에 문제가 있는지 확인](#diagnostics) |

**시스템**

| 메뉴 | 하는 일 |
|---|---|
| **RBAC 관리** | [역할을 만들어 사용자에게 할당](#rbac-management) |
| **브랜딩** | [색상, 로고, 폰트 바꾸기](#branding) |
| **정보** | [버전과 사용권 보기](#detailed-information) |
| **시스템 설정** | [도메인 사용자에게 적용되는 설정과 서버 설정 바꾸기](#system-settings) |

조직에 따라 일부 메뉴가 보이지 않거나, 플러그인으로 추가한 메뉴가 있을 수 있습니다.

<a id="admin-dashboard"></a>

## 대시보드

**대시보드**는 실행 중이거나 대기 중인 세션, 배포, 에이전트, 실패, 감사로그 등 클러스터 전체의 상태를 보여 줍니다. 카드를 배치하고 기간을 정하고 새로고침하는 방법은 [사용자 대시보드](#dashboard)와 같습니다. 처음에 보이지 않는 카드도 있습니다. 추가하려면 **수정**을 클릭하고 카드 목록에서 선택합니다.

![](../images/admin_dashboard.webp)

**노드별 GPU 사용률** 카드는 노드마다 선 하나로 실제 GPU 사용률(%)을 그립니다. CUDA GPU만 지원하며, 데이터는 [프로메테우스 프리셋](#prometheus-query-presets)에서 읽습니다. 프리셋이 없으면 카드에 **프리셋 생성** 버튼이 나옵니다. 클릭하면 바로 쓸 수 있는 쿼리가 채워진 창이 열립니다. 프리셋이 있는데도 그래프가 없으면 그 기간의 데이터가 프로메테우스에 없는 것입니다.

![=775px](../images/admin_dashboard_gpu_utilization_card.webp)
