# 채팅

## 로그인
- 경로: /
- 하는 동작: 일반 사용자로 로그인한다
- 기대 결과: 로그인한 첫 화면이 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_USER_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_USER_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 3000

## 채팅 화면
- 경로: /project/default/dashboard
- 하는 동작: 채팅 메뉴를 누른다
- 기대 결과: 배포를 고르는 칸과 메시지 입력 칸이 보인다
- 실행: click "a[href='/project/default/chat']"
- 실행: wait "[data-testid=chat-message-list]"
- 실행: wait 3000

## 배포 선택 목록
- 경로: /project/default/chat
- 하는 동작: 배포 선택을 누른다
- 기대 결과: 배포가 하나도 없는 상태를 전제로, 목록에 결과 없음 안내가 보인다
- 실행: click "text=배포 선택"
- 실행: wait 2000
- 실행: wait "text=결과 없음"

## 배포 없는 입력 상태
- 경로: /project/default/chat
- 하는 동작: 목록을 닫고 메시지 입력 칸을 본다
- 기대 결과: 주소가 유효하지 않다는 오류가 보이고 보내기 버튼은 비활성이다
- 실행: press "Escape"
- 실행: wait "text=유효하지 않습니다"
- 실행: wait "button[aria-label='보내기'][disabled], button[aria-label='보내기'][aria-disabled=true]"
- 실행: wait 1000

## 첨부파일
- 경로: /project/default/chat
- 하는 동작: 첨부파일 버튼을 본다. 실행기에 파일 올리기 명령이 없어 고르지 않는다
- 기대 결과: 배포를 고르지 않아 첨부파일 버튼이 비활성이다
- 실행: wait "button:has(.lucide-paperclip)[disabled], button:has(.lucide-paperclip)[aria-disabled=true]"

## 파라미터
- 경로: /project/default/chat
- 하는 동작: 파라미터를 누르고 사용 스위치를 켠다
- 기대 결과: 최대 토큰, 온도 등을 바꿀 수 있는 창이 열린다
- 실행: click "text=파라미터"
- 실행: wait "[role=slider]"
- 실행: click "[role=switch]"
- 실행: wait 1000
- 실행: wait "[role=switch]:checked, [role=switch][aria-checked=true]"

## 채팅 히스토리
- 경로: /project/default/chat
- 하는 동작: 창을 닫고 히스토리를 누른다
- 기대 결과: 저장된 채팅 목록이 열린다
- 실행: press "Escape"
- 실행: wait 1000
- 실행: click "button:has(.lucide-history)"
- 실행: wait "button:has([class*=lucide-trash])"
- 실행: wait 1500

## 커스텀 배포 연결 실패
- 경로: /project/default/dashboard
- 하는 동작: 채팅 메뉴로 돌아가 배포 선택의 커스텀 배포 연결을 누르고, 응답하지 않는 이 컴퓨터의 주소를 Base URL 에 넣어 연결한다. API 키는 비워 둔다
- 기대 결과: 엔드포인트에 연결할 수 없다는 오류가 보인다
- 실행: click "a[href='/project/default/chat']"
- 실행: click "text=배포 선택"
- 실행: click "text=커스텀 배포 연결"
- 실행: fill "input[placeholder='https://api.example.com/v1']" "http://127.0.0.1:18999/v1"
- 실행: click "button[data-variant=primary]:has(.lucide-link)"
- 실행: wait "text=엔드포인트에 연결할 수 없습니다"
- 실행: wait 1000

## 비교 채팅과 입력 동기화
- 경로: /project/default/dashboard
- 하는 동작: 채팅 메뉴로 돌아가 비교 채팅 추가를 누르고 첫 창의 입력 동기화 단추를 누른다
- 기대 결과: 채팅 창 두 개가 나란히 보이고 누른 창의 동기화가 꺼진다
- 실행: click "a[href='/project/default/chat']"
- 실행: click "text=비교 채팅 추가"
- 실행: wait "[aria-label='채팅 입력 동기화']"
- 실행: wait 1000
- 실행: click "[aria-label='채팅 입력 동기화']"
- 실행: wait 2000
- 실행: wait "[aria-label='채팅 입력 동기화']:has(.lucide-toggle-left)"

## 프로젝트 관리자 로그인
- 경로: /project/default/chat
- 하는 동작: 프로젝트 관리자 계정으로 다시 로그인한다
- 기대 결과: 로그인한 첫 화면이 보인다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "[role=menu] [role=menuitem]:has(.lucide-log-out)"
- 실행: wait "input[autocomplete=username]"
- 실행: wait 3000
- 실행: fill "input[autocomplete=username]" "${FLOW_PROJECT_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_PROJECT_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 3000

## 프로젝트 관리자 채팅
- 경로: /project/default/dashboard
- 하는 동작: 프로젝트 설정으로 들어가 채팅 메뉴를 누른다
- 기대 결과: 프로젝트 설정의 채팅 화면이 열린다
- 실행: click "a[href$='/admin/dashboard']"
- 실행: click "a[href='/project/default/admin/chat']"
- 실행: wait "[data-testid=chat-message-list]"
- 실행: wait 3000

## 시스템 관리자 로그인
- 경로: /project/default/admin/chat
- 하는 동작: 시스템 관리자 계정으로 다시 로그인한다
- 기대 결과: 로그인한 첫 화면이 보인다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "[role=menu] [role=menuitem]:has(.lucide-log-out)"
- 실행: wait "input[autocomplete=username]"
- 실행: wait 3000
- 실행: fill "input[autocomplete=username]" "${FLOW_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 3000
- 실행: press "Escape"
- 실행: wait 1000
- 실행: press "Escape"
- 실행: wait 1000
- 실행: wait "[data-testid=user-dropdown-button]"

## 관리자 채팅
- 경로: /admin/dashboard
- 하는 동작: 관리자 설정의 채팅 메뉴를 누른다
- 기대 결과: 관리자 채팅 화면이 열린다
- 실행: click "a[href='/admin/chat']"
- 실행: wait "[data-testid=chat-message-list]"
- 실행: wait 3000
