---
navTitle: 빠른 시작
---

# 빠른 시작

Backend.AI 서버에서 Python 코드를 실행하고 결과를 남겨 봅니다. WebUI 주소와 계정이 필요합니다. 없으면 관리자에게 요청하세요.

파일을 보관할 스토리지 폴더와 코드를 실행할 연산 세션을 만듭니다. 세션은 잠시 쓰는 공간이라, 끝나면 폴더에 저장한 파일만 남습니다.

<a id="quickstart-log-in"></a>

## 1. 로그인하기

1. 브라우저에서 WebUI 주소를 엽니다.
2. **로그인 엔드포인트**를 묻는 화면이 나오면 Backend.AI 서버 주소를 입력하고 **계속**을 클릭합니다. WebUI 주소와 다를 수 있습니다. 서버 주소를 받지 못했으면 관리자에게 요청하세요.
3. 이메일이나 사용자 이름, 비밀번호를 입력하고 **로그인**을 클릭합니다.

로그인 창에 **가입하기**가 보이면 [계정을 직접 만들 수 있습니다](login.md#sign-up). 일회용 비밀번호를 묻는다면 [이중 인증으로 로그인하는 방법](login.md#otp-login)을 보세요.

<a id="quickstart-create-a-folder"></a>

## 2. 폴더 만들기

1. 사이드바에서 **데이터**를 클릭합니다.
2. **폴더 생성**을 클릭합니다. **새 폴더 추가** 창이 열립니다.
3. **대상 프로젝트**가 보이면 **내 프로젝트**를 선택합니다. 이곳에 만든 폴더는 나와 내가 공유한 사람, 관리자만 볼 수 있습니다.
4. **폴더 이름**에 `my-first-folder`를 입력합니다.
5. 나머지는 그대로 두고 **생성**을 클릭합니다. 목록에 폴더가 나타납니다.

<a id="quickstart-start-a-session"></a>

## 3. 세션 시작하기

1. 사이드바에서 **세션**을 클릭합니다.
2. **세션 시작**을 클릭합니다. **새 세션 시작** 화면이 열립니다.
3. 첫 단계인 **세션 타입**에서 **인터랙티브**를 그대로 두고 **다음**을 클릭합니다.
4. **실행 환경 / 버전**에서 Jupyter Notebook이 들어 있는 Python 환경을 선택합니다. 어느 환경에 있는지 모르면 관리자에게 물어보세요.
5. 자원 그룹과 자원 프리셋은 바꾸지 않고 **다음**을 클릭합니다.
6. **데이터 & 폴더**의 **폴더를 선택해주세요**를 열어 `my-first-folder`를 선택합니다. 아래 줄에 세션 안의 경로 `/home/work/my-first-folder`가 표시됩니다.

   ![=640px](images/launch_session_data.webp)

7. **검토로 건너뛰기**를 클릭합니다.
8. **데이터 & 폴더**에 `my-first-folder`가 있는지 확인하고 **시작**을 클릭합니다. 세션 목록이 열리고, 알림에 세션 상태가 표시됩니다. **마운트 된 폴더가 없습니다.** 창이 나오면 **취소**를 클릭하고, **데이터 & 폴더** 단계에서 폴더를 선택한 뒤 다시 **시작**을 클릭합니다.
9. 알림의 상태가 **RUNNING**이 될 때까지 기다립니다. 처음에는 서버가 실행 환경을 내려받느라 더 오래 걸릴 수 있습니다.

**PENDING**은 쓸 수 있는 자원이 생기기를 기다린다는 뜻입니다. 계속 바뀌지 않으면 [이 세션을 종료하고](#quickstart-clean-up) [더 작은 프리셋으로 다시 시작하세요](sessions_all.md#environments-and-resource-allocation).

<a id="quickstart-open-an-app"></a>

## 4. Jupyter Notebook에서 코드 실행하기

1. 알림에 있는 네 버튼 중 첫 번째인 **앱 다이얼로그 보기**를 클릭합니다. 알림이 사라졌다면 목록에서 세션 이름을 클릭하고 **세션 정보** 위쪽에서 같은 버튼을 클릭합니다.

   ![=480px](images/session_notification.webp)

2. **Jupyter Notebook**을 클릭합니다. 새 브라우저 탭에서 열립니다. 탭이 열리지 않으면 브라우저에서 WebUI의 팝업을 허용하고 다시 클릭합니다. **Jupyter Notebook**이 없으면 이 환경에 들어 있지 않은 것입니다. 세션을 종료하고 다른 Python 환경으로 다시 시작합니다.
3. Jupyter에서 `my-first-folder`를 엽니다. 이 폴더 밖에 저장한 파일은 세션이 끝나면 사라집니다.
4. **New**를 클릭하고 메뉴 맨 위에 있는 노트북 환경을 선택합니다.
5. 아래 코드를 입력하고 `Shift+Enter`를 누릅니다. 셀 아래에 결과가 나옵니다.

   ```python
   with open("hello.txt", "w") as f:
       f.write("Hello, Backend.AI!")
   print(open("hello.txt").read())
   ```

6. 노트북을 저장하고 탭을 닫습니다. 탭을 닫아도 세션은 계속 실행되지만, [오래 쓰지 않으면](session_idle_checks.md#idleness-checks) 서버가 종료할 수 있습니다.

<a id="quickstart-clean-up"></a>

## 5. 정리하기

실행 중인 세션은 아무 일도 하지 않아도 CPU, 메모리, GPU를 차지합니다. 다 썼으면 종료합니다.

:::danger
종료한 세션은 되돌릴 수 없습니다. 스토리지 폴더 밖에 있는 파일은 삭제됩니다.
:::

1. 사이드바에서 **세션**을 클릭하고 세션 이름을 클릭합니다. **세션 정보**가 열립니다.
2. 빨간 전원 버튼인 **세션 종료하기**를 클릭합니다.
3. 확인 창에서 **종료**를 클릭합니다. **강제 종료**는 선택하지 않습니다.
4. 사이드바에서 **데이터**를 클릭하고 `my-first-folder`를 클릭합니다. 노트북과 `hello.txt`가 그대로 있습니다.

폴더는 다음 세션에서 다시 쓸 수 있습니다. 필요 없으면 [휴지통으로 옮긴 뒤 삭제합니다](vfolder.md#vfolders).

<a id="quickstart-next-steps"></a>

## 다음에 할 일

| 하고 싶은 일 | 읽을 곳 |
|---|---|
| GPU를 고르거나, 명령을 끝까지 실행하는 배치 작업 돌리기 | [새 세션 시작하기](sessions_all.md#create_session) |
| 내 컴퓨터의 파일 올리기 | [폴더 탐색하기](vfolder.md#explore-folder) |
| 설치한 Python 패키지를 계속 쓰기 | [폴더에 pip 패키지 설치하기](mount_vfolder.md#using-pip-with-automountfolder) |
| 내 편집기나 터미널에서 작업하기 | [SSH나 SFTP로 접속하기](sftp_to_container.md#ssh-sftp-container) |
| 터미널에서 프로그램을 계속 실행해 두기 | [tmux 사용하기](session_apps.md#tmux_guide) |
| 다른 프로그램이 모델을 호출하게 하기 | [배포 만들기](deployment.md#create-deployment) |
| 이 매뉴얼에 나오는 용어 알아보기 | [주요 개념](overview.md#key-concepts) |
