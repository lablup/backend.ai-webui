# 프로젝트 멤버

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

## 멤버 목록
- 경로: /project/default/admin/users
- 하는 동작: 프로젝트 설정의 사용자 화면을 연다
- 기대 결과: 이 프로젝트의 멤버와 역할 열이 보인다
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait 3000

## 비활성 멤버 목록
- 경로: /project/default/admin/users
- 하는 동작: 비활성을 누른다
- 기대 결과: 비활성 멤버 목록이 열리고 비활성 버튼이 선택된다
- 실행: click "text=비활성"
- 실행: wait 3000
- 실행: wait "[role=radio] ~ [role=radio][aria-checked=true]"
- 실행: wait "text=표시할 데이터가 없습니다"

## 멤버 검색
- 경로: /project/default/admin/users?v=search
- 하는 동작: 검색 칸을 누른다
- 기대 결과: 이메일, 사용자 이름 같은 검색 조건을 고를 수 있다
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: click "[role=group]:has(input[role=combobox])"
- 실행: wait ":popover-open [role=option]"

## 멤버 추가와 제거 동작 없음
- 경로: /project/default/admin/users?v=manage
- 하는 동작: 멤버를 더하거나 빼는 버튼이 있는지 본다
- 기대 결과: 추가 버튼과 멤버를 고치거나 빼는 동작이 없고 행에는 라벨 편집만 있다
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "[role=main]:not(:has(button[data-variant=primary], [data-testid^=bai-name-action]:not([data-testid=bai-name-action-edit-labels])))"
- 실행: wait 3000

## 멤버 역할 확인
- 경로: /project/default/admin/users?v=role
- 하는 동작: 멤버의 역할 열을 본다
- 기대 결과: 역할 열이 보이고 역할을 바꾸는 선택 칸은 없다
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "text=역할"
- 실행: wait "tbody:not(:has([role=combobox]))"
- 실행: wait 3000
