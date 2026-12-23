# 전체 데이터 폴더 관리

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

## 전체 폴더 목록
- 경로: /admin/dashboard
- 하는 동작: 관리자 콘솔의 데이터 메뉴를 누른다
- 기대 결과: 모든 사용자와 프로젝트의 폴더를 보는 표와 폴더 생성 버튼이 보인다
- 실행: press "Escape"
- 실행: click "a[href='/admin/data']"
- 실행: wait "[role=group]:has(input[role=combobox])"
- 실행: wait "button:has(.lucide-plus)"
- 실행: wait "table thead th"
- 실행: wait 3000

## 폴더 생성 창
- 경로: /admin/data?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-admin-data-folder%22%7D%7D
- 하는 동작: 폴더 생성을 누른다
- 기대 결과: 대상 프로젝트, 이름, 위치를 넣는 창이 열린다
- 실행: click "button:has(.lucide-plus)"
- 실행: wait "[data-testid=folder-create-project-select]"
- 실행: wait 1000

## 대상 프로젝트 선택
- 경로: /admin/data?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-admin-data-folder%22%7D%7D
- 하는 동작: 대상 프로젝트 목록에서 default 를 검색해 누른다
- 기대 결과: default 가 골라지고 그 프로젝트의 공유 폴더 안내가 보인다
- 실행: click "[data-testid=folder-create-project-select]"
- 실행: wait ":popover-open input"
- 실행: fill ":popover-open input" "default"
- 실행: wait 2000
- 실행: wait ":popover-open [role=listbox]:not(:has([role=option] ~ [role=option]))"
- 실행: click ":popover-open [role=option]"
- 실행: wait "body:not(:has(:popover-open [role=option]))"
- 실행: wait "text=프로젝트 폴더는 이 프로젝트(default)의"
- 실행: wait 1000

## 폴더 정보 입력
- 경로: /admin/data?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-admin-data-folder%22%7D%7D
- 하는 동작: 폴더 이름을 넣고 위치를 local 로 고른다
- 기대 결과: 입력한 이름과 위치가 보인다
- 실행: fill ".uic-modal[data-uic-modal-open] #name" "flow-admin-data-folder"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[aria-haspopup]:not([data-testid=folder-create-project-select])"
- 실행: wait ":popover-open [role=option]"
- 실행: click ":popover-open [role=option]"
- 실행: wait "body:not(:has(:popover-open [role=option]))"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-admin-data-folder']"
- 실행: wait "text=local"
- 실행: wait 1000

## 폴더 생성 확인
- 경로: /admin/data?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-admin-data-folder%22%7D%7D
- 하는 동작: 생성을 누른다
- 기대 결과: 프로젝트 폴더를 다른 멤버도 본다는 확인 창이 열린다
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-admin-data-folder']"
- 실행: wait "text=프로젝트 폴더는 이 프로젝트(default)의"
- 실행: click "[data-testid=create-folder-button]"
- 실행: wait "[data-testid=shared-folder-confirm-modal] button[data-variant=primary]"
- 실행: wait 1000

## 폴더 생성
- 경로: /admin/data?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-admin-data-folder%22%7D%7D
- 하는 동작: 확인 창의 생성을 누른다
- 기대 결과: 창이 닫히고 새 폴더가 목록에 보인다
- 실행: wait "[data-testid=shared-folder-confirm-modal]"
- 실행: click "[data-testid=shared-folder-confirm-modal] button[data-variant=primary]"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: wait "text=flow-admin-data-folder"
- 실행: wait 3000

## 모델 유형 필터
- 경로: /admin/data?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-admin-data-folder%22%7D%7D&v=model
- 하는 동작: 이름으로 거른 목록에서 모델을 누른다
- 기대 결과: 일반 폴더는 모델 목록에 보이지 않는다
- 실행: wait "text=flow-admin-data-folder"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "text=모델"
- 실행: wait "text=표시할 데이터가 없습니다"
- 실행: wait 2000

## 휴지통으로 이동 확인
- 경로: /admin/data?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-admin-data-folder%22%7D%7D&v=1
- 하는 동작: 휴지통으로 이동을 누른다
- 기대 결과: 이동을 확인하는 창이 열린다
- 실행: wait "text=flow-admin-data-folder"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-delete]"
- 실행: wait ":popover-open button[data-variant=destructive]"
- 실행: wait 1000

## 휴지통으로 이동
- 경로: /admin/data?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-admin-data-folder%22%7D%7D&v=1
- 하는 동작: 확인 창의 버튼을 누른다
- 기대 결과: 폴더가 활성 목록에서 사라진다
- 실행: wait "text=flow-admin-data-folder"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click ":popover-open button[data-variant=destructive]"
- 실행: wait "body:not(:has([data-testid=bai-name-action-delete]))"
- 실행: wait 2000

## 휴지통 탭
- 경로: /admin/data?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-admin-data-folder%22%7D%7D&v=2
- 하는 동작: 휴지통 탭을 연다
- 기대 결과: 옮긴 폴더와 복원, 영구 삭제 동작이 보인다
- 실행: click "text=휴지통"
- 실행: wait "text=flow-admin-data-folder"
- 실행: wait "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-delete-forever]"
- 실행: wait 2000

## 영구 삭제 확인 창
- 경로: /admin/data?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-admin-data-folder%22%7D%7D&statusCategory=deleted&v=3
- 하는 동작: 휴지통 탭에서 영구 삭제를 누른다
- 기대 결과: 폴더 이름을 넣어야 하는 영구 삭제 창이 열린다
- 실행: wait "text=flow-admin-data-folder"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-delete-forever]"
- 실행: wait ".uic-modal[data-uic-modal-open] input"
- 실행: wait 1000

## 영구 삭제
- 경로: /admin/data?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-admin-data-folder%22%7D%7D&statusCategory=deleted&v=4
- 하는 동작: 휴지통 탭에서 영구 삭제를 누르고 폴더 이름을 넣어 삭제한다
- 기대 결과: 창이 닫히고 삭제가 접수된다
- 실행: wait "text=flow-admin-data-folder"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-delete-forever]"
- 실행: wait ".uic-modal[data-uic-modal-open] input"
- 실행: fill ".uic-modal[data-uic-modal-open] input" "flow-admin-data-folder"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait 20000

## 영구 삭제 결과
- 경로: /admin/data?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-admin-data-folder%22%7D%7D&statusCategory=deleted&v=5
- 하는 동작: 휴지통 탭을 다시 연다
- 기대 결과: 삭제한 폴더가 목록에 없다
- 실행: wait "text=표시할 데이터가 없습니다"
- 실행: wait "body:not(:has([data-testid=bai-name-action-delete-forever]))"
- 실행: wait 2000
