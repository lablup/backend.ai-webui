# 전체 세션

## 관리자 로그인
- 경로: /
- 하는 동작: 시스템 관리자 계정으로 로그인한다. 로컬 스택의 일반 사용자는 세션을 만들지 못해 관리자가 만든다
- 기대 결과: 로그인한 화면의 오른쪽 위에 계정 메뉴가 보인다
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
- 실행: wait "[role=radio]"
- 실행: wait 3000
- 실행: press "Escape"
- 실행: wait 1000

## 대상 세션 생성
- 경로: /project/default/session/start?step=4&formValues=%7B%22sessionType%22%3A%22interactive%22%2C%22sessionName%22%3A%22flow-admin-sessions-main%22%7D
- 하는 동작: 검토 단계에서 세션을 시작한다
- 기대 결과: 목록에 만든 세션이 보인다
- 실행: wait 5000
- 실행: click "button[data-variant=primary]:has(.lucide-circle-play)"
- 실행: wait 1500
- 실행: click "[role=dialog][aria-modal=true] button[data-variant=primary]"
- 실행: wait "text=종료됨"
- 실행: wait "text=flow-admin-sessions-main"
- 실행: wait 5000

## 전체 세션 목록
- 경로: /admin/session
- 하는 동작: 관리자 콘솔의 세션 화면을 연다
- 기대 결과: 세션 탭과 대기 세션 탭이 있고 만든 세션이 보인다
- 실행: wait "text=flow-admin-sessions-main"
- 실행: wait "[data-tab-value=pending-sessions]"
- 실행: wait 2000

## 세션 유형 필터
- 경로: /admin/session?flow=type
- 하는 동작: 인터랙티브 탭을 누른 뒤 배치 탭을 누른다
- 기대 결과: 인터랙티브에는 만든 세션이 보이고 배치에는 세션이 없다
- 실행: click "[data-tab-value=interactive]"
- 실행: wait "[data-tab-value=interactive][aria-current=true]"
- 실행: wait "text=flow-admin-sessions-main"
- 실행: click "[data-tab-value=batch]"
- 실행: wait "body:has([data-tab-value=batch][aria-current=true]):has(.uic-data-grid__body--empty):not(:has(.uic-data-grid__body--loading))"

## 세션 이름 검색
- 경로: /admin/session?flow=search
- 하는 동작: 검색 칸에 만든 세션 이름을 입력한다
- 기대 결과: 만든 세션 한 행만 남는다
- 실행: wait "input[role=combobox]:not([aria-label*=옵션])"
- 실행: wait 3000
- 실행: click "input[role=combobox]:not([aria-label*=옵션])"
- 실행: fill "input[role=combobox]:not([aria-label*=옵션])" "flow-admin-sessions-main"
- 실행: wait 1000
- 실행: press "Enter"
- 실행: wait 4000
- 실행: wait "body:has(button[aria-label*=flow-admin-sessions-main]) tbody:not(:has(tr ~ tr)):has([data-testid=bai-name-action-terminate])"
- 실행: wait "text=flow-admin-sessions-main"

## 일괄 종료 확인 창
- 경로: /admin/session?flow=bulk
- 하는 동작: 만든 세션만 검색해 모두 선택하고 종료를 누른 뒤 취소한다
- 기대 결과: 선택한 한 세션의 종료 확인 창이 열리고 취소하면 닫힌다. 종료하지 않는다
- 실행: wait "input[role=combobox]:not([aria-label*=옵션])"
- 실행: wait 3000
- 실행: click "input[role=combobox]:not([aria-label*=옵션])"
- 실행: fill "input[role=combobox]:not([aria-label*=옵션])" "flow-admin-sessions-main"
- 실행: wait 1000
- 실행: press "Enter"
- 실행: wait 4000
- 실행: wait "tbody:not(:has(tr ~ tr)):has([data-testid=bai-name-action-terminate])"
- 실행: click "thead input[type=checkbox]"
- 실행: click "button[aria-label='세션 종료하기']:not([data-testid])"
- 실행: wait "[role=dialog][aria-modal=true] button[data-variant=destructive]"
- 실행: wait 1000
- 실행: click "[role=dialog][aria-modal=true] button:has(+ button[data-variant=destructive])"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"

