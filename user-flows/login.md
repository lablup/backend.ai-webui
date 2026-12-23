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
- 실행: wait "[role=alert]"

## 일반 사용자 로그인
- 경로: /?retry=1
- 하는 동작: 화면을 새로 열고 올바른 이메일과 비밀번호를 입력한다
- 기대 결과: 현재 프로젝트의 대시보드가 보인다
- 실행: fill "input[autocomplete=username]" "${FLOW_USER_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_USER_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait "[data-testid=selector-project]"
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
- 실행: click "[role=menu] [role=menuitem]:has(.lucide-log-out)"
- 실행: wait "input[autocomplete=username]"
- 실행: wait 3000

## 프로젝트 관리자 로그인
- 경로: /
- 하는 동작: 프로젝트 관리자 계정으로 로그인한다
- 기대 결과: 대시보드가 보이고 사이드바에 프로젝트 설정 진입점이 있다
- 실행: fill "input[autocomplete=username]" "${FLOW_PROJECT_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_PROJECT_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "a[href$='/admin/dashboard']"
- 실행: wait 3000

## 프로젝트 관리자 로그아웃
- 경로: /project/default/dashboard
- 하는 동작: 메뉴에서 로그아웃한다
- 기대 결과: 로그인 화면으로 돌아간다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "[role=menu] [role=menuitem]:has(.lucide-log-out)"
- 실행: wait "input[autocomplete=username]"
- 실행: wait 3000

## 시스템 관리자 로그인
- 경로: /
- 하는 동작: 시스템 관리자 계정으로 로그인한다
- 기대 결과: 관리자 설정의 대시보드 위에 화면이 바뀌었다는 안내 창이 열린다
- 실행: fill "input[autocomplete=username]" "${FLOW_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=dialog] button[data-variant=primary]"
- 실행: wait 2000

## 관리자 화면 안내 다음
- 경로: /admin/dashboard
- 하는 동작: 안내 창의 다음을 누른다
- 기대 결과: 사용자 메뉴를 가리키는 말풍선이 보인다
- 실행: click ".uic-modal[data-uic-modal-open] [role=dialog] button[data-variant=primary]"
- 실행: wait "[data-testid=tour-highlight]"
- 실행: wait 1000

## 관리자 화면 안내 닫기
- 경로: /admin/dashboard
- 하는 동작: 말풍선을 닫고 사용자 메뉴를 연다
- 기대 결과: 안내가 사라지고 사용자 메뉴가 열린다
- 실행: press "Escape"
- 실행: wait 1000
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: wait "[role=menu] [role=menuitem]"

## 시스템 관리자 로그아웃
- 경로: /admin/dashboard
- 하는 동작: 메뉴에서 로그아웃한다
- 기대 결과: 로그인 화면으로 돌아간다
- 실행: click "[role=menu] [role=menuitem]:has(.lucide-log-out)"
- 실행: wait "input[autocomplete=username]"
- 실행: wait 3000

## 비밀번호 변경 링크
- 경로: /change-password
- 하는 동작: 메일의 비밀번호 변경 링크 주소를 연다
- 기대 결과: v2 서버에는 메일 API 가 없어 사용할 수 없는 페이지라는 안내가 보인다
- 실행: wait "[role=status][data-container=card]"

## 이메일 인증 링크
- 경로: /verify-email
- 하는 동작: 메일의 이메일 인증 링크 주소를 연다
- 기대 결과: 사용할 수 없는 페이지라는 안내가 보인다
- 실행: wait "[role=status][data-container=card]"

## 만료된 비밀번호
- 경로: /?retry=expired
- 하는 동작: 비밀번호를 바꿔야 하는 계정으로 로그인한다
- 기대 결과: 새 비밀번호를 입력하는 칸이 보인다. 변경은 하지 않는다
- 실행: fill "input[autocomplete=username]" "${FLOW_EXPIRED_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_EXPIRED_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "#newPassword"
- 실행: wait 1000

## 동시 로그인 확인
- 경로: /?retry=limited
- 하는 동작: 동시 로그인이 1개이고 이미 로그인한 계정으로 로그인한다
- 기대 결과: 기존 로그인을 종료할지 묻는 창이 열린다
- 실행: fill "input[autocomplete=username]" "${FLOW_LIMITED_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_LIMITED_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[role=alertdialog][aria-modal=true]"
- 실행: wait 1000

## 서버 주소 기록
- 경로: /?retry=limited
- 하는 동작: 확인 창을 취소하고 엔드포인트 변경을 눌러 주소 칸을 누른다
- 기대 결과: 앞서 접속한 서버 주소 목록이 보인다
- 실행: click "[role=alertdialog][aria-modal=true] button[data-autofocus]"
- 실행: wait 1000
- 실행: click "[data-testid=login-change-endpoint]"
- 실행: click "[data-testid=login-endpoint-step-input]"
- 실행: wait "li button"

## 잘못된 로그인 토큰
- 경로: /?sToken=flow-invalid-token
- 하는 동작: 유효하지 않은 토큰이 든 주소를 연다
- 기대 결과: 토큰이 유효하지 않다는 오류 카드와 다시 시도 버튼이 보인다
- 실행: wait ".bai-card-error"
