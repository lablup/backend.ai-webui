# 세션 만들기

## 일반 사용자 로그인
- 경로: /
- 하는 동작: 일반 사용자 계정으로 로그인한다
- 기대 결과: 대시보드가 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_USER_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_USER_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000

## 세션 메뉴
- 경로: /project/default/dashboard
- 하는 동작: 사이드바의 세션을 누른다
- 기대 결과: 세션 시작 버튼이 있는 세션 화면이 보인다
- 실행: click "a[href='/project/default/session']"
- 실행: wait "a[href*='/session/start']"
- 실행: wait 2000

## 세션 타입
- 경로: /project/default/session
- 하는 동작: 세션 시작을 누른다
- 기대 결과: 세션 타입과 세션 이름 입력이 보인다
- 실행: click "a[href*='/session/start']"
- 실행: wait "#sessionName"
- 실행: wait 3000

## 일반 사용자 생성 시도
- 경로: /project/default/session/start?step=4&formValues=%7B%22sessionType%22%3A%22interactive%22%2C%22sessionName%22%3A%22flow-session-create-user%22%7D
- 하는 동작: 검토 단계에서 시작을 누르고 확인한다
- 기대 결과: 세션이 만들어져 세션 목록에 보인다
- 실행: click "button[data-variant=primary]:has(.lucide-circle-play)"
- 실행: wait 1500
- 실행: click "[role=dialog][aria-modal=true] button[data-variant=primary]"
- 실행: wait "tbody tr [data-testid=bai-name-action-terminate]"
- 실행: wait "text=flow-session-create-user"

## 관리자 로그인
- 경로: /project/default/dashboard
- 하는 동작: 로그아웃하고 시스템 관리자 계정으로 로그인한다
- 기대 결과: 대시보드가 보인다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "[role=menu] [role=menuitem]:has(.lucide-log-out)"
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

## 잘못된 세션 이름
- 경로: /project/default/session/start
- 하는 동작: 세션 이름에 허용되지 않는 글자를 넣는다
- 기대 결과: 입력 오류 안내가 보인다
- 실행: fill "#sessionName" "a b!"
- 실행: press "Tab"
- 실행: wait "#sessionName[aria-invalid=true]"
- 실행: wait 1000

## 실행 환경과 자원
- 경로: /project/default/session/start?step=1&formValues=%7B%22sessionType%22%3A%22interactive%22%2C%22sessionName%22%3A%22flow-session-create-main%22%7D
- 하는 동작: 실행 환경과 자원 할당 단계를 본다
- 기대 결과: 자원 그룹, 자원 프리셋, 클러스터 모드가 보인다
- 실행: wait "text=클러스터 모드"
- 실행: wait 3000
- 실행: click "input[role=spinbutton][aria-valuenow='1']"
- 실행: wait 1000

## 자원 프리셋 목록
- 경로: /project/default/session/start?step=1&formValues=%7B%22sessionType%22%3A%22interactive%22%2C%22sessionName%22%3A%22flow-session-create-main%22%7D
- 하는 동작: 자원 프리셋 목록을 연다
- 기대 결과: 고를 수 있는 자원 프리셋이 보인다
- 실행: wait "button[aria-label='자원 프리셋']"
- 실행: wait 3000
- 실행: click "button[aria-label='자원 프리셋']"
- 실행: wait "button[aria-label='자원 프리셋'][aria-expanded=true]"
- 실행: wait 1000

## 자원 한도 초과
- 경로: /project/default/session/start?step=1&formValues=%7B%22sessionType%22%3A%22interactive%22%2C%22sessionName%22%3A%22flow-session-create-main%22%2C%22allocationPreset%22%3A%22custom%22%2C%22resource%22%3A%7B%22cpu%22%3A999%2C%22mem%22%3A%22999g%22%2C%22shmem%22%3A%2264m%22%2C%22accelerator%22%3A0%7D%7D
- 하는 동작: 한 노드보다 큰 CPU 와 메모리를 넣는다
- 기대 결과: 자원 입력에 한도를 넘었다는 오류가 보인다
- 실행: wait "input[role=spinbutton][aria-invalid=true]"
- 실행: click "input[role=spinbutton][aria-invalid=true]"
- 실행: wait 2000

## 클러스터 크기
- 경로: /project/default/session/start?step=1&formValues=%7B%22sessionType%22%3A%22interactive%22%2C%22sessionName%22%3A%22flow-session-create-main%22%2C%22cluster_mode%22%3A%22single-node%22%2C%22cluster_size%22%3A2%7D
- 하는 동작: 단일 노드 클러스터의 크기를 2 로 넣는다
- 기대 결과: 클러스터 모드가 단일 노드이고 크기가 2 다
- 실행: wait "[role=radio][data-value=single-node][aria-checked=true]"
- 실행: wait "input[role=spinbutton][aria-valuenow='2']"
- 실행: click "input[role=spinbutton][aria-valuenow='2']"
- 실행: wait 2000

