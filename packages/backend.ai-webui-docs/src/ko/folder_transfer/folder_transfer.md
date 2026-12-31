---
navTitle: 파일 전송
---

# 파일 전송

## 파일 브라우저 사용하기


Backend.AI는 [FileBrowser](https://filebrowser.org)를 지원합니다. FileBrowser는 웹 브라우저에서 원격 서버의 파일을 관리하도록 도와주는 프로그램입니다. 특히 사용자의 로컬 머신에서 디렉토리를 업로드할 때 유용합니다.

현재 Backend.AI에서는 FileBrowser를 연산 세션 내에서 실행되는 애플리케이션 형태로 제공합니다. 따라서 다음과 같은 최소 조건이 필요합니다.

- 최소 1개 이상의 연산 세션을 생성할 수 있어야 합니다.
- 최소 CPU 1 core, 메모리 512 MB 이상의 여유 자원이 있어야 합니다.
- FileBrowser를 지원하는 이미지가 설치되어 있어야 합니다.
- 현재 프로젝트에 세션에 사용할 수 있는 자원 그룹이 있어야 합니다. SFTP 전용 자원 그룹은 사용할 수 있는 자원 그룹에 포함되지 않습니다. 사용할 수 있는 자원 그룹이 없으면 폴더 탐색기의 `파일브라우저 실행` 버튼이 비활성화됩니다.

FileBrowser는 두 가지 방법으로 사용할 수 있습니다.

- 스토리지 폴더의 파일 탐색기 대화 상자에서 FileBrowser를 실행합니다.
- 세션 페이지에서 FileBrowser 이미지로 연산 세션을 직접 생성합니다.

### 폴더 탐색기에서 FileBrowser 실행

데이터 페이지로 이동한 후 원하는 스토리지 폴더의 탐색기 대화 상자를 엽니다. 폴더 이름을 클릭하여 파일 탐색기를 엽니다.

![](../images/click_folder_name.webp)

탐색기 우측 상단의 `파일브라우저 실행` 버튼을 클릭합니다.

![](../images/folder_explorer.webp)

Backend.AI가 FileBrowser 전용 연산 세션을 생성하고 해당 세션의 알림을 표시합니다. 세션이 준비되면 알림의 **File browser 앱 실행하기** 버튼을 클릭하여 FileBrowser를 새 창에서 엽니다. 탐색기를 열었던 스토리지 폴더가 FileBrowser의 루트 디렉토리가 됩니다. FileBrowser 창에서 디렉토리와 파일을 자유롭게 업로드하고, 수정하고, 삭제할 수 있습니다.

![](../images/filebrowser_with_new_window.webp)
<!-- TODO: Capture FileBrowser or SFTP screenshots on an operational server -->

이 전용 연산 세션은 세션 페이지에 표시됩니다. 이 연산 세션을 삭제하는 것은 사용자의 몫입니다.

![](../images/filebrowser_in_session_page.webp)

:::note
FileBrowser 창을 실수로 종료하여 다시 열고자 한다면, 세션 페이지로 가서 해당
FileBrowser 연산 세션의 애플리케이션 버튼을 클릭하면 됩니다.

![=450px](../images/app_dialog_with_filebrowser.webp)
:::

### FileBrowser 이미지로 연산 세션 생성하기

FileBrowser를 지원하는 이미지를 선택하여 연산 세션을 직접 생성할 수도 있습니다. 스토리지 폴더에 접근하려면 최소 하나 이상의 스토리지 폴더를 마운트해야 합니다. 아무 스토리지 폴더를 마운트하지 않아도 FileBrowser 사용에는 문제가 없지만, 연산 세션이 종료되면 업로드하거나 수정한 모든 파일이 삭제됩니다.


:::note
FileBrowser의 루트 디렉토리는 `/home/work`입니다. 따라서 해당 연산 세션에
마운트된 모든 스토리지 폴더에 접근할 수 있습니다.
:::

### FileBrowser 기본 사용법

여기에서는 Backend.AI에서의 FileBrowser 기본 사용법을 소개합니다. FileBrowser의 대부분의 조작은 직관적이지만, 보다 자세한 안내가 필요하다면 [FileBrowser 공식 문서](https://filebrowser.org)를 참고하세요.

**FileBrowser로 로컬 디렉토리 업로드하기**

FileBrowser는 로컬 디렉토리의 트리 구조를 그대로 유지하면서 업로드하는 기능을 지원합니다. FileBrowser 창 우측 상단의 업로드 버튼을 클릭한 후 Folder 버튼을 클릭합니다. 로컬 파일 탐색 대화 상자가 나타나면 업로드하려는 디렉토리를 선택합니다.


:::note
읽기 전용 폴더에 파일을 업로드하는 경우, FileBrowser가 서버 에러를 표시합니다.
:::

![](../images/filebrowser_upload.webp)

다음과 같은 구조를 가진 폴더를 업로드해 보겠습니다.

```shell
foo
+-- test
|   +-- test2.txt
+-- test.txt
```

`foo` 디렉토리를 선택하면 디렉토리가 정상적으로 업로드됩니다.

![=796px](../images/filebrowser_upload_finished.webp)

드래그 앤 드롭으로 로컬 파일과 디렉토리를 업로드할 수도 있습니다.

**파일 또는 디렉토리를 다른 디렉토리로 이동하기**

FileBrowser에서 스토리지 폴더 내의 파일이나 디렉토리도 이동할 수 있습니다. 다음 단계를 따라 파일이나 디렉토리를 이동합니다.

1. FileBrowser에서 이동할 디렉토리 또는 파일을 선택합니다.

![=694px](../images/select_folders.webp)

2. FileBrowser 우측 상단의 `화살표` 버튼을 클릭합니다.

![](../images/click_arrow_icon.webp)

3. 이동할 대상 위치를 선택합니다.

![=266px](../images/select_the_destination.webp)

4. `Move` 버튼을 클릭합니다.

이동 작업이 정상적으로 완료됩니다.

![=708px](../images/moving_operation_in_filebrowser_finished.webp)


:::note
현재 FileBrowser는 연산 세션 내의 애플리케이션으로 제공됩니다.
세션을 생성하지 않고 독립적으로 실행할 수 있도록 업데이트할 계획입니다.
:::

## SFTP 서버 사용하기


Backend.AI는 데스크톱 앱과 웹 기반 WebUI 모두에서 SSH / SFTP 파일 업로드를 지원합니다. SFTP 서버를 사용하면 안정적인 데이터 스트림으로 파일을 빠르게 업로드할 수 있습니다.


:::note
시스템 설정에 따라, 파일 대화 상자에서 SFTP 서버를 실행하는 것이 허용되지
않을 수 있습니다.

현재 프로젝트에 사용자에게 표시되는 자원 그룹이 하나도 없으면 `SFTP 서버 사용` 버튼이 비활성화됩니다. SFTP 전용 자원 그룹은 일반 사용자에게 표시되지 않을 수 있으므로, 프로젝트에 SFTP 전용 자원 그룹이 있어도 버튼이 비활성화될 수 있습니다.
:::

### 데이터 페이지의 폴더 탐색기에서 SFTP 서버 실행

데이터 페이지로 이동한 후 원하는 스토리지 폴더의 파일 탐색기 대화 상자를 엽니다. 폴더 버튼 또는 폴더 이름을 클릭하여 파일 탐색기를 엽니다.

탐색기 우측 상단의 `SFTP 서버 사용` 버튼을 클릭합니다.

![](../images/folder_explorer.webp)

새로운 SFTP 세션이 자동으로 생성되고 해당 세션의 알림이 나타납니다. (이 세션은 자원 점유에 영향을 주지 않습니다.) 알림의 `SFTP 서버 사용` 버튼을 클릭하면 SSH / SFTP 연결 대화 상자가 열립니다.

![=800px](../images/SSH_SFTP_connection.webp)

연결을 위해 호스트와 포트 번호를 기억해 두고, 사용자 설정에 등록한 SSH 키페어의 개인 키를 사용하세요. 이후 대화 상자에 표시된 연결 예시 코드로 세션에 파일을 복사하거나, 다음 가이드를 참고할 수 있습니다: [SFTP 연결 가이드](#ssh-sftp-container). 파일을 보존하려면 스토리지 폴더로 파일을 전송해야 합니다. 또한 일정 시간 동안 전송이 없으면 세션이 자동으로 종료됩니다.


:::note
연결에는 사용자 설정에 등록한 SSH 공개 키가 사용됩니다.
자세한 내용은 [사용자 SSH 키페어 관리](#user-ssh-keypair-management) 섹션을 참고하세요.
:::
