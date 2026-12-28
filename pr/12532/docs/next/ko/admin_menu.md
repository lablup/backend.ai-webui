---
navTitle: 관리자 기능
---

<a id="admin-features"></a>
<a id="admin-menus"></a>

# 관리자 기능

관리자 콘솔은 슈퍼 관리자가 클러스터의 사용자, 작업, 서버를 관리하는 곳입니다. 슈퍼 관리자가 로그인하면 바로 열립니다.

모든 사용자가 쓰는 화면으로 가려면 오른쪽 위의 사용자 메뉴에서 **사용자 콘솔로 전환**을 클릭합니다. 돌아올 때는 같은 메뉴에서 **관리자 콘솔로 전환**을 클릭합니다.

![](images/admin_user_page.webp)

프로젝트 관리자는 이 콘솔을 쓰지 않습니다. 사용자 콘솔의 [**프로젝트 설정**](project_admin.md#project-admin-features)에서 자기 프로젝트를 관리합니다.

<a id="admin-console-menu"></a>

## 관리자 콘솔의 메뉴

| 메뉴 | 하는 일 |
|---|---|
| **대시보드** | [클러스터 전체의 상태 보기](#admin-dashboard) |

**운영**

| 메뉴 | 하는 일 |
|---|---|
| **사용자** | [사용자 생성, 수정, 삭제](admin_users.md#create-and-update-users)와 [키페어 관리](admin_credentials.md#manage-users-keypairs) |
| **프로젝트** | [프로젝트 생성, 제한 설정, 프로젝트 관리자 지정](admin_projects.md#manage-projects) |
| **데이터** | 모든 사용자의 [스토리지 폴더](vfolder.md#vfolders) 보기 |
| **세션** | [모든 사용자의 세션을 찾아 종료하기](admin_sessions.md#admin-sessions), 대기 중인 세션의 순서 정하기 |
| **배포** | [배포](admin_deployments.md#admin-deployments-page), [모델 스토어](admin_model_store.md#admin-model-store-management), [배포 프리셋](admin_deployment_presets.md#deployment-presets), [런타임 파라미터](admin_runtime_parameters.md#runtime-variant-presets), [프로메테우스 프리셋](admin_prometheus_presets.md#prometheus-query-presets) 관리 |
| **실행 환경** | [이미지, 자원 프리셋, 레지스트리 관리](admin_environments.md#manage-images) |
| **리저버** | 모델 아티팩트 관리. 클러스터에서 켜 둔 경우에만 보임 |
| **스케줄러** | [사용자 사이에 자원을 공평하게 나누기](admin_scheduler.md#fair-share-scheduler) |
| **자원 정책** | [키페어, 사용자, 프로젝트가 쓸 수 있는 양 제한](admin_resource_policies.md#manage-resource-policy) |

**플레이그라운드**

| 메뉴 | 하는 일 |
|---|---|
| **채팅** | [배포한 모델과 대화해 보기](chat.md#chat-page) |

**인프라**

| 메뉴 | 하는 일 |
|---|---|
| **자원** | [서버와 자원 그룹](admin_resources.md#manage-agent-nodes), [스토리지 호스트](admin_storage.md#storages) 확인 |
| **관리** | [사용량 수치 바로잡기, 이미지 다시 불러오기, 오래된 데이터 정리](admin_maintenance.md#server-management) |
| **진단** | [클러스터 설정에 문제가 있는지 확인](admin_diagnostics.md#diagnostics) |

**시스템**

| 메뉴 | 하는 일 |
|---|---|
| **RBAC 관리** | [역할을 만들어 사용자에게 할당](rbac_management.md#rbac-management) |
| **브랜딩** | [색상, 로고, 폰트 바꾸기](admin_branding.md#branding) |
| **정보** | [버전과 사용권 보기](admin_diagnostics.md#detailed-information) |
| **시스템 설정** | [도메인 사용자에게 적용되는 설정과 서버 설정 바꾸기](admin_system_settings.md#system-settings) |

조직에 따라 일부 메뉴가 보이지 않거나, 플러그인으로 추가한 메뉴가 있을 수 있습니다.

<a id="admin-dashboard"></a>

## 대시보드

**대시보드**는 실행 중이거나 대기 중인 세션, 배포, 에이전트, 실패, 감사로그 등 클러스터 전체의 상태를 보여 줍니다. 카드를 배치하고 기간을 정하고 새로고침하는 방법은 [사용자 대시보드](dashboard.md#dashboard)와 같습니다. 처음에 보이는 카드 말고도 목록에서 추가할 수 있는 카드가 더 있습니다.

![](images/admin_dashboard.webp)

**노드별 GPU 사용률** 카드는 노드마다 선 하나로 실제 GPU 사용률(%)을 그립니다. CUDA GPU만 지원하며, 데이터는 [프로메테우스 프리셋](admin_prometheus_presets.md#prometheus-query-presets)에서 읽습니다. 프리셋이 없어서 카드가 비어 있으면 카드의 **프리셋 생성**을 클릭합니다. 바로 쓸 수 있는 쿼리가 채워진 창이 열립니다.

![=775px](images/admin_dashboard_gpu_utilization_card.webp)
