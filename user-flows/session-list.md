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
- 실행: wait "tbody tr [data-testid=bai-name-action-terminate]"
- 실행: wait "text=flow-session-list-main"
- 실행: wait 5000

## 타입 탭
- 경로: /project/default/session
- 하는 동작: 인터랙티브 탭을 누른다
- 기대 결과: 인터랙티브 탭이 선택되고 만든 세션이 보인다
- 실행: click "button[data-tab-value=interactive]"
- 실행: wait "button[data-tab-value=interactive][aria-current=true]"
- 실행: wait 3000
- 실행: wait "tbody tr [data-testid=bai-name-action-terminate]"

## 타입 탭 이름 확인
- 경로: /project/default/session?type=interactive&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-session-list-main%22%7D%7D
- 하는 동작: 인터랙티브 탭을 만든 세션의 이름으로 거른 화면을 새로 연다
- 기대 결과: 인터랙티브 탭에 만든 세션 한 행이 보인다
- 실행: wait "button[data-tab-value=interactive][aria-current=true]"
- 실행: wait ".bai-power-search .astryx-token"
- 실행: wait "tbody:not(:has(tr:nth-child(2))) tr [data-testid=bai-name-action-terminate]"
- 실행: wait "text=flow-session-list-main"
- 실행: wait 1000

## 배치 탭
- 경로: /project/default/session?type=interactive
- 하는 동작: 배치 탭을 누른다
- 기대 결과: 배치 탭이 선택된다
- 실행: click "button[data-tab-value=batch]"
- 실행: wait "button[data-tab-value=batch][aria-current=true]"
- 실행: wait 3000

## 배치 탭 이름 검색
- 경로: /project/default/session?type=batch&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-session-list-main%22%7D%7D
- 하는 동작: 배치 탭에서 만든 인터랙티브 세션의 이름으로 거른다
- 기대 결과: 이름 조건이 걸린 배치 목록이 비어 있다
- 실행: wait "button[data-tab-value=batch][aria-current=true]"
- 실행: wait "text=flow-session-list-main"
- 실행: wait "tbody:not(:has(tr[aria-rowindex])) .lucide-inbox"
- 실행: wait 1000

## 이름 검색
- 경로: /project/default/session?type=all
- 하는 동작: 검색 칸에 세션 이름을 입력한다
- 기대 결과: 검색한 세션 한 행만 보인다
- 실행: click ".bai-power-search input[role=combobox]"
- 실행: fill ".bai-power-search input[role=combobox]" "flow-session-list-main"
- 실행: wait 1000
- 실행: press "Enter"
- 실행: wait ".bai-power-search .astryx-token"
- 실행: wait "tbody:not(:has(tr:nth-child(2))) tr [data-testid=bai-name-action-terminate]"
- 실행: wait "text=flow-session-list-main"
- 실행: wait 1000

## 세션 상세
- 경로: /project/default/session?type=all&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-session-list-main%22%7D%7D
- 하는 동작: 세션 행을 누른다
- 기대 결과: 세션 정보가 보이고 앱과 터미널 버튼은 비활성이다
- 실행: click "tbody:not(:has(tr ~ tr)) tr:has([data-testid=bai-name-action-terminate]) td:nth-child(3)"
- 실행: wait "[data-testid=session-container-logs-button]"
- 실행: wait "button[aria-label='터미널 앱 실행하기'][aria-disabled=true]"
- 실행: wait 2000

## 상태 배지
- 경로: /project/default/session?filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-session-list-main%22%7D%7D
- 하는 동작: 세션 상세의 상태를 본다
- 기대 결과: 상태 배지가 RUNNING 이다
- 실행: click "tbody:not(:has(tr ~ tr)) tr:has([data-testid=bai-name-action-terminate]) td:nth-child(3)"
- 실행: wait "text=세션 타입"
- 실행: wait "dialog[open] :has(> button[aria-label='세션 스케줄링 기록']) .astryx-badge[title=RUNNING]"
- 실행: wait 1000

## 스케줄링 기록
- 경로: /project/default/session?filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-session-list-main%22%7D%7D
- 하는 동작: 상태 옆의 스케줄링 기록을 누른다
- 기대 결과: 상태 전이 기록이 보인다
- 실행: click "tbody:not(:has(tr ~ tr)) tr:has([data-testid=bai-name-action-terminate]) td:nth-child(3)"
- 실행: click "button[aria-label='세션 스케줄링 기록']"
- 실행: wait ".uic-modal[data-uic-modal-open] tbody tr[aria-rowindex]"
- 실행: wait 2000

## 감사 로그
- 경로: /project/default/session?type=all&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-session-list-main%22%7D%7D
- 하는 동작: 세션 이름을 눌러 세션 페이지의 감사로그 탭을 누른다
- 기대 결과: 이 세션의 감사 로그 행이 보인다
- 실행: click "tbody:not(:has(tr ~ tr)) a[href*='/session/']"
- 실행: click "button[data-tab-value=audit-log]"
- 실행: wait "button[data-tab-value=audit-log][aria-current=true]"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "text=세션 생성"
- 실행: wait 2000

## 컨테이너 로그
- 경로: /project/default/session?filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-session-list-main%22%7D%7D
- 하는 동작: 컨테이너 로그 보기를 누른다
- 기대 결과: 컨테이너 로그 창이 열린다. v2 에서는 본문이 비어 있다
- 실행: click "tbody:not(:has(tr ~ tr)) tr:has([data-testid=bai-name-action-terminate]) td:nth-child(3)"
- 실행: click "[data-testid=session-container-logs-button]"
- 실행: wait "input[placeholder=Search]"
- 실행: wait 3000

