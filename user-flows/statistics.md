# 통계

## 로그인
- 경로: /
- 하는 동작: 일반 사용자로 로그인한다
- 기대 결과: 상단에 계정 이름이 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_USER_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_USER_PASSWORD}"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000

## 할당 기록
- 경로: /project/default/dashboard
- 하는 동작: 사이드바의 통계를 누른다
- 기대 결과: 기간별 자원 할당 기록 그래프가 보인다
- 실행: click "a[href='/project/default/statistics']"
- 실행: wait "a[href='/project/default/statistics'][aria-current=page]"
- 실행: wait "#astryx-app-shell-main:not(:has([data-board-item-id])) svg.recharts-surface"
- 실행: wait 3000

## 세션 기록
- 경로: /project/default/statistics?tab=user-session-history
- 하는 동작: 세션 기록 탭을 연다
- 기대 결과: 내 세션의 지표 그래프를 고를 수 있는 화면이 보인다
- 실행: wait "#astryx-app-shell-main svg.recharts-surface"
- 실행: wait 3000

## 에이전트 요약
- 경로: /project/default/agent-summary
- 하는 동작: 메뉴에 없는 에이전트 요약 주소를 연다
- 기대 결과: 에이전트 목록이 보이거나, 숨긴 메뉴이면 열리지 않는다
- 실행: wait "#astryx-app-shell-main table tbody tr[aria-rowindex]"
- 실행: wait 3000