## 클러스터 크기 검토
- 경로: /project/default/session/start?step=4&formValues=%7B%22sessionType%22%3A%22interactive%22%2C%22sessionName%22%3A%22flow-session-create-main%22%2C%22cluster_mode%22%3A%22single-node%22%2C%22cluster_size%22%3A2%7D
- 하는 동작: 클러스터 크기 2 의 구성을 검토한다. 에이전트가 한 대라 만들지 않는다
- 기대 결과: 검토 화면에 단일 노드와 크기 2 가 보인다
- 실행: wait "text=0.25"
- 실행: wait "text=단일 노드"
- 실행: wait 3000

## 폴더 마운트 단계
- 경로: /project/default/session/start?step=2&formValues=%7B%22sessionType%22%3A%22interactive%22%2C%22sessionName%22%3A%22flow-session-create-main%22%7D
- 하는 동작: 데이터와 폴더 단계를 본다
- 기대 결과: 폴더 선택 화면이 보인다
- 실행: wait "text=폴더를 선택해주세요"
- 실행: wait 3000

## 네트워크 단계
- 경로: /project/default/session/start?step=3&formValues=%7B%22sessionType%22%3A%22interactive%22%2C%22sessionName%22%3A%22flow-session-create-main%22%7D
- 하는 동작: 네트워크 단계를 본다
- 기대 결과: 사전 개방 포트 입력이 보인다
- 실행: wait "text=사전 개방 포트"
- 실행: wait 1000

## 검토와 시작 확인
- 경로: /project/default/session/start?step=4&formValues=%7B%22sessionType%22%3A%22interactive%22%2C%22sessionName%22%3A%22flow-session-create-main%22%7D
- 하는 동작: 검토 단계에서 시작을 누른다
- 기대 결과: 마운트한 폴더가 없다는 확인 창이 보인다
- 실행: click "button[data-variant=primary]:has(.lucide-circle-play)"
- 실행: wait "text=계속 진행하시겠습니까"
- 실행: wait 1000

## 인터랙티브 세션 생성
- 경로: /project/default/session/start?step=4&formValues=%7B%22sessionType%22%3A%22interactive%22%2C%22sessionName%22%3A%22flow-session-create-main%22%7D
- 하는 동작: 확인 창의 시작을 누른다
- 기대 결과: 세션 목록에 만든 세션이 보인다
- 실행: click "button[data-variant=primary]:has(.lucide-circle-play)"
- 실행: wait 1500
- 실행: click "[role=dialog][aria-modal=true] button[data-variant=primary]"
- 실행: wait "tbody tr [data-testid=bai-name-action-terminate]"
- 실행: wait 3000

## 만든 세션 확인
- 경로: /project/default/session?type=all&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-session-create-main%22%7D%7D
- 하는 동작: 세션 목록을 만든 세션의 이름으로 거른 화면을 새로 연다
- 기대 결과: 만든 세션 한 행이 보인다
- 실행: wait ".bai-power-search .astryx-token"
- 실행: wait "tbody:not(:has(tr:nth-child(2))) tr [data-testid=bai-name-action-terminate]"
- 실행: wait "text=flow-session-create-main"
- 실행: wait 1000

## 배치 세션 입력
- 경로: /project/default/session/start?formValues=%7B%22sessionType%22%3A%22batch%22%2C%22sessionName%22%3A%22flow-session-create-batch%22%7D
- 하는 동작: 배치 타입의 시작 명령과 예약 항목을 본다
- 기대 결과: 시작 명령 입력이 보인다
- 실행: wait "textarea"
- 실행: wait 2000

## 최근 기록
- 경로: /project/default/session/start
- 하는 동작: 최근 기록을 눌러 템플릿 창을 연다
- 기대 결과: 최근 기록 창이 열리고 구성이 보인다
- 실행: click "text=최근 기록"
- 실행: wait "[role=dialog][aria-modal=true] table tbody tr[aria-rowindex]"
- 실행: wait "text=flow-session-create-main"
- 실행: wait 1000

## 만든 세션 종료
- 경로: /project/default/session?filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-session-create-main%22%7D%7D
- 하는 동작: flow-session-create-main 세션의 상세에서 세션 종료를 누르고 확인한다
- 기대 결과: 상세의 상태가 종료 중이나 종료됨으로 바뀐다
- 실행: click "tbody:not(:has(tr ~ tr)) tr:has([data-testid=bai-name-action-terminate]) td:nth-child(3)"
- 실행: click "dialog[open] button:has([aria-label=terminate])"
- 실행: wait 1500
- 실행: click "[role=dialog][aria-modal=true] button[data-variant=destructive]"
- 실행: wait "dialog[open] button[aria-disabled=true]:has([aria-label=terminate])"
- 실행: wait 1000

