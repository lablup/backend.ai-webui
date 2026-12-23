# 사용자 관리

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

## 사용자 목록
- 경로: /admin/dashboard
- 하는 동작: 관리자 콘솔의 사용자 메뉴를 누른다
- 기대 결과: 사용자 목록과 행의 수정 동작이 보인다
- 실행: press "Escape"
- 실행: click "a[href='/admin/users']"
- 실행: wait "tbody [data-testid=bai-name-action-edit]"
- 실행: wait 2000

## 사용자 생성 창
- 경로: /admin/users
- 하는 동작: 사용자 생성을 누른다
- 기대 결과: 이메일, 비밀번호, 프로젝트를 넣는 창이 열린다
- 실행: click "button:has(.lucide-plus)"
- 실행: wait ".uic-modal[data-uic-modal-open] #email"
- 실행: wait 1000

## 사용자 생성 입력
- 경로: /admin/users
- 하는 동작: 새 사용자의 이메일, 사용자 이름, 비밀번호를 넣는다
- 기대 결과: 비밀번호가 가려진 채 입력한 값이 보인다
- 실행: fill ".uic-modal[data-uic-modal-open] #email" "flow-users-user@example.com"
- 실행: fill ".uic-modal[data-uic-modal-open] #username" "flow-users-user"
- 실행: fill ".uic-modal[data-uic-modal-open] #password" "${FLOW_USER_PASSWORD}"
- 실행: fill ".uic-modal[data-uic-modal-open] #password_confirm" "${FLOW_USER_PASSWORD}"
- 실행: wait ".uic-modal[data-uic-modal-open] #password_confirm"

## 사용자 생성
- 경로: /admin/users
- 하는 동작: 생성을 누른다
- 기대 결과: 창이 닫히고 새 사용자가 목록에 보인다
- 실행: wait ".uic-modal[data-uic-modal-open] input#email[value='flow-users-user@example.com']"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait 2000

## 만든 사용자 찾기
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D
- 하는 동작: 이메일로 거른 목록을 연다
- 기대 결과: 새 사용자 한 명만 보인다
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: wait 2000

## 사용자 상세
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D
- 하는 동작: 사용자 정보를 누른다
- 기대 결과: 계정 정보와 소속을 보여 주는 창이 열린다
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-info]"
- 실행: wait ".uic-modal[data-uic-modal-open] [data-testid=bai-name-action-edit-labels]"
- 실행: wait 2000

## 사용자 수정 창
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&v=1
- 하는 동작: 수정을 누른다
- 기대 결과: 계정 값이 채워진 수정 창이 열린다
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-edit]"
- 실행: wait ".uic-modal[data-uic-modal-open] #full_name"
- 실행: wait 1000

## 성명과 허용 IP 입력
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&v=1
- 하는 동작: 성명과 허용된 클라이언트 IP 를 넣는다
- 기대 결과: 입력한 성명과 IP 항목이 보인다
- 실행: fill ".uic-modal[data-uic-modal-open] #full_name" "Flow Users User"
- 실행: fill "input[aria-label='허용된 클라이언트 IP']" "10.0.0.0/8"
- 실행: wait 1000
- 실행: press "Enter"
- 실행: wait ".uic-modal[data-uic-modal-open] input#full_name[value='Flow Users User']"
- 실행: wait "text=10.0.0.0/8"
- 실행: wait 1000

## 사용자 수정 저장
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&v=1
- 하는 동작: 저장을 누른다
- 기대 결과: 목록에 성명과 허용 IP 가 보이고 수정 창이 다시 열린다
- 실행: wait ".uic-modal[data-uic-modal-open] input#email[value='flow-users-user@example.com']"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait "text=Flow Users User"
- 실행: wait "text=10.0.0.0/8"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-edit]"
- 실행: wait ".uic-modal[data-uic-modal-open] input#email[value='flow-users-user@example.com']"
- 실행: wait 2000

## 프로젝트 소속 변경 창
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&v=2
- 하는 동작: 수정 창에서 프로젝트 선택 목록을 연다
- 기대 결과: 더할 수 있는 프로젝트가 보인다
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-edit]"
- 실행: click ".uic-modal[data-uic-modal-open] #project_ids"
- 실행: wait ":popover-open [role=option]"
- 실행: wait 1000

