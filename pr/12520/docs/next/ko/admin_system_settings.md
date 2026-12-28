---
navTitle: 시스템 설정
---

<a id="system-settings"></a>

# 시스템 설정

관리자 사이드바 메뉴에서 **시스템 설정**을 선택하면 WebUI가 모든 사용자에게 어떻게 동작할지 관리할 수 있습니다. 이 페이지는 **시스템 설정**과 **환경 설정** 두 개의 탭으로 구성됩니다.

**시스템 설정** 탭에서 슈퍼 관리자는 로그인 방식, 세션 생성 옵션, 사이드바 메뉴 등 WebUI가 도메인의 모든 사용자에게 제공하는 옵션을 설정합니다. 변경한 값은 즉시 저장되어 모든 사용자에게 적용되며, **초기화**는 도메인에 저장된 모든 값을 삭제하여 각 설정을 기본값으로 되돌립니다. **JSON 설정**은 현재 설정을 JSON으로 보여주며, 파일로 내보내거나 파일에서 가져올 수 있습니다.

![](images/system_settings_page.webp)

**환경 설정** 탭에서는 Backend.AI 서버의 주요 설정을 볼 수 있습니다. 현재 설정을 변경하고 나열할 수 있는 여러 컨트롤을 제공합니다.

`Digest`, `Tag`, `None` 중 하나의 옵션을 선택하여 이미지 자동 설치 및 업데이트 규칙을 변경할 수 있습니다. `Digest`는 이미지의 무결성을 확인하고 중복된 레이어를 재사용하여 이미지 다운로드 효율성을 향상시키는 일종의 체크섬입니다. `Tag`는 이미지의 무결성을 보장하지 않기 때문에 개발 옵션 전용입니다.

:::note
각 규칙의 의미를 완전히 이해하지 않는 한 규칙 선택을 변경하지 마십시오.
:::

![](images/system_setting_about_image.webp)

**환경 설정** 탭에서는 설치된 가속기 플러그인도 확인할 수 있습니다. **플러그인**과 **엔터프라이즈 기능** 아래의 항목은 읽기 전용입니다. 매니저가 해당 자원 슬롯을 보고하면 항목이 체크되며, 이는 해당 플러그인이 설치되어 있다는 뜻입니다.

- **플러그인**: **오픈소스 CUDA GPU 지원**, **ROCm GPU 지원**
- **엔터프라이즈 기능**: **부분 GPU 가상화**, **TPU**, **IPU 지원**, **ATOM 지원**, **ATOM+ 지원**, **ATOM Max 지원**, **Rebel100**, **Gaudi 2 지원**, **Warboy 지원**, **RNGD**, **Hyperaccel LPU**, **Tenstorrent n300**, **Intel XPU 지원**, **Intel 분할 XPU**

Backend.AI는 다양한 벤더의 AI 가속기를 폭넓게 지원합니다:

- **NVIDIA**
  - Spark (GB10)
  - Blackwell (B300, B200, RTX PRO 6000 등)
  - Hopper (H200, H100 NVL 등)
  - Grace Superchip (GB300, GB200, GH200 등)
  - Turing (Titan RTX, RTX 8000, T4)
  - Ampere (A100, A40, A10 등)
  - Ada Lovelace (L40S, L4)
  - Jetson (TX, Xavier, Orin, Thor 등)
- **Intel**
  - Gaudi 3
  - Gaudi 2
  - Gaudi 1
  - Arc
- **AMD**
  - Instinct MI 시리즈 (MI300X 포함)
  - MI300A
  - MI250
- **Rebellions**
  - ATOM Max
  - ATOM+
  - REBEL
- **FuriosaAI**
  - RNGD
- **Tenstorrent**
  - Wormhole n150s
  - Wormhole n300s
- **Google**
  - TPU v7 (Ironwood)
  - Coral TPU v5p
  - Coral TPU v5e
  - TPU v4
- **Graphcore**
  - C600 IPU
  - Bow IPU
- **HyperAccel**
  - LPU
- **Groq**
  - LPU
- **Cerebras**
  - WSE-3

![](images/system_setting_about_scaling_plugins.webp)

**SSO 공급자** 섹션에서는 매니저의 SSO 플러그인을 설정합니다. **OpenID Connect**의 **설정**을 클릭하면 Keycloak, Microsoft Entra ID, Okta와 같은 OpenID Connect ID 공급자를 통한 로그인을 구성할 수 있습니다. 공급자의 디스커버리 URL 또는 개별 엔드포인트, 클라이언트 자격 증명, 로그인 후 사용자가 돌아올 WebUI 주소, 토큰 서명 비밀값, 그리고 로그인한 사용자를 도메인과 프로젝트에 할당하는 공급자 그룹 매핑을 지정합니다. 로그인 페이지에 표시되는 SSO 로그인 버튼은 **시스템 설정** 탭에서 별도로 설정합니다.

![](images/openid_connect_setting_modal.webp)

사용자가 멀티 노드 클러스터 세션을 시작하면 Backend.AI는 private 노드 간 통신을 지원하기 위해 오버레이 네트워크를 동적으로 생성합니다. 관리자는 해당 값이 네트워크 속도를 향상시킬 것이 확실한 경우 오버레이 네트워크의 Maximum Transmission Unit (MTU) 값을 설정할 수 있습니다.

![=374px](images/overlay_network_setting_dialog.webp)

:::note
Backend.AI Cluster 세션에 대한 자세한 내용은 [Backend.AI 클러스터 연산 세션](cluster_session.md#backendai-cluster-compute-session) 섹션을 참고하세요.
:::

Scheduler의 config 버튼을 클릭하여 작업 스케줄러별 구성을 편집할 수 있습니다. 스케줄러 설정의 값은 각 [자원 그룹](admin_resources.md#scheduling-methods)에 스케줄러 설정이 없을 때 사용할 기본값입니다. 자원 그룹별 설정이 있는 경우 이 값은 무시됩니다.

현재 지원되는 스케줄링 방법에는 `FIFO`, `LIFO`, `DRF`, `Fair Share`가 있습니다. 각 스케줄링 방법은 위의 [스케줄링 방법](admin_resources.md#scheduling-methods)과 정확히 동일합니다. 스케줄러 옵션에는 세션 생성 재시도가 포함됩니다. 세션 생성 재시도는 실패한 경우 세션을 생성하기 위한 재시도 횟수를 나타냅니다. 시도 횟수 내에 세션을 생성할 수 없으면 요청이 무시되고 Backend.AI가 다음 요청을 처리합니다. 현재 스케줄러가 `FIFO`인 경우에만 변경이 가능합니다.

![=374px](images/system_setting_dialog_scheduler_settings.webp)

:::note
더 광범위한 설정 컨트롤을 계속 추가할 예정입니다.
:::

:::note
시스템 설정은 기본 설정입니다. 자원 그룹에 특정 값이 있으면 시스템 설정에서 구성된 값이 재정의됩니다.
:::