## 세션 상세
- 경로: /admin/session?flow=detail&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-admin-sessions-main%22%7D%7D
- 하는 동작: 만든 세션의 행을 누른다
- 기대 결과: 세션 정보와 컨테이너 로그 버튼이 있는 상세가 열린다
- 실행: click "tbody:not(:has(tr ~ tr)) tr:has([data-testid=bai-name-action-terminate]) td:nth-child(3)"
- 실행: wait "[data-testid=session-container-logs-button]"
- 실행: wait 2000

## 세션 감사 로그
- 경로: /admin/session?flow=audit&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-admin-sessions-main%22%7D%7D
- 하는 동작: 세션 이름을 눌러 세션 페이지의 감사로그 탭을 누른다
- 기대 결과: 이 세션의 생성 기록이 보인다
- 실행: click "tbody:not(:has(tr ~ tr)) a[href*='/session/']"
- 실행: click "button[data-tab-value=audit-log]"
- 실행: wait "button[data-tab-value=audit-log][aria-current=true]"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "text=세션 생성"
- 실행: wait 2000

## 세션 종료 확인
- 경로: /admin/session?flow=confirm&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-admin-sessions-main%22%7D%7D
- 하는 동작: 상세의 세션 종료를 누른다
- 기대 결과: 종료 확인 창이 보인다
- 실행: click "tbody:not(:has(tr ~ tr)) tr:has([data-testid=bai-name-action-terminate]) td:nth-child(3)"
- 실행: click "dialog[open] button:has([aria-label=terminate])"
- 실행: wait "[role=dialog][aria-modal=true] button[data-variant=destructive]"
- 실행: wait 1000

## 세션 종료
- 경로: /admin/session?flow=terminate&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-admin-sessions-main%22%7D%7D
- 하는 동작: 상세를 열어 세션 종료를 누르고 확인한다
- 기대 결과: 세션을 종료했다는 알림이 보인다. 종료가 끝난 것은 다음 단계에서 확인한다
- 실행: click "tbody:not(:has(tr ~ tr)) tr:has([data-testid=bai-name-action-terminate]) td:nth-child(3)"
- 실행: click "dialog[open] button:has([aria-label=terminate])"
- 실행: wait 1500
- 실행: click "[role=dialog][aria-modal=true] button[data-variant=destructive]"
- 실행: wait ".astryx-toast[data-type=info]"

## 종료 완료 확인
- 경로: /admin/session?flow=done
- 하는 동작: 실행 중 목록에서 만든 세션 이름을 검색한다
- 기대 결과: 실행 중 목록에 그 이름의 세션이 없다
- 실행: wait 9000
- 실행: wait 9000
- 실행: wait 9000
- 실행: wait "input[role=combobox]:not([aria-label*=옵션])"
- 실행: click "input[role=combobox]:not([aria-label*=옵션])"
- 실행: fill "input[role=combobox]:not([aria-label*=옵션])" "flow-admin-sessions-main"
- 실행: wait 1000
- 실행: press "Enter"
- 실행: wait 9000
- 실행: wait 9000
- 실행: wait "body:has(button[aria-label*=flow-admin-sessions-main]):has([role=radio][aria-checked=true]):has(.uic-data-grid__body--empty):not(:has(.uic-data-grid__body--loading))"

## 종료된 세션 목록
- 경로: /admin/session?flow=finished
- 하는 동작: 종료됨을 누른다
- 기대 결과: 종료됨 목록에 이 이름의 종료된 세션이 보인다. 이번 실행의 종료는 앞 두 단계에서 확인한다
- 실행: click "text=종료됨"
- 실행: wait 4000
- 실행: wait "text=TERMINATED"
- 실행: wait "text=flow-admin-sessions-main"

## 대기 세션
- 경로: /admin/session?flow=pending
- 하는 동작: 대기 세션 탭을 누른다
- 기대 결과: 대기 세션 탭이 선택되고 세션 유형 탭이 없는 대기 세션 표가 보인다
- 실행: click "[data-tab-value=pending-sessions]"
- 실행: wait "[data-tab-value=pending-sessions][aria-current=true]"
- 실행: wait "body:not(:has([data-tab-value=interactive])) table thead th"
- 실행: wait 3000
