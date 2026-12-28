---
navTitle: 배포 설정 파일
---

<a id="custom-runtime-config-files"></a>

# Custom 런타임 구성 파일

<a id="model-definition-guide"></a>

## 모델 정의 파일 생성하기

:::note
모델 정의 파일의 이름은 직접 지정할 수 있습니다. 모델 정의 파일 경로 입력란을 비워 두면 시스템은 `model-definition.yml` 또는 `model-definition.yaml`을 사용합니다.
:::

모델 정의 파일은 Backend.AI 시스템이 추론용 세션을 자동으로 시작, 초기화하고 필요에 따라 스케일링할 때 필요한 설정 정보를 담고 있는 파일입니다. 이 파일을 추론 서비스 엔진을 담고 있는 컨테이너 이미지와는 독립적으로 모델 타입 폴더에 저장합니다. 이를 통해 모델을 실행하는 엔진이 다양한 모델을 필요에 따라 바꿔가며 서비스할 수 있도록 하며, 모델이 변경될 때마다 컨테이너 이미지를 새로 빌드 및 배포하지 않아도 되도록 해줍니다. 네트워크 스토리지에서 직접 모델 정의와 모델 데이터를 불러오므로, 오토스케일링 시 배포 과정을 더 단순화 및 효율화할 수 있습니다.

모델 정의 파일은 다음과 같은 형식을 따릅니다.

```yaml
models:
  - name: "simple-http-server"
    model_path: "/models"
    service:
      start_command:
        - python
        - -m
        - http.server
        - --directory
        - /home/work
        - "8000"
      port: 8000
      health_check:
        path: /
        interval: 10.0
        max_retries: 10
        max_wait_time: 15.0
        expected_status_code: 200
        initial_delay: 60.0
```

**모델 정의 파일에 대한 키-값 설명**

:::note
"(필수)" 표시가 없는 필드는 선택사항입니다.
:::

