---
navTitle: 문제 해결
---

# 문제 해결

아래 제목에서 증상을 찾으세요. 다음 문제는 다른 페이지에서 설명합니다.

- [로그인할 수 없을 때](login.md#if-you-cannot-log-in)
- [SSH나 SFTP가 연결되지 않을 때](sftp_to_container.md#connection-errors)
- [채팅 모델이 답하지 않을 때](chat.md#model-connection-settings)

다른 문제라면 언제 무엇을 하다가 어떤 메시지가 나왔는지 관리자에게 알립니다.

<a id="offline-banner"></a>

## 네트워크나 서버에 문제가 있다는 배너가 나올 때

| 배너 | 뜻 | 할 일 |
|---|---|---|
| 빨간색: **오프라인: 네트워크 연결이 없습니다.** | 내 컴퓨터가 네트워크에 연결되어 있지 않습니다. | 네트워크에 다시 연결합니다. 배너는 몇 초 안에 저절로 사라집니다. |
| 노란색: **서버 응답이 지연되고 있습니다. 잠시만 기다려 주세요.** | 서버가 느립니다. | 기다립니다. 계속 나오면 관리자에게 알립니다. |

배너 없이 페이지마다 오류가 나오면 서버가 멈췄을 수 있습니다. 관리자에게 문의합니다.

<a id="refresh-failure-notice"></a>

## 일부 내용을 새로 고치지 못했다는 알림이 나올 때

페이지 위쪽에 **일부 내용을 새로 고치지 못했습니다. 이전 내용이 표시됩니다.** 알림이 나오면 지금 보는 내용의 일부가 예전 것일 수 있습니다.

1. **다시 시도**를 클릭합니다. 새로 고침에 성공하면 알림이 사라집니다.
2. 알림이 그대로 있으면 네트워크 연결을 확인합니다.
3. 그래도 같으면 관리자에게 알립니다.

열어 둔 폴더의 버튼이 비활성화되고 **권한을 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.** 메시지가 나오면, 폴더를 닫았다가 다시 엽니다.

<a id="route-error-pages"></a>
<a id="pages-you-cannot-open"></a>

## 페이지 대신 오류 화면이 열릴 때

| 메시지 | 뜻 | 할 일 |
|---|---|---|
| **요청하신 페이지를 찾을 수 없습니다.** | 그런 주소의 페이지가 없습니다. 오래되었거나 잘못 입력한 링크입니다. | 사이드바에서 페이지를 열고 즐겨찾기를 새로 저장합니다. |
| **프로젝트 '...'를 찾을 수 없거나 접근 권한이 없습니다.** | 주소에 있는 프로젝트의 구성원이 아니거나, 그런 프로젝트가 없습니다. | 상단 바에서 다른 프로젝트를 선택하거나, 관리자에게 추가를 요청합니다. |
| **선택 가능한 프로젝트가 없습니다.** | 아직 어느 프로젝트에도 속하지 않았습니다. | 관리자에게 프로젝트에 추가해 달라고 요청합니다. |
| **허가되지 않은 접근입니다.** | 내 역할로는 열 수 없는 페이지입니다. | 필요한 페이지라면 관리자에게 문의합니다. |

![](images/project_not_found_or_no_access.webp)

**요청하신 페이지를 찾을 수 없습니다.** 화면과 **허가되지 않은 접근입니다.** 화면에는 내가 쓸 수 있는 첫 페이지로 가는 버튼도 나옵니다.

<a id="reload-the-page"></a>

## 페이지가 깨져 보이거나 목록이 예전 내용일 때

1. `Ctrl+R`로 페이지를 새로 고칩니다. Mac에서는 `Cmd+R`입니다. 데스크톱 앱에서도 됩니다.
2. 그래도 같으면 캐시 없이 새로 고칩니다. Chrome에서는 `Ctrl+Shift+R`, Mac에서는 `Cmd+Shift+R`입니다.
3. 여전히 깨져 보이면 [지원하는 버전](installation.md#supported-browsers)의 브라우저인지 확인합니다.

<a id="jupyter-does-not-open"></a>

## Jupyter Notebook이 열리지 않을 때

터미널 같은 다른 앱이 열린다면 직접 설치한 Jupyter가 방해하는 것일 수 있습니다. 모든 세션의 `/home/work/.local`에 마운트되는 폴더에 pip로 Jupyter를 설치하면 이런 일이 생깁니다.

1. Jupyter Notebook이 열리지 않는 세션에서 터미널을 열고 `pip list --user`를 실행합니다. 폴더에 있는 패키지 가운데 그 세션의 Python 버전에 설치된 것만 나옵니다.
2. 목록에 있는 것 가운데 `notebook`과 이름이 `jupyter`로 시작하는 패키지만 삭제합니다. 예를 들어 `pip uninstall jupyterlab`을 실행합니다. 다른 패키지는 그대로 남습니다.
3. 새 세션을 시작하고 거기서 Jupyter Notebook을 엽니다.
4. 그래도 열리지 않으면 그 폴더의 [자동 마운트](mount_vfolder.md#automount-folder)를 끄고 새 세션을 하나 더 시작합니다. 이때는 폴더에 있는 다른 패키지도 세션에서 쓸 수 없습니다.

Jupyter를 설치한 적이 없거나 다른 앱도 열리지 않으면 관리자에게 알립니다.

<a id="install_pip_pkg"></a>

## 설치한 Python 패키지가 다음 세션에 없을 때

pip로 설치한 패키지는 `/home/work/.local`에 들어가고, 이곳은 세션과 함께 삭제됩니다. 모든 세션에 마운트되는 [폴더에 패키지를 보관](mount_vfolder.md#using-pip-with-automountfolder)합니다.

<a id="installing_apt_pkg"></a>

## apt나 yum으로 패키지를 설치할 수 없을 때

이 명령에는 `sudo`가 필요한데, 세션에서는 보통 허용되지 않습니다.

패키지가 필요하면 관리자에게 문의합니다.

<a id="sftp-disconnection"></a>

## SFTP 전송이 중간에 멈출 때

데스크톱 앱에서 연 연결은 앱을 거칩니다. 앱을 닫으면 전송도 멈춥니다. 앱을 닫지 않았다면 [연결 오류](sftp_to_container.md#connection-errors)를 보세요.

1. 데스크톱 앱을 다시 실행하고 로그인합니다.
2. 세션에서 [SSH / SFTP](sftp_to_container.md#ssh-sftp-container)를 다시 엽니다. 연결은 저절로 돌아오지 않습니다.
3. 전송을 다시 시작하고, 끝날 때까지 앱을 열어 둡니다.

<a id="admin-troubleshooting"></a>

## 관리자가 해결할 문제

<a id="users-cannot-open-apps"></a>

### 사용자가 앱을 열 수 없을 때

아무도 앱을 열 수 없다면 App Proxy를 먼저 확인합니다. App Proxy는 세션의 앱을 브라우저에 연결하는 서버 프로그램입니다. 다시 시작하거나, 서버를 설치한 사람에게 요청합니다. SSH나 SFTP만 안 된다면 정확한 메시지를 물어보고 [연결 오류](sftp_to_container.md#connection-errors)에서 찾습니다.

<a id="used-resources-do-not-match"></a>

### 사용 중인 자원이 실행 중인 세션과 맞지 않을 때

컨테이너나 네트워크에 문제가 생긴 뒤에 수치가 어긋날 수 있습니다. 슈퍼 관리자로 **관리** 페이지를 열고 [**사용량 재계산**](admin_maintenance.md#server-management)을 클릭합니다.

<a id="pushed-image-does-not-appear"></a>

### 새 이미지가 보이지 않을 때

레지스트리에 이미지를 올려도 Backend.AI가 스스로 알아차리지 못합니다. 슈퍼 관리자가 **실행 환경**에서 [레지스트리를 다시 스캔](admin_environments.md#manage-docker-registry)하거나, [**관리**](admin_maintenance.md#server-management)에서 모든 레지스트리를 다시 스캔합니다.
