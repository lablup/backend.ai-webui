---
navTitle: 클라이언트 패키지로 SSH 접속
---

<a id="establish-ssh-connection-with-backendai-client-package"></a>

# Backend.AI 클라이언트 패키지로 SSH 접속 설정

이 절에서는 그래픽 사용자 인터페이스(GUI)를 사용할 수 없는 환경에서 연산 세션에 SSH 접속을 설정하는 방법을 설명합니다.

일반적으로 연산 세션(컨테이너)을 실행하는 GPU 노드는 외부에서 직접 접근할 수 없습니다. 따라서 연산 세션에 SSH 또는 SFTP 접속을 하려면, 사용자와 세션을 잇는 터널을 생성하는 로컬 proxy를 실행해야 합니다. Backend.AI Client 패키지를 사용하면 이 과정을 비교적 간단하게 설정합니다.

<a id="prepare-backendai-client-package"></a>

## Backend.AI Client 패키지 준비

<a id="prepare-with-docker-image"></a>

### Docker 이미지로 준비

Backend.AI Client 패키지는 Docker 이미지로 제공됩니다. 다음 명령으로 Docker Hub에서 이미지를 가져옵니다.

```bash
docker pull lablup/backend.ai-client

# 특정 버전을 사용하려면 다음 명령으로 이미지를 가져올 수 있습니다:
docker pull lablup/backend.ai-client:${VERSION}
```

Backend.AI 서버 버전은 Web UI 우측 상단의 사람 아이콘을 클릭하면 나타나는 "Backend.AI에 대하여" 메뉴에서 확인합니다.

![=350px](images/check_backend_server_version.webp)

다음 명령으로 Docker 이미지를 실행합니다.

```bash
docker run --rm -it lablup/backend.ai-client bash
```

컨테이너에서 `backend.ai` 명령을 사용할 수 있는지 확인합니다. 사용 가능하면 도움말 메시지가 표시됩니다.

```bash
backend.ai
```

<a id="prepare-directly-from-host-with-a-python-virtual-environment"></a>

### Python 가상 환경으로 호스트에서 직접 준비

Docker를 사용할 수 없거나 사용하지 않으려면 Backend.AI Client 패키지를 호스트 머신에 직접 설치합니다. 사전 요구 사항은 다음과 같습니다.

- 필요한 Python 버전은 Backend.AI Client 버전에 따라 다를 수 있습니다. 호환성 매트릭스는 다음에서 확인하세요: https://github.com/lablup/backend.ai#python-version-compatibility.
- `clang` 컴파일러가 필요할 수 있습니다.
- `indygreg` Python 바이너리를 사용하는 경우 `zstd` 패키지가 필요할 수 있습니다.

패키지 설치에는 Python 가상 환경을 사용하는 것이 좋습니다. 한 가지 방법은 `indygreg` 리포지토리의 정적으로 빌드된 Python 바이너리를 사용하는 것입니다. 다음 페이지에서 로컬 머신 아키텍처에 맞는 바이너리를 다운로드하고 압축을 해제합니다.

- https://github.com/indygreg/python-build-standalone/releases
- 일반적인 x86 기반 Ubuntu 환경을 사용하는 경우, 다음과 같이 다운로드하고 압축을 해제합니다:

  ```bash
  $ wget https://github.com/indygreg/python-build-standalone/releases/download/20240224/cpython-3.11.8+20240224-x86_64-unknown-linux-gnu-pgo-full.tar.zst
  $ tar -I unzstd -xvf *.tar.zst
  ```

바이너리 압축을 해제하면 현재 디렉토리 아래에 `python` 디렉토리가 생성됩니다. 다음 명령으로 다운로드한 Python 버전을 확인합니다.

```shellsession
$ ./python/install/bin/python3 -V
Python 3.11.8
```

시스템의 다른 Python 환경에 영향을 주지 않도록 별도의 Python 가상 환경을 생성하는 것이 좋습니다. 다음 명령을 실행하면 `.venv` 디렉토리 아래에 Python 가상 환경이 생성됩니다.

```bash
./python/install/bin/python3 -m venv .venv
```

가상 환경을 활성화합니다. 새 가상 환경이 활성화되었으므로 `pip list` 명령을 실행하면 `pip`과 `setuptools` 패키지만 설치되어 있는 것을 확인할 수 있습니다.

