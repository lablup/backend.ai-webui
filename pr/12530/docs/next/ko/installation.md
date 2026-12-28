---
navTitle: 설치
---

# 설치

WebUI는 설치 없이 브라우저에서 쓰거나 데스크톱 앱으로 씁니다. 할 수 있는 일은 같습니다. 데스크톱 앱은 브라우저가 하지 못하는 연결도 합니다. 예를 들어 앱에서만 [SSH와 SFTP](sftp_to_container.md#ssh-sftp-container)를 허용하는 서버가 있습니다.

<a id="supported-browsers"></a>

## 브라우저에서 쓰기

관리자가 알려 준 주소를 엽니다. 브라우저는 다음 버전 이상이어야 합니다.

| 브라우저 | 버전 |
|---|---|
| Chrome | 123 |
| Edge | 123 |
| Safari | 17.5 |
| Firefox | 125 |

더 오래된 브라우저에서는 WebUI 대신 안내 메시지가 나옵니다. 브라우저를 업데이트합니다. 업데이트할 수 없으면 **그래도 이용하기**와 **계속 이용하기**를 차례로 클릭합니다. 이때는 일부 기능이 동작하지 않을 수 있습니다.

<a id="install-the-desktop-app"></a>

## 데스크톱 앱 설치하기

1. 파일을 받습니다. 브라우저로 로그인할 수 있으면 사용자 메뉴의 [다운로드](header.md#download-the-app)에서 받습니다. 아니면 [릴리스 페이지](https://github.com/lablup/backend.ai-webui/releases)에서 최신 버전을 받습니다.
2. 릴리스 페이지에서는 내 컴퓨터에 맞는 파일을 고릅니다. 이름이 `backend.ai-desktop`으로 시작합니다.

   | 운영체제 | 이름에 있는 말 | 파일 형식 |
   |---|---|---|
   | Windows | `win` | `.zip` |
   | macOS | `macos` | `.dmg` |
   | Linux | `linux` | `.deb` 또는 `.zip` |

   Apple 실리콘이나 다른 ARM 프로세서에는 `arm64`를, Intel이나 AMD에는 `x64`를 고릅니다.

3. `.dmg`나 `.deb` 파일은 열어서 앱을 설치하고, `.zip` 파일은 압축을 풉니다.
4. **Backend.AI Desktop**을 실행하고 [로그인](login.md#log-in-to-the-webui)합니다.

컴퓨터가 확인되지 않은 개발자의 앱이라고 경고할 수 있습니다. 위의 두 곳에서 받은 파일이면 컴퓨터의 보안 설정에서 허용합니다.
