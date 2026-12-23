# 개인 설정

## 로그인
- 경로: /
- 하는 동작: 일반 사용자로 로그인한다
- 기대 결과: 대시보드가 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_USER_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_USER_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 5000

## 일반 설정
- 경로: /project/default/dashboard?settings=general
- 하는 동작: 설정 및 로그를 연다
- 기대 결과: 화면 모드, 알림, 언어, SSH 키페어, 쉘 스크립트 항목이 보인다
- 실행: wait "[data-testid=items-theme-mode]"
- 실행: wait 3000

## 화면 모드 선택
- 경로: /project/default/dashboard?settings=general
- 하는 동작: 화면 모드 목록을 연다
- 기대 결과: 시스템 설정, 라이트, 다크를 고를 수 있다
- 실행: click "[data-testid=items-theme-mode] [role=combobox]"
- 실행: wait "[data-testid=items-theme-mode] [role=combobox][aria-expanded=true]"

## SSH 키페어 관리
- 경로: /project/default/dashboard?settings=general
- 하는 동작: 화면 모드 목록을 닫고 SSH 키페어 관리의 설정을 누른다
- 기대 결과: 등록한 공개 키 목록과 추가 칸이 보인다
- 실행: press "Escape"
- 실행: click "[data-testid=items-ssh-keypair-management] button"
- 실행: wait "textarea"
- 실행: wait 1000

## 부트스트랩 스크립트
- 경로: /project/default/dashboard?settings=general
- 하는 동작: 창을 닫고 부트스트랩 스크립트 수정의 설정을 누른다
- 기대 결과: 스크립트 편집 창이 열린다
- 실행: press "Escape"
- 실행: wait 1000
- 실행: click "[data-testid=items-edit-bootstrap-script] button"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=textbox]"
- 실행: wait 1000

## 로그
- 경로: /project/default/dashboard?settings=logs
- 하는 동작: 로그 항목을 연다
- 기대 결과: 이 브라우저가 보낸 요청의 로그가 보인다
- 실행: wait "[data-testid=user-settings-modal] table tbody tr[aria-rowindex]"
- 실행: wait 3000

## 로그인 세션
- 경로: /project/default/dashboard?settings=login-sessions
- 하는 동작: 로그인 세션 항목을 연다
- 기대 결과: 이 계정의 로그인 세션 목록이 보인다
- 실행: wait "[data-testid=bai-name-action-revoke]"
- 실행: wait 3000

## 로그인 기록
- 경로: /project/default/dashboard?settings=login-history
- 하는 동작: 로그인 기록 항목을 연다
- 기대 결과: 로그인 시도 기록이 보인다
- 실행: wait "[data-testid=user-settings-modal] table tbody tr[aria-rowindex]"
- 실행: wait 3000

## 사용자 메뉴
- 경로: /project/default/dashboard
- 하는 동작: 오른쪽 위 계정 이름을 누른다
- 기대 결과: 사용자 정보 변경과 설정이 있는 메뉴가 열린다
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 3000
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: wait "[role=menu] [role=menuitem]"

## 사용자 정보 변경
- 경로: /project/default/dashboard
- 하는 동작: 사용자 정보 변경을 누른다
- 기대 결과: 성명과 허용된 클라이언트 IP 를 바꾸는 창이 열린다
- 실행: click "[role=menu] [role=menuitem]:nth-last-of-type(4)"
- 실행: wait ".uic-modal[data-uic-modal-open] input"
- 실행: wait 1000
