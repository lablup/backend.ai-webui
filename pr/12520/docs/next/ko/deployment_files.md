---
navTitle: 배포 설정 파일
---

<a id="custom-runtime-config-files"></a>

# 배포 설정 파일

배포 설정을 파일로 만들어 모델과 함께 모델 폴더에 둘 수 있습니다. 그러면 그 폴더를 배포하는 사람이 정할 것이 줄어듭니다. 두 파일 모두 없어도 됩니다.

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

1. 내용을 고쳐 `model-definition.yaml`로 저장합니다. `model-definition.yml`도 됩니다.
2. 모델 폴더의 맨 위에 [업로드](#uploading-model-definition-file-to-model-type-folder)합니다.
3. **Custom** 런타임으로 [리비전을 추가](deployment.md#add-revision)하고, **명령어**, **포트**, 시작 전 작업은 비워 둡니다.

파일 이름이나 위치가 다르면 [모델 정의 파일 경로](deployment_settings.md#advanced-settings)에 입력합니다.

<a id="model-definition-fields"></a>

### 항목

| 항목 | 필수 | 의미 |
|---|---|---|
| `name` | 예 | 모델 이름 |
| `model_path` | 예 | 복제본 안에서 모델이 있는 경로 |
| `service` | 모델을 서빙할 때 | 아래 항목을 담습니다 |
| `service.start_command` | 예 | 서버를 시작하는 명령어. 문자열로 쓰면 셸을 거치고, 목록으로 쓰면 셸 없이 실행됩니다. |
| `service.shell` | 아니요 | 명령어를 문자열로 썼을 때 사용할 셸. 생략하면 `/bin/bash`입니다. |
| `service.port` | 예 | 서버가 요청을 받는 포트 |
| `service.pre_start_actions` | 아니요 | 서버가 시작되기 전에 차례로 실행할 [동작](#prestart-actions) |
| `service.health_check` | 아니요 | 아래 항목을 담습니다. 생략하면 복제본을 확인하지 않습니다. |

`health_check`의 항목은 다음과 같습니다.

| 항목 | 기본값 | 의미 |
|---|---|---|
| `path` | 필수 | 확인할 때 호출하는 경로. 예: `/health` |
| `interval` | 10 | 확인하는 간격(초) |
| `max_retries` | 10 | 연속 실패를 허용하는 횟수 |
| `max_wait_time` | 15 | 응답 하나를 기다리는 시간(초) |
| `expected_status_code` | 200 | 정상 응답의 HTTP 상태 코드 |
| `initial_delay` | 60 | 시작한 복제본이 첫 확인에 성공해야 하는 시간(초). 성공하지 못하면 중지됩니다. 불러오는 데 오래 걸리는 모델이면 늘립니다. 예를 들어 파라미터가 700억 개 이상인 언어 모델에는 300을 씁니다. |

<a id="understanding-health-check-behavior"></a>

### 헬스 체크가 하는 일

사용자의 요청은 정상인 복제본에만 전달됩니다. 너무 자주 실패한 복제본은 빠지고, 확인에 다시 성공하면 돌아옵니다. 회복하지 못하면 제거될 수 있습니다.

![](images/health_check_app_proxy.svg)

복제본의 상태는 다음과 같이 바뀝니다.

![](images/health_check_state_machine.svg)

화면에 보이는 상태는 실제로 요청을 나누는 상태보다 늦게 바뀔 수 있습니다.

<a id="time-to-unhealthy"></a>

응답하지 않는 복제본은 다음 시간이 지나면 처리됩니다.

| 상황 | 걸리는 시간 | 기본값일 때 |
|---|---|---|
| 한 번도 성공하지 못함 | `initial_delay`. 복제본이 중지됩니다. | 60초 |
| 정상이었다가 응답하지 않음 | `interval × (max_retries + 1)`. 비정상으로 바뀝니다. | 110초 |

<a id="prestart-actions"></a>

### 시작 전 작업

동작마다 `action`에 이름을, `args`에 인수를 씁니다.

```yaml
pre_start_actions:
  - action: mkdir
    args:
      path: /models/tmp
```

| 동작 | 하는 일 | 인수 |
|---|---|---|
| `write_file` | 파일을 씁니다 | `filename`, `body`(내용), `mode`(권한, 생략하면 `644`), `append`(`true`면 파일 끝에 덧붙이고 `false`면 덮어씁니다) |
| `write_tempfile` | 이름이 `.py`로 끝나는 임시 파일을 씁니다 | `body`, `mode`(생략하면 `644`) |
| `run_command` | 명령어를 실행하고 출력과 오류를 돌려줍니다 | 목록으로 쓴 `command`. 예: `["python3", "-m", "http.server", "8080"]` |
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

| 항목 | 의미 |
|---|---|
| `image` | 이미지의 전체 이름. `architecture`도 함께 써야 적용됩니다. |
| `architecture` | 이미지의 CPU 아키텍처. 예: `x86_64`, `aarch64` |
| `resource_slots` | 복제본 하나의 자원. `cpu`, 단위를 붙인 `mem`, 그리고 `"cuda.shares"`(GPU 일부)나 `"cuda.device"`(GPU 전체) 같은 가속기입니다. 이름에 마침표가 있으면 따옴표로 묶습니다. |
| `environ` | 환경 변수. 값은 모두 문자열이어야 하므로 숫자는 따옴표로 묶습니다. |
| `resource_opts` | 공유 메모리 크기를 정하는 `shmem` 같은 추가 옵션 |

파일에 문법 오류가 있거나 값의 형식이 틀리면 그 폴더로 리비전을 만들 수 없습니다.

<a id="deployment-config-priority"></a>

### 적용되는 값

같은 값을 여러 곳에서 정했으면 아래 목록에서 뒤에 있는 것이 쓰입니다.

1. 배포 프리셋
2. `deployment-config.yaml`
3. 리비전을 추가할 때 입력하거나 API로 보낸 값

`resource_slots`, `resource_opts`, `environ`은 항목별로 합쳐집니다. 다시 정하지 않은 항목은 앞의 값을 유지합니다.

**고급 모드**의 창은 이미지, CPU, 메모리, 공유 메모리를 항상 직접 보냅니다. 파일에 있는 이 값들은 프리셋으로 배포할 때만 쓰입니다.

`deployment-config.yaml`이 없으면 예전에 쓰던 `service-definition.toml`을 읽습니다. 새 폴더에는 `deployment-config.yaml`을 쓰세요.

<a id="uploading-model-definition-file-to-model-type-folder"></a>

## 파일 업로드하기

1. 모델 폴더가 없으면 **사용 방식**을 **모델**로 정해 [폴더를 만듭니다](vfolder.md#create-storage-folder).
2. **데이터** 페이지에서 폴더 이름을 클릭합니다. 폴더를 찾으려면 **사용 방식** 필터를 **모델**로 바꿉니다.
3. 폴더의 맨 위에 [파일을 업로드](vfolder.md#explore-folder)합니다.

![](images/model_definition_file_upload.webp)

파일은 거기에서 바로 고칠 수도 있습니다. WebUI의 편집기는 구조가 잘못된 곳을 알려 주고, 그런 파일을 저장하기 전에 저장할지 묻습니다.
