# 프로젝트 관리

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

## 프로젝트 목록
- 경로: /admin/dashboard
- 하는 동작: 관리자 콘솔의 프로젝트 메뉴를 누른다
- 기대 결과: 활성 프로젝트 목록이 보인다
- 실행: press "Escape"
- 실행: click "a[href='/admin/project']"
- 실행: wait "tbody [data-testid=bai-name-action-edit]"
- 실행: wait 2000

## 프로젝트 생성 창
- 경로: /admin/project
- 하는 동작: 프로젝트 생성을 누른다
- 기대 결과: 도메인, 이름, 자원 정책을 넣는 창이 열린다
- 실행: click "button:has(.lucide-plus)"
- 실행: wait ".uic-modal[data-uic-modal-open] #name"
- 실행: wait 1000

## 프로젝트 생성 입력
- 경로: /admin/project
- 하는 동작: 이름을 넣는다
- 기대 결과: 입력한 이름이 보인다
- 실행: fill ".uic-modal[data-uic-modal-open] #name" "flow-projects-project"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-projects-project']"

## 프로젝트 생성
- 경로: /admin/project
- 하는 동작: OK 를 누른다
- 기대 결과: 창이 닫히고 생성 안내와 새 프로젝트가 보인다
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-projects-project']"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait "text=flow-projects-project"
- 실행: wait 2000

## 프로젝트 수정 창
- 경로: /admin/project?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-projects-project%22%7D%7D
- 하는 동작: 이름으로 거른 목록에서 수정을 누른다
- 기대 결과: 값이 채워진 수정 창이 열린다
- 실행: wait "text=flow-projects-project"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-edit]"
- 실행: wait ".uic-modal[data-uic-modal-open] #description"
- 실행: wait 1000

## 프로젝트 수정 저장
- 경로: /admin/project?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-projects-project%22%7D%7D
- 하는 동작: 설명을 넣고 OK 를 누른 후 목록에서 설명을 확인하고 수정 창을 다시 연다
- 기대 결과: 저장한 설명이 목록에 보이고 수정 창이 다시 열린다
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-projects-project']"
- 실행: click ".uic-modal[data-uic-modal-open] textarea"
- 실행: press "flow projects description"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait "text=flow projects description"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-edit]"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-projects-project']"
- 실행: wait 1000

## 프로젝트 관리자 지정 창
- 경로: /admin/project?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-projects-project%22%7D%7D&v=1
- 하는 동작: 프로젝트 관리자 권한 설정을 누르고 사용자 선택 목록을 연다
- 기대 결과: 관리자로 지정할 사용자를 고를 수 있다
- 실행: wait "text=flow-projects-project"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-set-project-admin]"
- 실행: click ".uic-modal[data-uic-modal-open] button[aria-haspopup]"
- 실행: wait ":popover-open [role=option]"
- 실행: wait 1000

## 프로젝트 행의 동작
- 경로: /admin/project?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-projects-project%22%7D%7D&v=2
- 하는 동작: 프로젝트 행에서 할 수 있는 동작을 본다
- 기대 결과: 관리자 권한 설정, 수정, 비활성화만 있고 멤버 관리는 없다
- 실행: wait "text=flow-projects-project"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: wait "tbody:not(:has(tr ~ tr)):has([data-testid=bai-name-action-set-project-admin]):has([data-testid=bai-name-action-edit]):has([data-testid=bai-name-action-deactivate]):not(:has(.lucide-ellipsis-vertical)):not(:has([data-testid^=bai-name-action]:not([data-testid=bai-name-action-set-project-admin]):not([data-testid=bai-name-action-edit]):not([data-testid=bai-name-action-deactivate])))"
- 실행: wait 2000

## 비활성화 확인
- 경로: /admin/project?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-projects-project%22%7D%7D&v=3
- 하는 동작: 비활성화를 누른다
- 기대 결과: 비활성화를 확인하는 창이 열린다
- 실행: wait "text=flow-projects-project"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-deactivate]"
- 실행: wait ":popover-open button[data-variant=destructive]"
- 실행: wait 1000

## 비활성화
- 경로: /admin/project?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-projects-project%22%7D%7D&v=3
- 하는 동작: 확인 창의 비활성화를 누른다
- 기대 결과: 프로젝트가 활성 목록에서 사라진다
- 실행: wait "text=flow-projects-project"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click ":popover-open button[data-variant=destructive]"
- 실행: wait "body:not(:has([data-testid=bai-name-action-deactivate]))"
- 실행: wait 2000

## 비활성 목록
- 경로: /admin/project?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-projects-project%22%7D%7D&status=inactive
- 하는 동작: 비활성 목록에서 프로젝트를 찾는다
- 기대 결과: 비활성화한 프로젝트와 활성화, 삭제 동작이 보인다
- 실행: wait "text=flow-projects-project"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: wait "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-purge]"
- 실행: wait 2000

## 삭제 확인 창
- 경로: /admin/project?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-projects-project%22%7D%7D&status=inactive
- 하는 동작: 삭제를 누른다
- 기대 결과: 프로젝트 이름을 넣어야 하는 삭제 창이 열린다
- 실행: wait "text=flow-projects-project"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: click "tbody:not(:has(tr ~ tr)) [data-testid=bai-name-action-purge]"
- 실행: wait ".uic-modal[data-uic-modal-open] input"
- 실행: wait 1000

## 삭제
- 경로: /admin/project?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-projects-project%22%7D%7D&status=inactive
- 하는 동작: 프로젝트 이름을 넣고 삭제를 누른다
- 기대 결과: 창이 닫히고 삭제 안내가 보인다
- 실행: wait "text=flow-projects-project"
- 실행: wait "tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"
- 실행: fill ".uic-modal[data-uic-modal-open] input" "flow-projects-project"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 20000

## 삭제 결과
- 경로: /admin/project?filter=%7B%22name%22%3A%7B%22equals%22%3A%22flow-projects-project%22%7D%7D&status=inactive&v=deleted
- 하는 동작: 비활성 목록을 다시 연다
- 기대 결과: 삭제한 프로젝트가 목록에 없다
- 실행: wait "text=표시할 데이터가 없습니다"
- 실행: wait "body:not(:has([data-testid=bai-name-action-purge]))"
- 실행: wait 2000
