# 역할과 권한 관리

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

## 역할 목록
- 경로: /admin/dashboard
- 하는 동작: 관리자 콘솔의 RBAC 관리 메뉴를 누른다
- 기대 결과: 역할 목록과 행의 동작이 보인다
- 실행: press "Escape"
- 실행: click "a[href='/admin/rbac']"
- 실행: wait "tbody [data-testid=bai-name-action-edit-labels]"
- 실행: wait 2000

## 역할 프리셋 탭
- 경로: /admin/rbac?tab=presets
- 하는 동작: 프리셋 탭을 연다
- 기대 결과: 기본 역할 프리셋 목록이 보인다
- 실행: wait "tbody [data-testid=bai-name-action-edit-labels]"
- 실행: wait "text=project_admin"
- 실행: wait 2000

## 역할 프리셋 상세
- 경로: /admin/rbac?tab=presets
- 하는 동작: project_admin 프리셋을 누른다
- 기대 결과: 프리셋의 권한을 보여 주는 상세가 열린다
- 실행: click "text=project_admin"
- 실행: wait "dialog.astryx-drawer[open] table"
- 실행: wait 2000

## 할당할 사용자 생성 입력
- 경로: /admin/users
- 하는 동작: 사용자 화면에서 역할을 줄 새 사용자를 입력한다
- 기대 결과: 비밀번호가 가려진 채 입력한 값이 보인다
- 실행: click "button:has(.lucide-plus)"
- 실행: fill ".uic-modal[data-uic-modal-open] #email" "flow-rbac-user@example.com"
- 실행: fill ".uic-modal[data-uic-modal-open] #username" "flow-rbac-user"
- 실행: fill ".uic-modal[data-uic-modal-open] #password" "${FLOW_USER_PASSWORD}"
- 실행: fill ".uic-modal[data-uic-modal-open] #password_confirm" "${FLOW_USER_PASSWORD}"
- 실행: wait ".uic-modal[data-uic-modal-open] input#email[value='flow-rbac-user@example.com']"

## 할당할 사용자 생성
- 경로: /admin/users
- 하는 동작: 생성을 누른다
- 기대 결과: 창이 닫히고 새 사용자가 보인다
- 실행: wait ".uic-modal[data-uic-modal-open] input#email[value='flow-rbac-user@example.com']"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait "text=flow-rbac-user@example.com"
- 실행: wait 2000

## 역할 생성 창
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&v=create
- 하는 동작: 역할 생성을 누른다
- 기대 결과: 이름, 적용 범위, 적용 대상을 넣는 창이 열린다
- 실행: click "button:has(.lucide-plus)"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name"
- 실행: wait 1000

## 역할 생성 입력
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&v=create
- 하는 동작: 이름을 넣고 적용 범위를 도메인, 적용 대상을 default 로 고른다
- 기대 결과: 입력한 이름과 고른 범위, 대상이 보인다
- 실행: fill ".uic-modal[data-uic-modal-open] #name" "flow-rbac-role"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] #scopeType"
- 실행: wait ":popover-open [role=option]"
- 실행: click "text=도메인"
- 실행: wait "body:not(:has(:popover-open [role=option]))"
- 실행: click ".uic-modal[data-uic-modal-open] button[aria-haspopup=listbox]:not(#scopeType):not([aria-disabled=true])"
- 실행: wait ":popover-open [role=option]"
- 실행: click "text=default"
- 실행: wait "body:not(:has(:popover-open [role=option]))"
- 실행: wait "text=도메인"
- 실행: wait "text=default"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-rbac-role']"
- 실행: wait 1000

## 역할 생성
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&v=create
- 하는 동작: OK 를 누른다
- 기대 결과: 창이 닫히고 생성 안내가 보인다
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-rbac-role']"
- 실행: wait "text=도메인"
- 실행: wait "text=default"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 2000

## 역할 상세와 권한
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D
- 하는 동작: 이름으로 거른 목록에서 역할 이름을 누른다
- 기대 결과: 역할 정보와 권한 탭이 열린다
- 실행: wait "text=flow-rbac-role"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) tr button"
- 실행: wait "dialog.astryx-drawer[open]"
- 실행: wait 1000
- 실행: wait "dialog.astryx-drawer[open] table"
- 실행: wait 2000

## 역할 할당 탭
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&v=1
- 하는 동작: 상세의 역할 할당 탭을 누른다
- 기대 결과: 할당한 사용자 목록과 사용자 할당 버튼이 보인다
- 실행: wait "text=flow-rbac-role"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) tr button"
- 실행: wait "dialog.astryx-drawer[open]"
- 실행: wait 1000
- 실행: click "text=역할 할당"
- 실행: wait "dialog.astryx-drawer[open] button:has(.lucide-plus)"
- 실행: wait 2000

