---
navTitle: 배포 설정 파일
---

<a id="custom-runtime-config-files"></a>

# 배포 설정 파일

배포 설정을 파일로 만들어 모델과 함께 모델 폴더에 둘 수 있습니다. 그러면 그 폴더를 배포할 때 입력할 값이 줄어듭니다. 파일은 다음 두 가지이며, 둘 다 없어도 됩니다.

| 파일 | 내용 |
|---|---|
| `model-definition.yaml` | 서버를 시작하고 확인하는 방법: 명령어, 포트, 헬스 체크 |
| `deployment-config.yaml` | 서버를 실행할 환경: 이미지, 자원, 환경 변수 |

**Custom**처럼 모델 폴더의 파일을 읽는 런타임에서만 쓰입니다. vLLM과 SGLang은 두 파일을 모두 무시합니다.

<a id="model-definition-guide"></a>

## 모델 정의 파일 쓰기

다음은 간단한 웹 서버를 시작하고 10초마다 확인하는 예입니다.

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
        - /models
        - "8000"
      port: 8000
      health_check:
        path: /
        interval: 10.0
        max_retries: 10
        max_wait_time: 15.0
        expected_status_code: 200
        initial_delay: 1800.0
```

1. 내용을 고쳐 `model-definition.yaml`로 저장합니다. `model-definition.yml`도 됩니다.
2. 모델 폴더의 맨 위에 [업로드](#uploading-model-definition-file-to-model-type-folder)합니다.
3. 배포가 없으면 [배포를 생성](deployment.md#create-deployment)하고, 배포가 실행할 설정인 [리비전을 추가](deployment.md#add-revision)합니다. 런타임은 **Custom**을 고르고 **명령어**, **포트**, 시작 전 작업은 비워 둡니다.
4. 배포의 상세 페이지에 **배포가 준비되었습니다.** 배너가 나올 때까지 기다립니다. 나오지 않으면 [배포가 시작되지 않을 때](deployment_manage.md#deployment-does-not-start)를 봅니다.

파일 이름이나 위치가 다르면 [모델 정의 파일 경로](deployment_settings.md#advanced-settings)에 입력합니다.

<a id="model-definition-fields"></a>

### 항목

| 항목 | 필수 | 의미 |
|---|---|---|
| `name` | 예 | 모델 이름 |
| `model_path` | 예 | 복제본 안에서 모델 폴더가 보이는 경로. **모델 폴더 마운트할 경로**를 바꾸지 않았으면 `/models`입니다. |
| `service` | 모델을 서빙할 때 | 아래 `service.` 항목들 |
| `service.start_command` | 예 | 서버를 시작하는 명령어. 문자열이나 목록으로 쓰며, `service.shell`에 정한 셸로 실행됩니다. 목록으로 쓰면 `$`나 `&&` 같은 문자가 글자 그대로 전달됩니다. |
| `service.shell` | 아니요 | 명령어를 실행할 셸. 생략하면 `/bin/bash`입니다. 이미지에 있는 셸이어야 합니다. 셸 없이 실행하려면 `shell: ""`로 씁니다. |
| `service.port` | 예 | 서버가 요청을 받는 포트 |
| `service.pre_start_actions` | 아니요 | 서버가 시작되기 전에 차례로 실행할 [동작](#prestart-actions) |
| `service.health_check` | 아니요 | 헬스 체크 설정. 항목은 다음 표에 있습니다. 생략하면 복제본을 확인하지 않습니다. |

`health_check`의 항목은 다음과 같습니다.

| 항목 | 기본값 | 의미 |
|---|---|---|
| `path` | 필수 | 확인할 때 호출하는 경로. 예: `/health` |
| `interval` | 10 | 확인하는 간격(초) |
| `max_retries` | 10 | 연속으로 이 횟수만큼 실패하면 비정상으로 바뀝니다 |
| `max_wait_time` | 15 | 응답 하나를 기다리는 시간(초) |
| `expected_status_code` | 200 | 정상 응답의 HTTP 상태 코드 |
| `initial_delay` | 1800 | 시작한 복제본이 첫 확인에 성공해야 하는 시간(초). 그때까지는 실패를 세지 않습니다. 시간 안에 성공하지 못하면 중지됩니다. 불러오는 데 더 오래 걸리는 모델이면 늘립니다. |

<a id="understanding-health-check-behavior"></a>

### 헬스 체크가 하는 일

사용자의 요청은 연결을 받는 복제본에만 전달됩니다. 연결은 받지만 응답하지 않는 복제본은 중지될 때까지 요청을 계속 받을 수 있습니다. 연속으로 너무 많이 실패한 복제본은 비정상으로 바뀝니다. 그러면 보통 1분 안에 중지되고 새 복제본으로 교체됩니다. 관리자가 자원 그룹에서 다르게 정했으면 그 설정을 따릅니다.

![](images/health_check_app_proxy.svg)

복제본의 상태는 다음과 같이 바뀝니다.

![](images/health_check_state_machine.svg)

복제본이 요청을 받을지는 화면에 보이는 상태로 정해지지 않습니다. 비정상인 복제본도 중지될 때까지는 요청을 받을 수 있습니다.

<a id="time-to-unhealthy"></a>

응답하지 않는 복제본은 다음 시간이 지나면 중지되거나 비정상으로 바뀝니다.

| 상황 | 걸리는 시간 | 기본값일 때 |
|---|---|---|
| 한 번도 성공하지 못함 | `initial_delay`. 복제본이 중지됩니다. | 30분 |
| 정상이었다가 응답하지 않음 | 서버가 종료된 때처럼 확인이 바로 실패하면 약 `interval × max_retries`. 서버가 멈춰 응답이 없으면 확인할 때마다 `max_wait_time`만큼 기다리므로 더 오래 걸립니다. 그 뒤 비정상으로 바뀝니다. | 약 100초, 서버가 멈췄으면 몇 분 |

<a id="prestart-actions"></a>

### 시작 전 작업

동작은 `service` 아래에 씁니다. 동작마다 `action`에 이름을, `args`에 인수를 씁니다.

```yaml
models:
  - name: "my-model"
    model_path: "/models"
    service:
      pre_start_actions:
        - action: mkdir
          args:
            path: /models/tmp
      start_command: "python /models/server.py"
      port: 8000
