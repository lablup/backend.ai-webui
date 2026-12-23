# 로그인

## 서버 주소 입력
- 경로: /
- 하는 동작: 처음 접속한다
- 기대 결과: 로그인 엔드포인트를 묻는 화면이 보인다
- 실행: wait "[data-testid=login-endpoint-step-input]"

## 계정 입력 화면
- 경로: /
- 하는 동작: API 서버 주소를 입력하고 계속을 누른다
- 기대 결과: 이메일과 비밀번호 칸이 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: wait "input[autocomplete=username]"

## 틀린 비밀번호
- 경로: /
- 하는 동작: 일반 사용자 계정에 틀린 비밀번호를 입력한다
- 기대 결과: 로그인 실패 안내가 보이고 입력한 비밀번호는 가려져 있다
- 실행: fill "input[autocomplete=username]" "${FLOW_USER_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "wrong-password-1!"
- 실행: press "Enter"
- 실행: wait 3000

## 일반 사용자 로그인
- 경로: /?retry=1
- 하는 동작: 화면을 새로 열고 올바른 이메일과 비밀번호를 입력한다
- 기대 결과: 현재 프로젝트의 대시보드가 보인다
- 실행: fill "input[autocomplete=username]" "${FLOW_USER_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_USER_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 5000

## 사용자 메뉴
- 경로: /project/default/dashboard
- 하는 동작: 오른쪽 위 계정 이름을 누른다
- 기대 결과: 계정 정보와 로그아웃이 있는 메뉴가 열린다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: wait "[role=menu] [role=menuitem]"

## 로그아웃
- 경로: /project/default/dashboard
- 하는 동작: 메뉴의 로그아웃을 누른다
- 기대 결과: 로그인 화면으로 돌아간다
- 실행: click "[role=menu] [role=menuitem]:last-of-type"
- 실행: wait "input[autocomplete=username]"
- 실행: wait 3000

## 프로젝트 관리자 로그인
- 경로: /
- 하는 동작: 프로젝트 관리자 계정으로 로그인한다
- 기대 결과: 대시보드가 보이고 사이드바에 프로젝트 설정 진입점이 있다
- 실행: fill "input[autocomplete=username]" "${FLOW_PROJECT_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_PROJECT_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 5000

## 프로젝트 관리자 로그아웃
- 경로: /project/default/dashboard
- 하는 동작: 메뉴에서 로그아웃한다
- 기대 결과: 로그인 화면으로 돌아간다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "[role=menu] [role=menuitem]:last-of-type"
- 실행: wait "input[autocomplete=username]"
- 실행: wait 3000

## 시스템 관리자 로그인
- 경로: /
- 하는 동작: 시스템 관리자 계정으로 로그인한다
- 기대 결과: 관리자 설정의 대시보드가 보이고, 처음 접속한 브라우저에는 화면 안내가 열린다
- 실행: fill "input[autocomplete=username]" "${FLOW_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 5000

## 관리자 화면 안내 닫기
- 경로: /admin/dashboard
- 하는 동작: 화면 안내를 닫는다
- 기대 결과: 관리자 대시보드가 보인다
- 실행: press "Escape"
- 실행: wait 2000

## 시스템 관리자 로그아웃
- 경로: /admin/dashboard
- 하는 동작: 메뉴에서 로그아웃한다
- 기대 결과: 로그인 화면으로 돌아간다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "[role=menu] [role=menuitem]:last-of-type"
- 실행: wait "input[autocomplete=username]"
- 실행: wait 3000

## 비밀번호 변경 링크
- 경로: /change-password
- 하는 동작: 메일의 비밀번호 변경 링크 주소를 연다
- 기대 결과: v2 서버에는 메일 API 가 없어 사용할 수 없는 페이지라는 안내가 보인다
- 실행: wait 5000

## 이메일 인증 링크
- 경로: /verify-email
- 하는 동작: 메일의 이메일 인증 링크 주소를 연다
- 기대 결과: 사용할 수 없는 페이지라는 안내가 보인다
- 실행: wait 5000
