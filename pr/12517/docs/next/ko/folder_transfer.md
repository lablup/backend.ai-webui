---
navTitle: 파일 전송
---

<a id="transfer-files"></a>

# 파일 전송

내 컴퓨터와 스토리지 폴더 사이에서 파일을 옮기는 방법은 세 가지입니다.

| 하려는 일 | 방법 |
|---|---|
| 파일 몇 개나 하위 폴더 하나 전송하기 | [폴더 탐색기](vfolder.md#explore-folder)의 **업로드**와 **다운로드** |
| 파일을 다른 하위 폴더로 옮기거나 여러 폴더를 함께 다루기 | FileBrowser |
| 많은 파일이나 큰 파일을 전송하거나 `scp`, `rsync`로 복사하기 | SFTP 서버 |

FileBrowser와 SFTP 서버는 각각 별도의 세션에서 실행됩니다. 창을 닫아도 세션은 계속 실행됩니다. 다 쓴 뒤에는 [세션을 종료](session_page.md#delete_session)합니다.

폴더 탐색기의 업로드는 페이지를 닫거나 새로고침하면 멈추고, 다음에는 처음부터 다시 시작합니다.

<a id="using-filebrowser"></a>

## FileBrowser 사용하기

[FileBrowser](https://filebrowser.org)를 쓰면 브라우저 창에서 스토리지 폴더의 파일을 관리합니다.

<a id="execute-filebrowser-from-folder-explorer-dialog"></a>

### 폴더에서 FileBrowser 열기

1. **데이터** 페이지에서 폴더 이름을 클릭합니다.
2. 폴더 탐색기 오른쪽 위의 **파일브라우저 실행**을 클릭합니다. 세션이 시작되고 알림에 진행 상태가 표시됩니다.
3. 세션이 준비되면 알림에서 **File browser 앱 실행하기**를 클릭합니다. 새 창에 FileBrowser가 열리고 폴더의 파일이 보입니다.

![](images/filebrowser_with_new_window.webp)
<!-- TODO: Capture FileBrowser or SFTP screenshots on an operational server -->

세션의 자원을 직접 정하려면 버튼 옆의 메뉴를 열고 **설정 후 실행**을 선택합니다.

창을 닫았다면 **세션** 페이지의 이 세션에서 다시 엽니다.

**파일브라우저 실행**이 비활성화되어 있으면 버튼에 마우스를 올려 이유를 확인합니다. 다음 조건이 필요합니다.

- 현재 프로젝트에 세션용 자원 그룹이 있어야 합니다. SFTP 전용 자원 그룹만으로는 안 됩니다.
- 현재 프로젝트에 폴더의 스토리지 호스트에서 폴더를 마운트할 권한이 있어야 합니다.
- FileBrowser를 지원하는 이미지가 설치되어 있어야 합니다.

버튼이 활성화되어 있어도 이 이미지를 실행할 자원이 남아 있지 않으면 세션이 시작되지 않습니다.

목록의 조건이 맞지 않으면 상단 바에서 다른 프로젝트를 선택하거나 관리자에게 요청합니다.

<a id="create-a-compute-session-with-filebrowser-image"></a>

### 여러 폴더를 FileBrowser로 보기

1. **FileBrowser** 이미지나 FileBrowser를 지원하는 다른 이미지로 [세션을 시작](sessions_all.md#start-a-new-session)하면서 필요한 폴더를 마운트합니다.
2. 세션이 준비되면 [앱 런처](session_apps.md#use_session)에서 **FileBrowser**를 엽니다.

FileBrowser에는 `/home/work`가 열리고 여기에 마운트한 폴더가 모두 보입니다. 마운트한 폴더 밖의 파일은 세션이 끝나면 없어집니다.

<a id="basic-usage-examples-of-filebrowser"></a>

### FileBrowser에서 파일 업로드하고 옮기기

- 하위 폴더까지 통째로 업로드하려면 오른쪽 위의 업로드 버튼을 클릭하고 **Folder**를 선택합니다. 파일이나 폴더를 창으로 끌어다 놓아도 됩니다.
- 하위 폴더는 폴더 탐색기에서도 통째로 다운로드할 수 있습니다. 이름 옆의 **다운로드**를 클릭하면 압축 파일 하나로 받습니다.
- 항목을 옮기려면 항목을 선택하고 오른쪽 위의 화살표 버튼을 클릭합니다. 옮길 위치를 고르고 **Move**를 클릭합니다.

읽기 전용으로 마운트된 폴더에 업로드하면 서버 오류가 납니다. 다른 기능은 [FileBrowser 문서](https://filebrowser.org)에 있습니다.

<a id="using-sftp-server"></a>

## SFTP 서버 사용하기

SFTP 서버를 실행하면 내 컴퓨터의 SSH, SFTP 클라이언트로 스토리지 폴더에 접속합니다.

먼저 사용자 설정의 [SSH 키페어 관리](my_account.md#user-ssh-keypair-management)에서 SSH 공개 키를 등록합니다. 접속할 때는 짝이 되는 개인 키를 씁니다.

<a id="execute-sftp-server-from-folder-explorer-dialog-in-data-page"></a>

### SFTP로 폴더에 접속하기

1. **데이터** 페이지에서 폴더 이름을 클릭합니다.
2. 폴더 탐색기 오른쪽 위의 **SFTP 서버 사용**을 클릭합니다. 세션이 시작되고 알림에 진행 상태가 표시됩니다. 이 세션은 자원 사용량에 영향을 주지 않습니다.
3. 알림에서 **SFTP 서버 사용**을 클릭합니다. **SSH / SFTP 연결** 창이 열립니다.
4. 창에 나온 **호스트**와 **포트**로 접속하거나 **접속 예제**의 명령을 복사해 씁니다. SFTP 프로그램을 쓴다면 사용자 이름은 `work`로 하고 개인 키 파일을 지정합니다.

:::warning
파일은 `/home/work/<폴더 이름>` 안에 복사합니다. 다른 위치에 둔 파일은 세션이 끝나면 없어집니다. 세션을 종료하기 전에 폴더 탐색기에 파일이 보이는지 확인합니다.
:::

동시에 실행할 수 있는 업로드 세션의 수는 제한되어 있습니다. 한동안 전송이 없으면 자동으로 종료될 수 있습니다. **세션** 페이지의 **업로드 세션**에서 관리합니다.

**SFTP 서버 사용**이 비활성화되어 있으면 버튼에 마우스를 올려 이유를 확인합니다. 다음 조건이 필요합니다.

- 현재 프로젝트에 내가 볼 수 있는 자원 그룹이 있어야 합니다.
- 현재 프로젝트에 폴더의 스토리지 호스트에서 폴더를 마운트할 권한이 있어야 합니다.
- 그 스토리지 호스트에 SFTP용 자원 그룹이 있고, SFTP용 이미지가 설치되어 있어야 합니다.

목록의 조건이 맞지 않으면 상단 바에서 다른 프로젝트를 선택하거나 관리자에게 요청합니다.

이미 작업에 쓰고 있는 세션에 접속하려면 [SSH / SFTP 연결](sftp_to_container.md#ssh-sftp-container)을 따릅니다.
