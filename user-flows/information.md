# 시스템 정보

## 로그인
- 경로: /
- 하는 동작: 시스템 관리자 계정으로 로그인하고, 관리자 화면 안내가 열리면 닫는다
- 기대 결과: 관리자 설정의 대시보드가 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000
- 실행: press "Escape"
- 실행: wait 1000

## 정보 화면
- 경로: /admin/dashboard
- 하는 동작: 사이드바에서 정보 메뉴를 누른다
- 기대 결과: 매니저 버전, 보안, 구성 요소 카드가 보인다. v2 는 버전 조회가 없어 버전 자리는 - 이다
- 실행: click "a[href='/admin/information']"
- 실행: wait ".astryx-card button:has(.lucide-circle-question-mark)"
- 실행: wait 2000

## 항목 설명
- 경로: /admin/information
- 하는 동작: 기본 관리자 계정 정보 변경 옆의 물음표를 누른다
- 기대 결과: 항목의 설명이 보인다
- 실행: click ".astryx-card button:has(.lucide-circle-question-mark)"
- 실행: wait 1500
- 실행: wait "[role=tooltip], [role=dialog], [popover]:popover-open"

## 새로 고침
- 경로: /admin/information?step=reload
- 하는 동작: 화면을 새로 연다
- 기대 결과: 같은 카드가 보인다
- 실행: wait ".astryx-card button:has(.lucide-circle-question-mark)"
- 실행: wait 2000
