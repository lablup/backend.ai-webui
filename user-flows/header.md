# 상단 헤더

## 로그인
- 경로: /
- 하는 동작: 일반 사용자로 로그인한다
- 기대 결과: 상단에 계정 이름이 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_SCREENS_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_SCREENS_PASSWORD}"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000

## 전체 검색 열기
- 경로: /project/default/dashboard
- 하는 동작: 검색 아이콘을 누른다
- 기대 결과: 검색 창이 열린다
- 실행: click "[data-testid=button-global-search]"
- 실행: wait "dialog[open] input"

## 전체 검색 결과
- 경로: /project/default/dashboard
- 하는 동작: SSH 를 입력한다
- 기대 결과: 설정 항목이 결과로 보인다
- 실행: fill "dialog[open] input" "SSH"
- 실행: wait "dialog[open] [role=option]"
- 실행: wait 1000

## 알림
- 경로: /project/default/dashboard?from=noti
- 하는 동작: 알림 아이콘을 누른다
- 기대 결과: 전체와 진행 중을 고르는 알림 목록이 열린다
- 실행: click "[data-testid=button-notification]"
- 실행: wait "[role=radiogroup] [role=radio]"
- 실행: wait 1000

## 다크 모드
- 경로: /project/default/dashboard?from=theme
- 하는 동작: 테마 전환을 누른다
- 기대 결과: 화면이 어두운 색으로 바뀐다
- 실행: click "[data-testid=button-theme]:has(.lucide-moon)"
- 실행: wait "[data-testid=button-theme]:has(.lucide-sun)"
- 실행: wait 1000

## 라이트 모드로 되돌리기
- 경로: /project/default/dashboard?from=theme
- 하는 동작: 테마 전환을 다시 누른다
- 기대 결과: 밝은 색으로 돌아온다
- 실행: click "[data-testid=button-theme]:has(.lucide-sun)"
- 실행: wait "[data-testid=button-theme]:has(.lucide-moon)"

## 도움말
- 경로: /project/default/dashboard?from=help
- 하는 동작: 도움말 아이콘을 누른다
- 기대 결과: 사용 설명서가 새 탭으로 열린다. 캡처는 누른 탭이라 설명서는 보이지 않는다
- 실행: click "[data-testid=button-help]"
- 실행: wait "[data-testid=button-help]"
- 실행: wait 1000

## 다운로드
- 경로: /project/default/dashboard?from=download
- 하는 동작: 계정 메뉴의 다운로드를 누른다
- 기대 결과: 데스크톱 앱과 CLI 다운로드 창이 열린다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "[role=menu] [role=menuitem]:has(.lucide-download)"
- 실행: wait ".uic-modal[data-uic-modal-open] [data-tab-value=cli]"
- 실행: wait 1000

## Backend.AI 정보
- 경로: /project/default/dashboard?from=about
- 하는 동작: 사이드바 아래의 Backend.AI에 대하여를 누른다
- 기대 결과: WebUI 와 클러스터 버전이 보인다
- 실행: click "[data-testid=button-about-backend-ai]"
- 실행: wait ".uic-modal[data-uic-modal-open] img"
- 실행: wait 1000

## 약관
- 경로: /project/default/dashboard?from=terms
- 하는 동작: 약관을 누른다
- 기대 결과: 이용 약관 창이 열린다
- 실행: click "[data-testid=button-terms-of-service]"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=dialog]"
- 실행: wait 2000

## 개인정보 보호
- 경로: /project/default/dashboard?from=privacy
- 하는 동작: 개인정보 보호를 누른다
- 기대 결과: 개인정보 처리방침 창이 열린다
- 실행: click "[data-testid=button-privacy-policy]"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=dialog]"
- 실행: wait 2000

## 세션 모니터 켜기
- 경로: /project/default/dashboard?settings=general
- 하는 동작: 실험 기능의 세션 모니터를 켠다
- 기대 결과: 항목이 선택된다
- 실행: click "[data-testid=items-experimental-session-monitor] input:not(:checked)"
- 실행: wait "[data-testid=items-experimental-session-monitor] input:checked"
- 실행: wait 1500

## 세션 모니터
- 경로: /project/default/dashboard?from=monitor
- 하는 동작: 헤더의 세션 모니터를 누른다
- 기대 결과: 실행 중인 세션과 할당량이 보이는 창이 열린다
- 실행: click "[data-testid=button-session-monitor]"
- 실행: wait "[data-testid=session-monitor-popover]"
- 실행: wait 1000

## 세션 모니터 끄기
- 경로: /project/default/dashboard?settings=general
- 하는 동작: 세션 모니터를 다시 끈다
- 기대 결과: 항목 선택이 풀린다
- 실행: click "[data-testid=items-experimental-session-monitor] input:checked"
- 실행: wait "[data-testid=items-experimental-session-monitor] input:not(:checked)"
- 실행: wait 1500

## WebUI 도우미 켜기
- 경로: /project/default/dashboard?settings=general&n=assistant
- 하는 동작: 실험 기능의 WebUI 도우미를 켠다
- 기대 결과: 항목이 선택된다
- 실행: click "[data-testid=items-experimental-webui-assistant] input:not(:checked)"
- 실행: wait "[data-testid=items-experimental-webui-assistant] input:checked"
- 실행: wait 1500

## WebUI 도우미 열기
- 경로: /project/default/dashboard?from=assistant
- 하는 동작: 헤더의 도우미 버튼을 누른다
- 기대 결과: 모델을 연결하는 창이 열린다. 연결은 하지 않는다
- 실행: click "[data-testid=button-webui-assistant]"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=radiogroup]"
- 실행: wait 1000

## WebUI 도우미 끄기
- 경로: /project/default/dashboard?settings=general&n=assistant-off
- 하는 동작: 도우미를 다시 끈다
- 기대 결과: 항목 선택이 풀린다
- 실행: click "[data-testid=items-experimental-webui-assistant] input:checked"
- 실행: wait "[data-testid=items-experimental-webui-assistant] input:not(:checked)"
- 실행: wait 1500