## 사용자 할당 창
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&v=assign-open
- 하는 동작: 사용자 할당을 누른다
- 기대 결과: 사용자를 고르는 창이 열린다
- 실행: wait "text=flow-rbac-role"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) tr button"
- 실행: wait "dialog.astryx-drawer[open]"
- 실행: wait 1000
- 실행: click "text=역할 할당"
- 실행: wait "dialog.astryx-drawer[open] button:has(.lucide-plus)"
- 실행: click "dialog.astryx-drawer[open] button:has(.lucide-plus)"
- 실행: wait ".uic-modal[data-uic-modal-open] button[aria-haspopup]"
- 실행: wait 1000
- 실행: wait 1000

## 할당할 사용자 선택
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&v=assign-select
- 하는 동작: 목록에서 만든 사용자를 검색해 고른다
- 기대 결과: 고른 사용자가 창에 보인다
- 실행: wait "text=flow-rbac-role"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) tr button"
- 실행: wait "dialog.astryx-drawer[open]"
- 실행: wait 1000
- 실행: click "text=역할 할당"
- 실행: wait "dialog.astryx-drawer[open] button:has(.lucide-plus)"
- 실행: click "dialog.astryx-drawer[open] button:has(.lucide-plus)"
- 실행: wait ".uic-modal[data-uic-modal-open] button[aria-haspopup]"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[aria-haspopup]"
- 실행: wait ":popover-open input"
- 실행: fill ":popover-open input" "flow-rbac-user@example.com"
- 실행: wait 2000
- 실행: click "text=flow-rbac-user@example.com"
- 실행: wait 1000
- 실행: press "Escape"
- 실행: wait ".uic-modal[data-uic-modal-open] button[aria-haspopup]"
- 실행: wait "text=flow-rbac-user@example.com"

## 사용자 할당
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&v=assign
- 하는 동작: 할당을 누른다
- 기대 결과: 창이 닫히고 할당한 사용자가 목록에 보인다
- 실행: wait "text=flow-rbac-role"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) tr button"
- 실행: wait "dialog.astryx-drawer[open]"
- 실행: wait 1000
- 실행: click "text=역할 할당"
- 실행: wait "dialog.astryx-drawer[open] button:has(.lucide-plus)"
- 실행: click "dialog.astryx-drawer[open] button:has(.lucide-plus)"
- 실행: wait ".uic-modal[data-uic-modal-open] button[aria-haspopup]"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[aria-haspopup]"
- 실행: wait ":popover-open input"
- 실행: fill ":popover-open input" "flow-rbac-user@example.com"
- 실행: wait 2000
- 실행: click "text=flow-rbac-user@example.com"
- 실행: wait 1000
- 실행: press "Escape"
- 실행: wait ".uic-modal[data-uic-modal-open] button[aria-haspopup]"
- 실행: wait "text=flow-rbac-user@example.com"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait "dialog.astryx-drawer[open] [data-testid=bai-name-action-delete]"
- 실행: wait 2000

## 할당 해제 확인
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&v=2
- 하는 동작: 역할 할당 탭에서 할당 해제를 누른다
- 기대 결과: 해제를 확인하는 창이 열린다
- 실행: wait "text=flow-rbac-role"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) tr button"
- 실행: wait "dialog.astryx-drawer[open]"
- 실행: wait 1000
- 실행: click "text=역할 할당"
- 실행: wait "dialog.astryx-drawer[open] button:has(.lucide-plus)"
- 실행: wait "dialog.astryx-drawer[open] tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-delete]"
- 실행: click "dialog.astryx-drawer[open] tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-delete]"
- 실행: wait ".uic-modal[data-uic-modal-open] button[data-variant]"
- 실행: wait "text=flow-rbac-user@example.com"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=list]:not(:has([role=listitem] ~ [role=listitem])) [role=listitem]"
- 실행: wait 1000

