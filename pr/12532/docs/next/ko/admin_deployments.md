---
navTitle: 배포
---

<a id="admin-deployments-page"></a>
<a id="admin-serving-page"></a>

# 배포

슈퍼 관리자는 여기서 모든 프로젝트의 배포(모델을 API로 제공하는 서비스)를 찾고, 수정하고, 삭제합니다. 관리자 콘솔에서 **배포**를 엽니다.

다른 탭에서는 사용자가 배포할 때 고를 모델과 설정을 준비합니다.

| 탭 | 하는 일 |
|---|---|
| **모델 스토어 관리** | 모델 스토어에 [모델 공개하기](admin_model_store.md#admin-model-store-management) |
| **프로메테우스 프리셋** | 오토스케일링 규칙에 쓸 [메트릭 정의하기](admin_prometheus_presets.md#prometheus-query-presets) |
| **배포 프리셋** | 사용자가 모델을 배포할 때 쓸 [설정 준비하기](admin_deployment_presets.md#deployment-presets) |
| **런타임 파라미터** | 런타임(vLLM처럼 모델을 서빙하는 프로그램)마다 [파라미터 정의하기](admin_runtime_parameters.md#runtime-variant-presets) |

<a id="find-a-deployment"></a>

## 배포 찾기

1. **배포** 탭을 엽니다. **서빙 중**인 배포가 나옵니다.
2. 찾는 배포가 없으면 **일시 중지됨**이나 **종료됨**으로 바꿉니다. 일시 중지된 배포는 복제본 수를 0으로 설정한 배포이고, 삭제한 배포는 **종료됨**에 나옵니다.
3. 필터로 이름이나 엔드포인트 URL 등을 검색하거나, **라벨** 열의 라벨을 클릭합니다.

배포마다 자원 그룹, 도메인, 프로젝트를 보려면 테이블 설정에서 이 열을 켭니다.

<a id="admin-deployment-detail-page"></a>

## 배포 확인하거나 수정하기

- 복제본, 리비전, 감사로그를 보려면 배포 이름을 클릭합니다. 이 화면은 [배포 관리하기](deployment_manage.md#deployment-detail-page)에서 설명합니다.
- 지금 실행 중인 설정을 보려면 **리비전** 열의 번호를 클릭합니다.
- 배포를 바꾸려면 **배포 수정**(연필 아이콘)을 클릭합니다. 이름, **목표 복제본 수**, **태그**를 바꿀 수 있습니다. 이미지나 자원을 바꾸려면 [새 리비전을 추가](deployment_manage.md#deployment-detail-page)합니다.

<a id="admin-delete-a-deployment"></a>

## 배포 삭제하기

:::danger
삭제한 배포는 복구할 수 없고, 엔드포인트도 더 이상 응답하지 않습니다. 모델 폴더와 그 안의 파일은 남습니다. 소유자에게 먼저 알리세요.
:::

1. 이름 옆의 **배포 삭제**(휴지통 아이콘)를 클릭합니다.
2. 배포 이름을 입력하고 **삭제**를 클릭합니다.
