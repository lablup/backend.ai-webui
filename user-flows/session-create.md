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
- 실행: wait "input[role=combobox]"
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
- 실행: wait "text=flow-session-create-main"
- 실행: wait 3000

## 배치 세션 입력
- 경로: /project/default/session/start?formValues=%7B%22sessionType%22%3A%22batch%22%2C%22sessionName%22%3A%22flow-session-create-batch%22%7D
- 하는 동작: 배치 타입의 시작 명령과 예약 항목을 본다
- 기대 결과: 시작 명령 입력이 보인다
- 실행: wait "textarea"
- 실행: wait 2000

## 최근 기록
- 경로: /project/default/session/start
- 하는 동작: 최근 기록을 눌러 템플릿 창을 연다
- 기대 결과: 최근에 만든 세션 구성이 보인다
- 실행: click "text=최근 기록"
- 실행: wait "[role=dialog][aria-modal=true] table tbody tr[aria-rowindex]"
- 실행: wait "text=flow-session-create-main"
- 실행: wait 1000

## 만든 세션 종료
- 경로: /project/default/session
- 하는 동작: flow-session-create-main 세션의 상세에서 세션 종료를 누르고 확인한다
- 기대 결과: 상세의 상태가 종료 중이나 종료됨으로 바뀐다
- 실행: click "text=flow-session-create-main"
- 실행: click "button[aria-label='세션 종료하기']:not([data-testid])"
- 실행: wait 1500
- 실행: click "[role=dialog][aria-modal=true] button[data-variant=destructive]"
- 실행: wait "button[aria-label='세션 종료하기']:not([data-testid]):disabled"
- 실행: wait 1000