```shellsession
$ source .venv/bin/activate
(.venv) $ pip list
Package    Version
---------- -------
pip        24.0
setuptools 65.5.0
```

이제 Backend.AI Client 패키지를 설치합니다. 서버 버전에 맞는 클라이언트 패키지를 설치합니다. 여기서는 버전이 23.09라고 가정합니다. `netifaces` 패키지와 관련된 설치 오류가 발생하면 `pip`과 `setuptools`의 버전을 낮춰야 할 수 있습니다. `backend.ai` 명령을 사용할 수 있는지 확인합니다.

```bash
(.venv) $ pip install -U pip==24.0 && pip install -U setuptools==65.5.0
(.venv) $ pip install -U backend.ai-client~=23.09
(.venv) $ backend.ai
```

<a id="setting-up-server-connection-for-cli"></a>

## CLI 서버 접속 설정

`.env` 파일을 생성하고 다음 내용을 추가합니다. `webserver-url`에는 브라우저에서 Web UI 서비스에 접속할 때 사용하는 동일한 주소를 입력합니다.

```bash
BACKEND_ENDPOINT_TYPE=session
BACKEND_ENDPOINT=<webserver-url>
```

다음 CLI 명령을 실행하여 서버에 접속합니다. 브라우저에서 로그인할 때 사용하는 이메일과 비밀번호를 입력합니다. 정상적으로 완료되면 `Login succeeded` 메시지가 표시됩니다.

```shellsession
$ backend.ai login
User ID: myuser@test.com
Password:
✓ Login succeeded.
```

<a id="sshscp-connection-to-computation-session"></a>

## 연산 세션에 SSH/SCP 접속

브라우저에서 데이터를 복사할 폴더를 마운트하여 연산 세션을 생성합니다. CLI로도 세션을 생성할 수 있지만, 편의를 위해 브라우저에서 생성했다고 가정합니다. 생성된 연산 세션의 이름을 기억해 둡니다. 여기서는 `ibnFmWim-session`이라고 가정합니다.

단순히 SSH 접속만 하려면 다음 명령을 실행합니다.

```shellsession
$ backend.ai ssh ibnFmWim-session
∙ running a temporary sshd proxy at localhost:9922 ...
work@main1[ibnFmWim-session]:~$
```

본인의 SSH 개인 키로 ssh 명령을 직접 실행하려면, 먼저 다음 명령을 실행하여 로컬 머신에서 연산 세션으로 가는 연결을 중계하는 로컬 proxy 서비스를 시작해야 합니다. `-b` 옵션으로 로컬 머신에서 사용할 포트(9922)를 지정합니다.

```shellsession
$ backend.ai app ibnFmWim-session sshd -b 9922
∙ A local proxy to the application "sshd" provided by the session "ibnFmWim-session" is available at:
tcp://127.0.0.1:9922
```

로컬 머신에서 다른 터미널 창을 엽니다. [SSH 키페어 관리](my_account.md#user-ssh-keypair-management)에 등록한 키페어의 개인 키로 다음과 같이 SSH 접속합니다. 로컬 proxy를 포트 9922에서 실행했으므로, 접속 주소는 127.0.0.1, 포트는 9922로 설정합니다. 접속 사용자 계정은 `work`을 사용합니다.

```shellsession
$ ssh \
-o StrictHostKeyChecking=no \
-o UserKnownHostsFile=/dev/null \
-i ~/.ssh/id_ed25519 \
-p 9922 \
work@127.0.0.1
Warning: Permanently added '[127.0.0.1]:9922' (RSA) to the list of known hosts.
work@
```

마찬가지로 `scp` 명령으로 파일을 복사합니다. 이 경우 세션이 종료된 후에도 파일을 보존하려면 연산 세션 내의 마운트된 폴더에 파일을 복사해야 합니다.

```shellsession
$ scp \
-o StrictHostKeyChecking=no \
-o UserKnownHostsFile=/dev/null \
-i ~/.ssh/id_ed25519 \
-P 9922 \
test_file.xlsx work@127.0.0.1:/home/work/myfolder/
Warning: Permanently added '[127.0.0.1]:9922' (RSA) to the list of known hosts.
test_file.xlsx
```

모든 작업이 완료되면 첫 번째 터미널에서 `Ctrl-C`를 눌러 로컬 proxy 서비스를 종료합니다.
