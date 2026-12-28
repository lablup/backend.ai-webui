---
navTitle: SSH / SFTP 연결
---

<a id="ssh-sftp-container"></a>

# SSH / SFTP 연결

실행 중인 세션에 SSH로 연결하면 내 컴퓨터의 터미널이나 Visual Studio Code로 세션 안에서 작업하고, SFTP 프로그램으로 파일을 옮길 수 있습니다. [마운트한 폴더](sessions_all.md#data-and-storage)(`/home/work/<폴더 이름>`)에 둔 파일만 세션이 끝난 뒤에도 남습니다.

세션을 시작하기 전에 [사용자 설정](my_account.md#user-ssh-keypair-management)에서 SSH 키페어의 공개 키를 등록하세요. 개인 키는 내 컴퓨터에 둡니다. 이미 실행 중인 세션에는 새로 등록한 키가 들어가지 않으므로 세션을 새로 시작합니다. [Visual Studio Code](#for-visual-studio-code)는 비밀번호로 연결하므로 키가 없어도 됩니다.

<a id="open-ssh-connection"></a>

## 연결 열기

브라우저에서는 관리자가 **TCP 앱 표시**를 켠 경우에만 **SSH / SFTP**와 **Visual Studio Code (Desktop)** 앱이 나옵니다. 데스크톱 앱에는 항상 나옵니다.

1. **세션** 페이지에서 세션 이름을 클릭하고 **앱 다이얼로그 보기**를 클릭합니다. 업로드 세션에서는 대신 **SFTP 서버 사용**을 클릭하고 다음 단계를 건너뜁니다.
2. **SSH / SFTP**를 클릭합니다. 연결에 쓸 **사용자**, **호스트**, **포트**와 `sftp`, `scp`, `rsync` 명령이 나옵니다. 명령을 실행하기 전에 개인 키와 파일의 경로를 바꾸세요.

**SSH / SFTP**를 클릭해야 연결이 열립니다. 다시 열면 호스트와 포트가 바뀔 수 있으므로 늘 창에 나온 값을 쓰세요. 매번 같은 포트를 쓰려면 [**선호 포트**](session_apps.md#use_session)를 지정합니다. 관리자가 허용한 경우에만 보이며, 그 포트를 이미 다른 곳에서 쓰고 있으면 연결하지 못합니다.

창이 열리지 않으면 [연결 오류](#connection-errors)를 확인하세요.

<a id="for-linux-mac"></a>

## 터미널로 연결하기

창에 나온 호스트와 포트, 개인 키의 경로를 넣어 실행합니다.

```bash
export SESSION_HOST="<창에 나온 호스트>"
export SESSION_PORT="<창에 나온 포트>"
ssh -i ~/.ssh/id_ed25519 -p "$SESSION_PORT" \
  -o StrictHostKeyChecking=no \
  -o UserKnownHostsFile=/dev/null \
  "work@$SESSION_HOST"
```

세션의 계정은 보통 `work`이며 창에도 늘 `work`로 나옵니다. 세션의 이미지가 다른 계정을 쓴다면 이 부분을 바꿉니다.

키 파일의 권한이 너무 열려 있다는 경고가 나오면 `chmod 600 ~/.ssh/id_ed25519`를 실행하고 다시 연결합니다. `Permission denied (publickey)`가 나오면 개인 키가 등록한 공개 키와 짝인지, 키를 등록한 뒤에 시작한 세션인지 확인하세요.

다른 키로도 로그인하려면 세션의 터미널에서 `/home/work/.ssh/authorized_keys` 파일에 그 공개 키를 추가합니다. 이 파일은 세션이 끝나면 없어집니다.

<a id="for-windows-filezilla"></a>

## FileZilla로 파일 옮기기

Windows에서 하는 방법입니다. `.ppk` 키만 받는 프로그램을 쓴다면 먼저 PuTTYgen으로 개인 키를 변환합니다. PuTTYgen은 PuTTY와 함께 설치됩니다.

1. PuTTYgen의 **Conversions** 메뉴에서 **Import key**를 클릭하고 개인 키 파일을 엽니다.
2. **Save private key**를 클릭해 `my_key.ppk` 같은 이름으로 저장합니다.

![](images/puttygen_conversion.webp)

이제 FileZilla를 설정합니다.

1. FileZilla의 **설정**에서 **연결**, **SFTP**를 차례로 열고 개인 키 파일을 추가합니다. 키를 변환했다면 `.ppk` 파일을 추가합니다.

   ![=628px](images/filezilla_setting.webp)

2. **사이트 관리자**를 열고 새 사이트를 만듭니다. 프로토콜은 **SFTP**로 정하고, 호스트, 포트, 사용자는 창에 나온 값을 입력합니다.

   ![=798px](images/filezilla_site_setting.webp)

3. 연결합니다. 처음에는 호스트 키를 믿을지 묻습니다. **OK**를 클릭합니다.

<a id="for-visual-studio-code"></a>

## Visual Studio Code로 작업하기

내 컴퓨터의 Visual Studio Code에서 세션의 파일을 고치고 코드를 실행할 수 있습니다. 먼저 [Remote Development 확장 팩](https://aka.ms/vscode-remote/download/extension)을 설치하세요.

1. 세션의 앱 런처에서 **Visual Studio Code (Desktop)** 앱을 클릭합니다.
2. **Visual Studio Code 원격 연결 SSH 패스워드**를 복사합니다.
3. **로컬 Visual Studio Code 열기**를 클릭합니다. Visual Studio Code가 열리고 비밀번호를 묻습니다.
4. 비밀번호를 붙여넣습니다. 세션의 `/home/work`가 열립니다.

비밀번호가 나오지 않으면 세션의 터미널에서 `cat /home/work/.password`를 실행합니다.

### 버튼 없이 연결하기

1. 같은 창에서 `Host bai-vscode`로 시작하는 블록을 복사합니다.
2. `~/.ssh/config` 파일에 붙여넣습니다. Windows에서는 `C:\Users\<사용자 이름>\.ssh\config`입니다.
3. Visual Studio Code의 **View** 메뉴에서 **Command Palette...** 항목을 클릭하고 **Remote-SSH: Connect to Host...** 명령을 실행합니다.
4. `bai-vscode`를 선택합니다. 비밀번호를 물으면 창에 나온 비밀번호를 입력합니다.

![](images/vscode_remote_ssh_select_host.webp)

포트는 바뀔 수 있습니다. 나중에 연결이 되지 않으면 파일에서 예전 블록을 지우고 새 블록을 붙여넣으세요.

<a id="connection-errors"></a>

## 연결 오류

연결을 열지 못하면 알림에 이유가 나옵니다. 잠시 기다렸다가 앱을 다시 클릭하세요. 같은 메시지가 계속 나오면 표를 따릅니다. 관리자에게 알릴 때는 세션의 [자원 그룹](sessions_all.md#environments-and-resource-allocation) 이름도 함께 알려 주세요.

| 메시지 | 뜻 | 할 일 |
|---|---|---|
| **앱에 연결하지 못했습니다.** | 연결을 이어 주는 서버인 App Proxy에 브라우저가 접근하지 못했습니다. | 네트워크를 확인합니다. 그래도 안 되면 App Proxy가 실행 중인지, **App Proxy 서버 주소**가 맞는지 관리자에게 확인을 요청합니다. WebUI가 HTTPS를 쓰면 App Proxy도 HTTPS를 써야 합니다. |
| **서버가 응답하지 않았습니다 (HTTP 504).** | 연결 경로의 서버가 오류를 돌려주었습니다. 숫자는 다를 수 있습니다. | 관리자에게 숫자를 알립니다. |
| **서버가 제시간에 응답하지 않았습니다.** | 서버가 바쁘거나 방화벽이 연결을 막고 있습니다. | 서버, App Proxy, 방화벽을 확인해 달라고 관리자에게 요청합니다. |
| **프록시 서버가 아직 준비되지 않았습니다.** (데스크톱 앱에서는 **Proxy is not ready yet.**) | App Proxy가 쓸 수 있는 연결을 주지 않았습니다. 데스크톱 앱이라면 앱 안의 프록시가 아직 시작하는 중일 수 있습니다. | 데스크톱 앱에서는 몇 초 기다리거나 앱을 다시 시작합니다. 그 밖에는 관리자에게 App Proxy 확인을 요청합니다. |
| **프록시 직접 TCP 연결은 아직 지원되지 않습니다.** | 이 자원 그룹의 App Proxy는 SSH를 이어 주지 못합니다. Jupyter와 터미널은 쓸 수 있습니다. | TCP를 지원하는 App Proxy를 관리자에게 요청합니다. |
| **유효하지 않은 URL로 인해 앱을 실행할 수 없습니다.** | App Proxy가 준 주소를 WebUI가 읽지 못했습니다. | 관리자에게 알립니다. |
| **앱 서비스를 시작하지 못했습니다.** | 세션이 SSH 서비스를 시작하지 못했습니다. 이 문장 대신 서버가 보낸 메시지가 나올 때도 많습니다. | 관리자에게 알립니다. |
| **Worker not available.** | App Proxy에 SSH를 맡을 서버가 없거나, 남은 연결이 없습니다. | 쓰지 않는 세션을 종료합니다. 그래도 같으면 관리자에게 App Proxy를 확인해 달라고 요청합니다. |
| **현재 액세스 키로는 이 세션에 접근할 수 없습니다.** | 세션이 끝났거나, 다른 액세스 키로 시작한 세션입니다. | 세션이 아직 실행 중인지 확인합니다. 실행 중이면 그 세션을 시작한 액세스 키를 기본 액세스 키로 바꿉니다. |

처음 세 메시지는 [세션을 이미지로 저장](my_environments.md#save-session-commit)하는 동안에도 나올 수 있습니다. 저장이 끝난 뒤 다시 시도하세요.