## 이름 변경 입력
- 경로: /project/default/session?type=all&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-session-list-main%22%7D%7D
- 하는 동작: 상세의 이름 옆 수정을 누른다
- 기대 결과: 세션 이름 입력 칸이 보인다
- 실행: click "tbody:not(:has(tr ~ tr)) tr:has([data-testid=bai-name-action-terminate]) td:nth-child(3)"
- 실행: click "button:has(.lucide-pencil)"
- 실행: wait "input[type=text]:focus"
- 실행: wait 1000

## 실험 기능 켜기
- 경로: /project/default/my-environment?settings=general
- 하는 동작: 설정에서 자원 그리드와 세션 모니터를 켠다
- 기대 결과: 두 항목이 선택된다
- 실행: wait "[data-testid=items-experimental-session-resource-grid]"
- 실행: wait 3000
- 실행: click "[data-testid=items-experimental-session-resource-grid] input:not(:checked), [data-testid=items-experimental-session-resource-grid]:has(input:checked) > :first-child"
- 실행: wait "[data-testid=items-experimental-session-resource-grid] input:checked"
- 실행: wait 3000
- 실행: click "[data-testid=items-experimental-session-monitor] input:not(:checked), [data-testid=items-experimental-session-monitor]:has(input:checked) > :first-child"
- 실행: wait "[data-testid=items-experimental-session-monitor] input:checked"
- 실행: wait 3000

## 세션 모니터
- 경로: /project/default/my-environment
- 하는 동작: 헤더의 세션 모니터를 누른다
- 기대 결과: 실행 중인 세션이 모니터에 보인다
- 실행: wait "[data-testid=button-session-monitor]"
- 실행: wait 3000
- 실행: click "[data-testid=button-session-monitor]"
- 실행: wait "text=flow-session-list-main"
- 실행: wait 2000

## 자원 그리드
- 경로: /admin/agent
- 하는 동작: 에이전트 상세의 세션 탭에서 그리드를 누르고 메모리를 고른다
- 기대 결과: 세션의 자원 그리드가 보인다
- 실행: wait "text=local_webui-flows-control-plane"
- 실행: click "text=local_webui-flows-control-plane"
- 실행: click "button[data-tab-value=sessions]"
- 실행: click "[role=radio][data-value=grid]"
- 실행: click "[role=radio][data-value=mem]"
- 실행: wait "[aria-label$='개의 자원 그리드']:not([aria-label='세션 0개의 자원 그리드'])"
- 실행: wait 2000

## 실험 기능 끄기
- 경로: /project/default/my-environment?settings=general&off=1
- 하는 동작: 설정에서 두 항목을 끈다
- 기대 결과: 두 항목이 해제된다
- 실행: wait "[data-testid=items-experimental-session-resource-grid]"
- 실행: wait 3000
- 실행: click "[data-testid=items-experimental-session-resource-grid] input:checked, [data-testid=items-experimental-session-resource-grid]:has(input:not(:checked)) > :first-child"
- 실행: wait "[data-testid=items-experimental-session-resource-grid] input:not(:checked)"
- 실행: wait 3000
- 실행: click "[data-testid=items-experimental-session-monitor] input:checked, [data-testid=items-experimental-session-monitor]:has(input:not(:checked)) > :first-child"
- 실행: wait "[data-testid=items-experimental-session-monitor] input:not(:checked)"
- 실행: wait 3000

## 실험 기능 저장 확인
- 경로: /project/default/my-environment?settings=general&check=1
- 하는 동작: 설정을 새로 연다
- 기대 결과: 두 항목이 해제된 채로 남는다
- 실행: wait "[data-testid=items-experimental-session-resource-grid] input:not(:checked)"
- 실행: wait "[data-testid=items-experimental-session-monitor] input:not(:checked)"
- 실행: click "[data-testid=items-experimental-session-monitor] > :first-child"
- 실행: wait 1000

## 세션 종료 확인
- 경로: /project/default/session?filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-session-list-main%22%7D%7D
- 하는 동작: 종료 버튼을 누른다
- 기대 결과: 종료 확인 창이 보인다
- 실행: click "tbody:not(:has(tr ~ tr)) tr:has([data-testid=bai-name-action-terminate]) td:nth-child(3)"
- 실행: click "dialog[open] button:has([aria-label=terminate])"
- 실행: wait "[role=dialog][aria-modal=true] button[data-variant=destructive]"
- 실행: wait 1000

## 세션 종료
- 경로: /project/default/session?type=all&step=terminate&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-session-list-main%22%7D%7D
- 하는 동작: flow-session-list-main 세션의 상세에서 세션 종료를 누르고 확인한다
- 기대 결과: 종료됨 목록에 세션이 보인다
- 실행: click "tbody:not(:has(tr ~ tr)) tr:has([data-testid=bai-name-action-terminate]) td:nth-child(3)"
- 실행: click "dialog[open] button:has([aria-label=terminate])"
- 실행: wait 1500
- 실행: click "[role=dialog][aria-modal=true] button[data-variant=destructive]"
- 실행: wait "dialog[open] button[aria-disabled=true]:has([aria-label=terminate])"
- 실행: wait 45000

## 종료된 세션
- 경로: /project/default/session?type=all&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-session-list-main%22%7D%7D
- 하는 동작: 종료됨 필터를 누른다
- 기대 결과: 실행 중 목록이 비어 있고 종료됨 목록에 종료한 세션이 보인다
- 실행: wait ".bai-power-search .astryx-token"
- 실행: wait "tbody:not(:has(tr[aria-rowindex])) .lucide-inbox"
- 실행: click "text=종료됨"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "text=TERMINATED"
- 실행: wait "text=flow-session-list-main"
- 실행: wait 2000