## 할당 해제
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&v=release
- 하는 동작: 확인 창의 해제를 누른다
- 기대 결과: 사용자가 할당 목록에서 사라진다
- 실행: wait "text=flow-rbac-role"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) tr button"
- 실행: wait "dialog.astryx-drawer[open]"
- 실행: wait 1000
- 실행: click "text=역할 할당"
- 실행: wait "dialog.astryx-drawer[open] button:has(.lucide-plus)"
- 실행: wait "dialog.astryx-drawer[open] tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-delete]"
- 실행: click "dialog.astryx-drawer[open] tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-delete]"
- 실행: wait ".uic-modal[data-uic-modal-open] button[data-variant]"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=list]:not(:has([role=listitem] ~ [role=listitem])) [role=listitem]"
- 실행: wait "text=flow-rbac-user@example.com"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary], .uic-modal[data-uic-modal-open] button[data-variant=destructive]"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait "dialog.astryx-drawer[open]:not(:has([data-testid=bai-name-action-delete]))"
- 실행: wait 2000

## 역할 비활성화 확인
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&v=3
- 하는 동작: 행의 비활성화를 누른다
- 기대 결과: 비활성화를 확인하는 창이 열린다
- 실행: wait "text=flow-rbac-role"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-deactivate]"
- 실행: wait ":popover-open button[data-variant=destructive]"
- 실행: wait 1000

## 역할 비활성화
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&v=3
- 하는 동작: 확인 창의 비활성화를 누른다
- 기대 결과: 역할이 활성 목록에서 사라진다
- 실행: wait "text=flow-rbac-role"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click ":popover-open button[data-variant=destructive]"
- 실행: wait "body:not(:has([data-testid=bai-name-action-deactivate]))"
- 실행: wait 2000

## 비활성 역할 목록
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&status=DELETED
- 하는 동작: 비활성 목록에서 역할을 찾는다
- 기대 결과: 역할과 활성화, 삭제 동작이 보인다
- 실행: wait "text=flow-rbac-role"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: wait "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-purge]"
- 실행: wait 2000

## 역할 삭제 확인 창
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&status=DELETED
- 하는 동작: 삭제를 누른다
- 기대 결과: 역할 이름을 넣어야 하는 삭제 창이 열린다
- 실행: wait "text=flow-rbac-role"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-purge]"
- 실행: wait ".uic-modal[data-uic-modal-open] input"
- 실행: wait 1000

## 역할 삭제
- 경로: /admin/rbac?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-rbac-role%22%7D%7D&status=DELETED
- 하는 동작: 역할 이름을 넣고 삭제를 누른다
- 기대 결과: 창이 닫히고 역할이 목록에서 사라진다
- 실행: wait "text=flow-rbac-role"
- 실행: fill ".uic-modal[data-uic-modal-open] input" "flow-rbac-role"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait "body:not(:has([data-testid=bai-name-action-purge]))"
- 실행: wait 2000

## 할당한 사용자 비활성화
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-rbac-user%40example.com%22%7D%7D
- 하는 동작: 만든 사용자를 비활성화한다
- 기대 결과: 사용자가 활성 목록에서 사라진다
- 실행: wait "text=flow-rbac-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-toggle-status]"
- 실행: wait ":popover-open button[data-variant=destructive]"
- 실행: click ":popover-open button[data-variant=destructive]"
- 실행: wait "body:not(:has(tbody tr[aria-rowindex]))"
- 실행: wait 2000

## 할당한 사용자 삭제
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-rbac-user%40example.com%22%7D%7D&status=INACTIVE
- 하는 동작: 비활성 목록에서 사용자를 삭제한다
- 기대 결과: 삭제 안내가 보인다
- 실행: wait "text=flow-rbac-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) button:has(.lucide-ellipsis-vertical)"
- 실행: click ":popover-open [role=menuitem]:has(.lucide-trash-2)"
- 실행: wait ".uic-modal[data-uic-modal-open] button[data-variant=destructive]"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 2000

## 할당한 사용자 영구 삭제
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-rbac-user%40example.com%22%7D%7D&status=INACTIVE&v=1
- 하는 동작: 확인 문구를 넣고 영구 삭제한다
- 기대 결과: 영구 삭제 요청 안내가 보인다
- 실행: wait "text=flow-rbac-user@example.com"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-purge]"
- 실행: wait ".uic-modal[data-uic-modal-open] input"
- 실행: wait "text=flow-rbac-user@example.com"
- 실행: fill ".uic-modal[data-uic-modal-open] input" "영구 삭제"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 20000

## 할당한 사용자 삭제 결과
- 경로: /admin/users?filter=%7B%22email%22%3A%7B%22equals%22%3A%22flow-rbac-user%40example.com%22%7D%7D&status=INACTIVE&v=2
- 하는 동작: 비활성 목록을 다시 연다
- 기대 결과: 삭제한 사용자가 목록에 없다
- 실행: wait "text=표시할 데이터가 없습니다"
- 실행: wait "body:not(:has(tbody tr[aria-rowindex]))"
- 실행: wait 2000
