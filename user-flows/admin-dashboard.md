# 관리자 대시보드

## 로그인
- 경로: /
- 하는 동작: 시스템 관리자 계정으로 로그인한다
- 기대 결과: 로그인한 화면의 오른쪽 위에 계정 메뉴가 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 3000

## 대시보드
- 경로: /admin/dashboard
- 하는 동작: 처음 방문 안내를 닫고 대시보드를 본다
- 기대 결과: 세션 현황, 에이전트 통계 같은 패널이 보인다
- 실행: press "Escape"
- 실행: wait 1000
- 실행: wait "[data-testid=panel-header-settings]"
- 실행: wait "[data-testid=dashboard-edit-toggle]"
- 실행: wait 4000

## 감사 로그 패널
- 경로: /admin/dashboard
- 하는 동작: 대시보드 아래쪽의 감사로그 패널에서 실패만 보기를 켠다
- 기대 결과: 결과가 실패나 거부됨인 행만 있는 감사 로그 표가 보인다. 해당 기록이 없으면 빈 표가 보인다
- 실행: click "[role=switch]"
- 실행: wait "div:has(> input[role=switch]:checked) ~ div label"
- 실행: wait 3000
- 실행: wait "[data-board-item-id=projectAuditLog]:has(input[role=switch]:checked) .uic-data-grid__body:not(.uic-data-grid__body--loading):has(tbody tr):not(:has(tbody tr:nth-child(1) td:nth-child(4))), [data-board-item-id=projectAuditLog]:has(input[role=switch]:checked) .uic-data-grid__body:not(.uic-data-grid__body--loading):has(tbody tr:nth-child(1) td:nth-child(4) .bai-text)"
- 실행: wait "[data-board-item-id=projectAuditLog]:has(input[role=switch]:checked) .uic-data-grid__body:not(.uic-data-grid__body--loading):has(tbody tr):not(:has(tbody tr:nth-child(2) td:nth-child(4))), [data-board-item-id=projectAuditLog]:has(input[role=switch]:checked) .uic-data-grid__body:not(.uic-data-grid__body--loading):has(tbody tr:nth-child(2) td:nth-child(4) .bai-text)"
- 실행: wait "[data-board-item-id=projectAuditLog]:has(input[role=switch]:checked) .uic-data-grid__body:not(.uic-data-grid__body--loading):has(tbody tr):not(:has(tbody tr:nth-child(3) td:nth-child(4))), [data-board-item-id=projectAuditLog]:has(input[role=switch]:checked) .uic-data-grid__body:not(.uic-data-grid__body--loading):has(tbody tr:nth-child(3) td:nth-child(4) .bai-text)"
- 실행: wait "[data-board-item-id=projectAuditLog]:has(input[role=switch]:checked) .uic-data-grid__body:not(.uic-data-grid__body--loading):has(tbody tr):not(:has(tbody tr:nth-child(4) td:nth-child(4))), [data-board-item-id=projectAuditLog]:has(input[role=switch]:checked) .uic-data-grid__body:not(.uic-data-grid__body--loading):has(tbody tr:nth-child(4) td:nth-child(4) .bai-text)"

## 감사 로그 패널 되돌리기
- 경로: /admin/dashboard
- 하는 동작: 실패만 보기를 다시 끈다. 이 값은 계정의 보드에 저장된다
- 기대 결과: 실패만 보기가 꺼진다
- 실행: click "[role=switch]"
- 실행: wait "body:has(input[role=switch]):not(:has(input[role=switch]:checked))"
- 실행: wait 5000

## 대시보드 편집
- 경로: /admin/dashboard?flow=edit
- 하는 동작: 편집을 누른다
- 기대 결과: 새 보드와 기본 배치로 초기화 버튼이 보인다
- 실행: wait "[data-testid=dashboard-edit-toggle]"
- 실행: wait 3000
- 실행: click "[data-testid=dashboard-edit-toggle]"
- 실행: wait "[data-testid=dashboard-reset-layout]"

## 패널 추가 창
- 경로: /admin/dashboard?flow=edit
- 하는 동작: 추가를 누른다. 추가하지 않는다
- 기대 결과: 패널 추가 창이 열린다
- 실행: click "text=추가"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=dialog]"
- 실행: wait 2000

## 사용자 콘솔 전환
- 경로: /admin/dashboard?flow=console
- 하는 동작: 계정 메뉴에서 사용자 콘솔로 전환한다
- 기대 결과: 프로젝트 선택이 있는 사용자 콘솔이 보인다
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 3000
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "[role=menuitem]:has(.lucide-arrow-left-right)"
- 실행: wait "[data-testid=selector-project]"
- 실행: wait 3000
