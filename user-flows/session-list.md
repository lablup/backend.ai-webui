# 세션 목록과 상세

## 관리자 로그인
- 경로: /
- 하는 동작: 시스템 관리자 계정으로 로그인한다
- 기대 결과: 대시보드가 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000

## 관리자의 사용자 콘솔
- 경로: /project/default/session
- 하는 동작: 사용자 콘솔의 세션 화면을 열고 콘솔 전환 안내를 닫는다
- 기대 결과: 세션 목록이 보인다
- 실행: wait "text=종료됨"
- 실행: wait 3000
- 실행: press "Escape"
- 실행: wait 1000

## 목록용 세션 생성
- 경로: /project/default/session/start?step=4&formValues=%7B%22sessionType%22%3A%22interactive%22%2C%22sessionName%22%3A%22flow-session-list-main%22%7D
- 하는 동작: 검토 단계에서 세션을 시작한다
- 기대 결과: 목록에 만든 세션이 보인다
- 실행: click "button[data-variant=primary]:has(.lucide-circle-play)"
- 실행: wait 1500
- 실행: click "[role=dialog][aria-modal=true] button[data-variant=primary]"
- 실행: wait "text=flow-session-list-main"
- 실행: wait 5000

## 타입 탭
- 경로: /project/default/session
- 하는 동작: 인터랙티브 탭을 누른다
- 기대 결과: 만든 세션이 보인다
- 실행: click "text=인터랙티브"
- 실행: wait "text=flow-session-list-main"
- 실행: wait 1000

## 이름 검색
- 경로: /project/default/session
- 하는 동작: 검색 칸에 세션 이름을 입력한다
- 기대 결과: 검색한 세션만 보인다
- 실행: click ".bai-power-search input[role=combobox]"
- 실행: fill ".bai-power-search input[role=combobox]" "flow-session-list"
- 실행: press "Enter"
- 실행: wait "text=flow-session-list-main"
- 실행: wait 2000

## 세션 상세
- 경로: /project/default/session?type=all
- 하는 동작: 세션 이름을 누른다
- 기대 결과: 세션 정보와 커널 목록이 보이고 앱과 터미널 버튼은 비활성이다
- 실행: click "text=flow-session-list-main"
- 실행: wait "[data-testid=session-container-logs-button]"
- 실행: wait "button[aria-label='터미널 앱 실행하기'][aria-disabled=true]"
- 실행: wait 2000

## 스케줄링 기록
- 경로: /project/default/session
- 하는 동작: 상태 옆의 스케줄링 기록을 누른다
- 기대 결과: 상태 전이 기록이 보인다
- 실행: click "text=flow-session-list-main"
- 실행: click "button:has(.lucide-rotate-ccw-clock)"
- 실행: wait "text=시도 횟수"
- 실행: wait 2000

## 감사 로그
- 경로: /project/default/session?type=all
- 하는 동작: 상세의 감사로그 탭을 누른다
- 기대 결과: 이 세션의 감사 로그 행이 보인다
- 실행: click "text=flow-session-list-main"
- 실행: click "text=감사로그"
- 실행: wait "[role=tabpanel] table tbody tr[aria-rowindex]"
- 실행: wait 2000

## 컨테이너 로그
- 경로: /project/default/session
- 하는 동작: 컨테이너 로그 보기를 누른다
- 기대 결과: 컨테이너 로그 창이 열린다. v2 에서는 본문이 비어 있다
- 실행: click "text=flow-session-list-main"
- 실행: click "[data-testid=session-container-logs-button]"
- 실행: wait "text=matches"
- 실행: wait 3000

## 이름 변경 입력
- 경로: /project/default/session?type=all
- 하는 동작: 상세의 이름 옆 수정을 누른다
- 기대 결과: 세션 이름 입력 칸이 보인다
- 실행: click "text=flow-session-list-main"
- 실행: click "button:has(.lucide-pencil)"
- 실행: wait "input[type=text]:focus"
- 실행: wait 1000

## 세션 종료 확인
- 경로: /project/default/session
- 하는 동작: 종료 버튼을 누른다
- 기대 결과: 종료 확인 창이 보인다
- 실행: click "text=flow-session-list-main"
- 실행: click "button[aria-label='세션 종료하기']:not([data-testid])"
- 실행: wait "[role=dialog][aria-modal=true] button[data-variant=destructive]"
- 실행: wait 1000

## 세션 종료
- 경로: /project/default/session?type=all
- 하는 동작: flow-session-list-main 세션의 상세에서 세션 종료를 누르고 확인한다
- 기대 결과: 종료됨 목록에 세션이 보인다
- 실행: click "text=flow-session-list-main"
- 실행: click "button[aria-label='세션 종료하기']:not([data-testid])"
- 실행: wait 1500
- 실행: click "[role=dialog][aria-modal=true] button[data-variant=destructive]"
- 실행: wait "button[aria-label='세션 종료하기'][aria-disabled=true]"

## 종료된 세션
- 경로: /project/default/session
- 하는 동작: 종료됨 필터를 누른다
- 기대 결과: 종료한 세션이 보인다
- 실행: click "text=종료됨"
- 실행: wait "text=flow-session-list-main"
- 실행: wait 2000