- `name` (필수): 모델의 이름을 정의합니다.
- `model_path` (필수): 모델이 정의된 경로를 지정합니다.
- `service`: 서비스될 파일들에 대한 정보를 구성하는 항목입니다
  (명령 스크립트 및 코드 포함).

   - `pre_start_actions`: `start_command` 이전에 실행되는 작업입니다. 이러한 작업들은
     구성 파일 생성, 디렉토리 설정, 초기화 스크립트 실행 등을 통해 환경을 준비합니다.
     작업은 정의된 순서대로 순차적으로 실행됩니다.

      - `action`: 수행할 작업 유형입니다. 사용 가능한 작업 유형과 해당 파라미터는
        [사전 시작 작업](#prestart-actions)을 참조하세요.
      - `args`: 작업별 파라미터입니다. 각 작업 유형마다 다른 필수 인수가 있습니다.

   - `start_command` (필수): 배포에서 실행될 명령을 지정합니다.
     문자열 또는 문자열 목록으로 지정할 수 있습니다.
   - `port` (필수): 모델 서비스를 위한 컨테이너 포트입니다 (예: `8000`, `8080`).
   - `health_check`: 모델 서비스의 주기적인 상태 모니터링을 위한 구성입니다.
     이 설정이 구성되면, 시스템은 자동으로 서비스가 올바르게 응답하는지 확인하고
     비정상 인스턴스를 트래픽 라우팅에서 제거합니다.

      - `path` (필수): 상태 확인 요청을 위한 HTTP 엔드포인트 경로입니다 (예: `/health`, `/v1/health`).
      - `interval` (기본값: `10.0`): 연속적인 상태 확인 간의 시간(초 단위)입니다.
      - `max_retries` (기본값: `10`): 서비스를 `UNHEALTHY`로 표시하기 전에
        허용되는 연속 실패 횟수입니다. 이 임계값을 초과하기 전까지 서비스는 계속 트래픽을 받습니다.
      - `max_wait_time` (기본값: `15.0`): 각 상태 확인 HTTP 요청의 타임아웃 시간(초 단위)입니다.
        이 시간 내에 응답이 없으면 확인은 실패로 간주됩니다.
      - `expected_status_code` (기본값: `200`): 정상 응답을 나타내는 HTTP 상태 코드입니다.
        일반적인 값: `200` (OK), `204` (No Content).
      - `initial_delay` (기본값: `60.0`): 컨테이너 생성 후 상태 확인을 시작하기 전에
        대기하는 시간(초 단위)입니다. 이는 모델 로딩, GPU 초기화 및 서비스 워밍업에 시간을 제공합니다.
        대형 모델의 경우 더 높은 값을 설정하세요 (예: 70B+ LLM의 경우 `300.0`).

**상태 확인 동작 이해하기**

상태 확인 시스템은 개별 모델 서비스 컨테이너를 모니터링하고, 상태에 따라 트래픽 라우팅을 자동으로 관리합니다.

**① AppProxy: 트래픽 라우팅 제어**

![](images/health_check_app_proxy.svg)

**② Manager: 상태 관리 및 eviction**

![](images/health_check_state_machine.svg)

:::note
내부 상태 정보(트래픽 라우팅에 사용됨)는 사용자 인터페이스에 표시되는
상태와 즉시 동기화되지 않을 수 있습니다.
:::

**UNHEALTHY가 되기까지의 시간**:

- 초기 시작 시: `initial_delay + interval × (max_retries + 1)`

  기본값 예시: 60 + 10 × 11 = **170초** (약 3분)

- 운영 중(정상 상태 이후): `interval × (max_retries + 1)`

  기본값 예시: 10 × 11 = **110초** (약 2분)

<a id="prestart-actions"></a>

**Backend.AI 배포에서 지원되는 서비스 작업 설명**

- `write_file`: 지정된 파일 이름으로 파일을 생성하고 내용을 추가하는 작업입니다.
  기본 액세스 권한은 `644`입니다.

   - `arg/filename`: 파일 이름 지정
   - `body`: 파일에 추가할 내용 지정
   - `mode`: 파일의 액세스 권한 지정
   - `append`: 파일 내용의 덮어쓰기 또는 추가를 `True` 또는 `False`로 설정

- `write_tempfile`: 임시 파일 이름(`.py`)으로 파일을 생성하고 내용을 추가하는 작업입니다.
  모드 값이 지정되지 않은 경우 기본 액세스 권한은 `644`입니다.

   - `body`: 파일에 추가할 내용 지정
   - `mode`: 파일의 액세스 권한 지정

- `run_command`: 명령을 실행한 결과가 오류를 포함하여 다음 형식으로 반환됩니다
  (`out`: 명령 실행 출력, `err`: 명령 실행 중 오류 발생 시 오류 메시지)

   - `args/command`: 실행할 명령을 배열로 지정 (예: `python3 -m http.server 8080` 명령은 ["python3", "-m", "http.server", "8080"]이 됩니다)

- `mkdir`: 입력 경로로 디렉토리를 생성하는 작업입니다

   - `args/path`: 디렉토리를 생성할 경로 지정

- `log`: 입력 메시지로 로그를 출력하는 작업입니다

   - `args/message`: 로그에 표시할 메시지 지정
   - `debug`: 디버그 모드인 경우 `True`, 그렇지 않으면 `False`로 설정

## 모델 정의 파일을 모델 타입 폴더에 업로드

모델 정의 파일(`model-definition.yml`)을 모델 타입 폴더에 업로드하려면
가상 폴더를 생성해야 합니다. 가상 폴더를 생성할 때 기본 `general` 타입 대신
`model` 타입을 선택하세요. 폴더 생성 방법에 대한 지침은 데이터 페이지의
[스토리지 폴더 생성](vfolder.md#create-storage-folder) 섹션을 참조하세요.

![=650px](images/model_type_folder_creation.webp)

폴더를 생성한 후, 데이터 페이지에서 검색 필터의 **사용 방식** 속성을 **모델**로 설정하고
최근에 생성한 모델 타입 폴더 아이콘을 클릭하여 폴더 탐색기를 열고
모델 정의 파일을 업로드합니다.
폴더 탐색기 사용 방법에 대한 자세한 내용은
[폴더 탐색](vfolder.md#explore-folder) 섹션을 참조하세요.

![](images/model_type_folder_list.webp)

![](images/model_definition_file_upload.webp)

<a id="service-definition-file"></a>

## 배포 사전 구성 (`deployment-config.yaml`)

모델 폴더에 `deployment-config.yaml` 파일을 배치하여 모델에서 배포를 생성할 때 사용하는 리소스, 환경 및 런타임 설정을 미리 구성할 수 있습니다. 파일이 존재하면 해당 값들이 **기본값**으로 사용되며, 배포 시점에 설정하는 모든 항목(리비전 추가 양식 또는 API 요청)이 이를 재정의합니다.

:::note
같은 폴더에 있는 `service-definition.toml`(TOML 형식) 파일도 폴백으로 읽히지만 **더 이상 권장되지 않습니다** — 모델 폴더에는 `deployment-config.yaml`을 사용하세요.
:::

이 파일은 **Custom**처럼 모델 폴더에서 설정을 읽는 런타임 변형에서만 읽습니다. `vLLM`, `SGLang` 등 다른 변형에서는 무시됩니다.

`deployment-config.yaml`은 **선택 사항**이며, 파일이 없어도 모델을 배포할 수 있습니다. 파일이 있지만 구문 오류나 잘못된 타입의 값이 있으면 리비전을 생성할 수 없습니다. 모델 및 추론 서버를 설명하는 선택 사항인 `model-definition.yaml`과 함께 사용하면 관리자는 모델과 함께 합리적인 기본값을 제공할 수 있습니다.

값은 우선순위가 가장 낮은 것부터 가장 높은 것까지 다음 순서로 결정됩니다.

1. **배포 프리셋** — 프리셋을 사용하는 경우 프리셋의 값입니다.
2. **`deployment-config.yaml`** — 프리셋의 값을 재정의합니다.
3. **배포 시점 입력**(리비전 추가 양식 / API 요청) — 모든 항목을 재정의합니다.

`resource_slots`, `resource_opts`, `environ`은 키 단위로 병합되므로, 재정의하지 않은 키는 기존 값을 유지합니다.

```yaml title="deployment-config.yaml"
image: "example.com/model-server:latest"
architecture: "x86_64"

resource_slots:
  cpu: 4
  mem: "16gb"
  "cuda.shares": "0.5"

environ:
  MODEL_NAME: "example-model-name"

resource_opts:
  shmem: "8g"
```

**필드 참조**

- `image`: 컨테이너 이미지의 전체 경로입니다(예: `example.com/model-server:latest`). `architecture`도 함께 설정해야 적용됩니다.
- `architecture`: 이미지의 CPU 아키텍처입니다(예: `x86_64`, `aarch64`).
- `resource_slots`: 각 복제본에 할당되는 연산 리소스입니다.
   - `cpu`: CPU 코어 수입니다(예: `4`, `8`).
   - `mem`: 단위 접미사가 붙은 메모리 양입니다(예: `"16gb"`).
   - `"cuda.shares"` / `"cuda.device"`: 분할 또는 전체 GPU 할당입니다. 점을 포함하는 키는 따옴표로 감쌉니다.
- `environ`: 추론 서버 컨테이너로 전달되는 환경 변수입니다.
- `resource_opts`: `shmem`(공유 메모리 크기)과 같은 추가 리소스 옵션입니다.