```

| 동작 | 하는 일 | 인수 |
|---|---|---|
| `write_file` | 파일을 씁니다. 같은 이름의 파일이 있으면 항상 새로 씁니다. | `filename`, `body`(줄 목록), `mode`(권한, 생략하면 `644`) |
| `write_tempfile` | 이름이 `.py`로 끝나는 임시 파일을 씁니다. 다른 동작에서 쓸 파일이면 이름을 정할 수 있는 `write_file`을 사용합니다. | `body`(내용, 문자열), `mode`(생략하면 `644`) |
| `run_command` | 데이터 준비처럼 스스로 끝나는 명령어를 실행합니다 | 목록으로 쓴 `command`. 예: `["python3", "/models/prepare.py"]` |
| `mkdir` | 폴더를 만듭니다 | `path` |
| `log` | 로그에 메시지를 남깁니다 | `message`, `debug`(`true`면 디버그 메시지) |

<a id="service-definition-file"></a>

## deployment-config.yaml로 기본값 정하기

1. 다음과 같은 파일을 `deployment-config.yaml`로 저장합니다.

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

2. 모델 폴더의 맨 위에 [업로드](#uploading-model-definition-file-to-model-type-folder)합니다.
3. 이 파일들을 읽는 런타임의 프리셋으로 [폴더를 배포](deployment.md#quick-deploy)합니다. **고급 모드**에서는 이미지, CPU, 메모리, 공유 메모리에 항상 창의 값이 쓰이고, 파일에 있는 값은 쓰이지 않습니다.

| 항목 | 의미 |
|---|---|
| `image` | 이 서버에 등록된 이미지의 전체 이름. 프리셋이 쓰는 이미지의 이름은 프리셋 옆의 ⓘ 버튼으로 볼 수 있고, 다른 이미지는 관리자에게 물어봅니다. `architecture`도 함께 써야 적용됩니다. |
| `architecture` | 이미지의 CPU 아키텍처. 예: `x86_64`, `aarch64` |
| `resource_slots` | 복제본 하나의 자원. `cpu`, 단위를 붙인 `mem`, 그리고 `"cuda.shares"`(GPU 일부)나 `"cuda.device"`(GPU 전체) 같은 가속기입니다. 이름에 마침표가 있으면 따옴표로 묶습니다. |
| `environ` | 환경 변수. 값은 모두 문자열이어야 하므로 숫자는 따옴표로 묶습니다. |
| `resource_opts` | 공유 메모리 크기를 정하는 `shmem` 같은 추가 옵션 |

파일에 문법 오류가 있거나 값의 형식이 틀리면 그 폴더로 리비전을 만들 수 없습니다. 프리셋으로 배포했다면 리비전이 없는 배포가 목록에 남습니다. 그 배포를 삭제하고, 파일을 고친 뒤 다시 배포합니다.

<a id="deployment-config-priority"></a>

### 적용되는 값

같은 값을 여러 곳에서 정했으면 아래 목록에서 뒤에 있는 것이 쓰입니다.

1. 배포 프리셋
2. `deployment-config.yaml`
3. 리비전을 추가할 때 입력하거나 API로 보낸 값

`resource_slots`, `resource_opts`, `environ`은 항목별로 합쳐집니다. 다시 정하지 않은 항목은 앞의 값을 유지합니다.

명령어와 포트는 리비전을 추가할 때 입력한 값이 `model-definition.yaml`의 값보다 우선합니다.

`deployment-config.yaml`이 없으면 예전에 쓰던 `service-definition.toml`을 읽습니다. 새 폴더에는 `deployment-config.yaml`을 쓰세요.

<a id="uploading-model-definition-file-to-model-type-folder"></a>

## 파일 업로드하기

1. 모델 폴더가 없으면 **사용 방식**을 **모델**로 정해 [폴더를 만듭니다](vfolder.md#create-storage-folder).
2. **데이터** 페이지에서 **사용 방식** 필터를 **모델**로 바꿔 폴더를 찾고, 폴더 이름을 클릭합니다.
3. 폴더의 맨 위에 [파일을 업로드](vfolder.md#explore-folder)합니다.

![](images/model_definition_file_upload.webp)

파일은 거기에서 바로 고칠 수도 있습니다. WebUI의 편집기는 구조가 잘못된 곳을 알려 주고, 그런 파일을 저장하기 전에 저장할지 묻습니다. 고친 내용은 이미 실행 중인 배포에는 적용되지 않습니다. 새 값을 쓰려면 [리비전을 추가](deployment.md#add-revision)합니다.
