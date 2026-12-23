# 도메인 관리자

## 로그인
- 경로: /
- 하는 동작: 도메인 관리자 계정으로 로그인한다
- 기대 결과: 로그인한 화면의 오른쪽 위에 계정 메뉴가 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_DOMAIN_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_DOMAIN_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 3000

## 관리자 콘솔 전환
- 경로: /project/default/dashboard
- 하는 동작: 계정 메뉴를 열고 관리자 콘솔로 전환을 누른다
- 기대 결과: 사용자와 세션 메뉴만 있는 관리자 콘솔의 사용자 목록이 보인다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "[role=menuitem]:has(.lucide-arrow-left-right)"
- 실행: wait "a[href='/admin/users']"
- 실행: wait "[data-testid=bai-name-action-info]"
- 실행: wait 2000

## 도메인 사용자 상세
- 경로: /admin/users
- 하는 동작: 목록 첫 사용자의 사용자 정보를 누른다
- 기대 결과: 사용자 정보 창이 열린다
- 실행: click "[data-testid=bai-name-action-info]"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=dialog]"
- 실행: wait 3000

## 도메인 사용자 관리 도구
- 경로: /admin/users?flow=manage
- 하는 동작: 사용자를 만들거나 고치는 버튼을 찾는다
- 기대 결과: 도메인 사용자를 관리할 수 있게 목록에 수정 버튼과 생성 버튼이 있다
- 실행: wait "[data-testid=bai-name-action-info]"
- 실행: wait "[data-testid=bai-name-action-edit]"
- 실행: wait "button[data-variant=primary]:has(.lucide-plus)"
- 실행: wait "button[data-variant=primary]:has(.lucide-plus)"
- 실행: wait "button[data-variant=primary]:has(.lucide-plus)"

## 도메인 세션 목록
- 경로: /admin/session
- 하는 동작: 메뉴의 세션을 연다
- 기대 결과: 세션 목록 화면이 보인다(대기 세션 탭이 없는 것은 캡처로 본다)
- 실행: wait "a[href='/admin/session']"
- 실행: wait "input[role=combobox]"
- 실행: wait "table thead th"
- 실행: wait 3000
