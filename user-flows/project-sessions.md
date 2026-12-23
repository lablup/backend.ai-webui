# 프로젝트 세션

## 로그인
- 경로: /
- 하는 동작: 프로젝트 관리자 계정으로 로그인한다
- 기대 결과: 로그인한 화면의 오른쪽 위에 계정 메뉴가 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_PROJECT_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_PROJECT_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 3000

## 실행 중 세션 목록
- 경로: /project/default/admin/session
- 하는 동작: 세션 메뉴의 화면을 연다
- 기대 결과: 세션 목록의 검색 칸과 열 제목이 보인다
- 실행: press "Escape"
- 실행: wait "[role=radio]"
- 실행: wait "table thead th"
- 실행: wait 3000

## 종료된 세션 목록
- 경로: /project/default/admin/session
- 하는 동작: 종료됨을 누른다
- 기대 결과: 종료됨이 선택된 세션 표가 보인다
- 실행: click "text=종료됨"
- 실행: wait "[role=radio]:checked"
- 실행: wait "table thead th"
- 실행: wait 2000