## 로그인 세션 탭
- 경로: /admin/users?tab=loginSessions
- 하는 동작: 로그인 세션 탭을 연다
- 기대 결과: 사용자들의 로그인 세션 목록이 보인다
- 실행: wait "text=클라이언트 종류"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait 3000

## 로그인 차단 해제 확인
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&v=3
- 하는 동작: 행의 추가 작업에서 로그인 차단 해제를 누른다
- 기대 결과: 차단 해제를 확인하는 창이 열린다
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) button:has(.lucide-ellipsis-vertical)"
- 실행: click ":popover-open [role=menuitem]:has(.lucide-lock-open)"
- 실행: wait ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait 1000

## 로그인 차단 해제
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&v=3
- 하는 동작: 확인 창의 로그인 차단 해제를 누른다
- 기대 결과: 차단을 해제했다는 안내가 보인다
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 1000

## 비활성화 확인
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&v=4
- 하는 동작: 비활성화를 누른다
- 기대 결과: 비활성화를 확인하는 창이 열린다
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-toggle-status]"
- 실행: wait ":popover-open button[data-variant=destructive]"
- 실행: wait 1000

## 비활성화
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&v=4
- 하는 동작: 확인 창의 비활성화를 누른다
- 기대 결과: 사용자가 활성 목록에서 사라진다
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click ":popover-open button[data-variant=destructive]"
- 실행: wait "body:not(:has(tbody tr[aria-rowindex]))"
- 실행: wait 2000

## 비활성 목록
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&status=INACTIVE
- 하는 동작: 비활성 목록에서 사용자를 찾는다
- 기대 결과: 비활성화한 사용자가 보인다
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: wait 2000

## 사용자 삭제 확인
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&status=INACTIVE
- 하는 동작: 행의 추가 작업에서 사용자 삭제를 누른다
- 기대 결과: 삭제를 확인하는 창이 열린다
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) button:has(.lucide-ellipsis-vertical)"
- 실행: click ":popover-open [role=menuitem]:has(.lucide-trash-2)"
- 실행: wait ".uic-modal[data-uic-modal-open] button[data-variant=destructive]"
- 실행: wait 1000

## 사용자 삭제
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&status=INACTIVE
- 하는 동작: 확인 창의 삭제를 누른다
- 기대 결과: 삭제한 상태가 되어 다시 활성화와 영구 삭제를 고를 수 있다
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 1000

## 영구 삭제 확인 창
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&status=INACTIVE&v=1
- 하는 동작: 행의 영구 삭제를 누른다
- 기대 결과: 확인 문구를 넣어야 하는 영구 삭제 창이 열린다
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-purge]"
- 실행: wait ".uic-modal[data-uic-modal-open] input"
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait 1000

## 영구 삭제
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&status=INACTIVE&v=1
- 하는 동작: 확인 문구를 넣고 영구 삭제를 누른다
- 기대 결과: 창이 닫히고 영구 삭제 요청 안내가 보인다
- 실행: wait "text=flow-users-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: fill ".uic-modal[data-uic-modal-open] input" "영구 삭제"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 3000

## 영구 삭제 결과
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-users-user%40example.com%22%7D%7D&status=INACTIVE&v=2
- 하는 동작: 비활성 목록을 다시 연다
- 기대 결과: 삭제한 사용자가 목록에 없다
- 실행: wait "text=표시할 데이터가 없습니다"
- 실행: wait "body:not(:has(tbody tr[aria-rowindex]))"
- 실행: wait 2000

## 일괄 생성 창
- 경로: /admin/users?v=bulk
- 하는 동작: 사용자 생성 옆의 더보기에서 사용자 일괄 생성을 누른다
- 기대 결과: 접두어, 접미어, 인원을 넣는 창이 열린다
- 실행: click "button:has(.lucide-ellipsis)"
- 실행: click "text=사용자 일괄 생성"
- 실행: wait ".uic-modal[data-uic-modal-open] #email_prefix"
- 실행: wait 1000

## CSV 일괄 생성 창
- 경로: /admin/users?v=csv
- 하는 동작: 더보기에서 CSV로 사용자 일괄 생성을 누른다
- 기대 결과: CSV 파일을 올리는 창이 열린다
- 실행: click "button:has(.lucide-ellipsis)"
- 실행: click "text=CSV로 사용자"
- 실행: wait ".uic-modal[data-uic-modal-open]"
- 실행: wait 1000
