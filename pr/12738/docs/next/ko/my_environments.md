---
navTitle: 나의 실행 환경
---

<a id="my-environments"></a>

# 나의 실행 환경

실행 중인 세션을 설치한 패키지까지 이미지로 저장해 두고, 그 이미지로 새 세션을 시작할 수 있습니다. 저장한 이미지는 **나의 실행 환경** 페이지에 나옵니다. 다른 사용자에게는 보이지 않지만 관리자는 볼 수 있습니다.

이미지로 저장하는 기능은 처음에는 꺼져 있습니다. 세션 상세 정보 패널에 **컨테이너 커밋하기**가 없으면 관리자에게 [시스템 설정](admin_system_settings.md#system-settings)의 **컨테이너 커밋 사용**을 켜 달라고 요청하세요. 관리자가 WebUI에서 대신 저장해 줄 수는 없습니다.

<a id="save-session-commit"></a>
<a id="convert-a-compute-session-to-a-new-private-docker-image"></a>

## 세션을 이미지로 저장하기

:::warning
`/home/work`와 마운트한 폴더의 파일은 이미지에 저장되지 않습니다. `/home/work`의 파일 중 남길 것은 마운트한 폴더로 옮기세요. 남기려는 패키지는 `sudo pip install <패키지 이름>`처럼 시스템 폴더에 설치하세요. `sudo` 없이 설치한 패키지는 `/home/work/.local`에 있으므로 다시 설치해야 합니다.
:::

세션에서 `sudo`를 쓸 수 있는지는 관리자가 정합니다. 쓸 수 없다면 Python 패키지를 [자동 마운트 폴더](trouble_shooting.md#install_pip_pkg)에 설치해 두세요. 그러면 이미지를 만들지 않아도 됩니다.

1. [인터랙티브 세션을 시작](sessions_all.md#start-a-new-session)하고 [터미널](session_apps.md#use-web-terminal)에서 필요한 패키지를 설치합니다.
2. 세션이 **RUNNING**일 때 상세 정보 패널에서 **컨테이너 커밋하기**를 클릭합니다.
3. **커밋 이미지 이름**에 4~32자로 이름을 입력합니다. 영문자, 숫자, 하이픈(`-`), 밑줄(`_`), 마침표(`.`)를 쓸 수 있습니다. 같은 실행 환경에서 만든 내 이미지가 이 이름으로 이미 있으면 새 이미지로 바뀝니다.
4. **OK**를 클릭합니다.
5. 알림에 **세션 커밋 작업 완료**가 나올 때까지 기다립니다. 이제 **나의 실행 환경** 페이지에 이미지가 나옵니다.

![=570px](images/push_session_to_customized_image.webp)

이미지가 다 만들어질 때까지 [세션을 종료](session_page.md#delete_session)하지 마세요. 도중에 종료하면 이미지가 저장되지 않을 수 있습니다. 세션이 끝나면 마운트한 폴더 밖의 파일은 삭제됩니다.

만들 수 있는 이미지의 수에 한도가 있을 수 있습니다. 한도에 이르면 쓰지 않는 [이미지를 삭제](#delete-customized-image)하세요.

<a id="utilizing-converted-images-of-ongoing-sessions"></a>

## 내 이미지로 세션 시작하기

[새 세션을 시작](sessions_all.md#start-a-new-session)할 때 **실행 환경 / 버전**에서 이미지를 선택합니다. 내 이미지에는 **Customized**와 저장할 때 붙인 이름이 표시됩니다.

![=674px](images/select_customized_image.webp)

<a id="copying-the-image-path"></a>

### 이미지 이름을 직접 입력하기

세션 시작 화면에 **환경 이름 (수동)** 항목이 있으면 이미지의 전체 이름을 직접 입력해도 됩니다.

1. **나의 실행 환경** 페이지의 **전체 이미지 경로** 열에서 복사 아이콘을 클릭합니다.
2. 세션 시작 화면의 **환경 이름 (수동)** 항목에 붙여넣습니다.

![=700px](images/copy_image_name_manual.webp)

<a id="delete-customized-image"></a>

## 이미지 삭제하기

:::danger
삭제한 이미지는 되돌릴 수 없고, 그 이미지로는 세션을 시작할 수 없습니다. 이미 실행 중인 세션은 계속 실행됩니다.
:::

1. **나의 실행 환경** 페이지에서 **태그** 열의 이름을 보고 이미지를 찾습니다. 검색란에서는 이 이름으로 찾을 수 없으므로 `python`처럼 이미지 경로의 일부를 입력하세요.
2. **제어** 열에서 휴지통 아이콘을 클릭합니다.
3. `영구 삭제`를 입력하고 **삭제**를 클릭합니다.
