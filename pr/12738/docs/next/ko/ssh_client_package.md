---
navTitle: 클라이언트 패키지로 SSH 접속
---

<a id="establish-ssh-connection-with-backendai-client-package"></a>

# 클라이언트 패키지로 SSH 접속하기

서버처럼 브라우저가 없는 컴퓨터에서는 Backend.AI의 명령줄 클라이언트로 세션에 접속할 수 있습니다. 브라우저를 쓸 수 있다면 [**SSH / SFTP** 앱](sftp_to_container.md#ssh-sftp-container)이 더 쉽습니다.

<a id="prepare-backendai-client-package"></a>

## 클라이언트 설치하기

클라이언트의 버전은 서버의 버전과 같아야 합니다. 서버 버전은 WebUI 오른쪽 위의 내 이름을 클릭하고 **Backend.AI에 대하여**를 클릭하면 나옵니다. Web UI 버전이 아니라 **Backend.AI Cluster** 뒤의 번호입니다.

<a id="prepare-directly-from-host-with-a-python-virtual-environment"></a>

### pip로 설치하기

최신 클라이언트에는 Python 3.13이 필요합니다. 더 높은 Python 버전에서는 아직 쓸 수 없습니다. 클라이언트의 다른 버전은 [클라이언트 문서](https://client-py.docs.backend.ai)에서 확인하세요. 서버가 최신이 아니면 아래의 `python3.13`을 서버 버전의 클라이언트에 필요한 Python 버전으로 바꿉니다.

```bash
export VERSION="<서버 버전>"
python3.13 -m venv .venv
source .venv/bin/activate
pip install -U pip
pip install "backend.ai-client==${VERSION}"
backend.ai --help
```

관리자가 끄지 않았다면 WebUI의 사용자 메뉴에 **다운로드**가 있습니다. **CLI** 탭에 서버 버전이 채워진 설치 명령이 나옵니다. 그 아래의 `export` 줄은 액세스 키로 로그인하는 방법이므로, 이 페이지의 순서를 따를 때는 빼세요.

이 탭에서 Python 없이 쓸 수 있는 실행 파일도 내려받을 수 있습니다. Linux용과 Apple 실리콘 Mac용이 있습니다. 보통 최신 버전이므로 서버 버전과 맞는지 확인하세요. 내려받은 파일에 `chmod +x`로 실행 권한을 주고, `backend.ai` 대신 그 파일을 실행합니다.

<a id="prepare-with-docker-image"></a>

### Docker로 실행하기

보통은 [클라이언트를 pip로 설치](#prepare-directly-from-host-with-a-python-virtual-environment)하세요. 이 이미지는 일부 버전에만 있습니다. Docker에서 이미지를 찾을 수 없다고 나오면 pip로 설치합니다.

```bash
export VERSION="<서버 버전>"
docker run --rm -it "lablup/backend.ai-client:${VERSION}" bash
```

아래 순서는 컨테이너 안에서 따라 합니다. 컨테이너에서 나오면 컨테이너와 그 안의 파일이 삭제됩니다. 컨테이너 안에 연 포트에는 접속할 수 없으므로, [SSH와 SCP 명령을 직접 쓰려면](#use-your-own-ssh-and-scp-commands) 클라이언트를 pip로 설치하세요.

<a id="setting-up-server-connection-for-cli"></a>

## 로그인하기

1. 클라이언트를 실행할 폴더에 `.env` 파일을 만듭니다. 주소는 브라우저에서 WebUI를 열 때 쓰는 주소이며, `https://webui.example.com`처럼 뒤의 경로는 뺍니다.

   ```bash
   BACKEND_ENDPOINT_TYPE=session
   BACKEND_ENDPOINT="<WebUI 주소>"
   ```

2. WebUI에서 쓰는 이메일 주소와 비밀번호로 로그인합니다.

   ```shellsession
   $ backend.ai login
   User ID: user@example.com
   Password:
   ✓ Login succeeded.
   ```

<a id="sshscp-connection-to-computation-session"></a>

## 세션에 접속하기

실행 중인 세션의 이름이 필요합니다. 이름은 **세션** 페이지에서 확인합니다. 아래 예에서는 `my-session`입니다. 복사한 파일을 남기려면 [폴더를 마운트](sessions_all.md#data-and-storage)한 세션을 쓰세요.

세션의 셸을 열려면 다음 명령을 실행합니다. 키를 등록하지 않아도 접속됩니다.

```bash
backend.ai ssh my-session
```

[사용자 설정](my_account.md#user-ssh-keypair-management)에 공개 키를 등록했다면 개인 키의 경로를 덧붙입니다.

```bash
backend.ai ssh my-session -i ~/.ssh/id_ed25519
```

<a id="use-your-own-ssh-and-scp-commands"></a>

### SSH와 SCP 명령을 직접 쓰기

개인 키는 [사용자 설정](my_account.md#user-ssh-keypair-management)에 등록한 공개 키와 짝이어야 합니다. 키는 세션을 시작하기 전에 등록해야 합니다.

1. 내 컴퓨터의 9922번 포트를 세션에 연결하고, 명령을 실행한 채로 둡니다.

   ```bash
   backend.ai app my-session sshd -b 9922
   ```

2. 다른 터미널에서 `work` 사용자로 그 포트에 접속합니다.

   ```bash
   ssh -i ~/.ssh/id_ed25519 -p 9922 \
     -o StrictHostKeyChecking=no \
     -o UserKnownHostsFile=/dev/null \
     work@127.0.0.1
   ```

3. 마운트한 폴더로 파일을 복사하려면 같은 포트로 `scp`를 실행합니다. `myfolder`는 폴더의 이름으로 바꿉니다.

   ```bash
   scp -i ~/.ssh/id_ed25519 -P 9922 \
     -o StrictHostKeyChecking=no \
     -o UserKnownHostsFile=/dev/null \
     test_file.xlsx work@127.0.0.1:/home/work/myfolder/
   ```

4. 다 쓰면 첫 번째 터미널에서 `Ctrl+C`를 눌러 연결을 닫습니다.
