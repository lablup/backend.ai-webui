# 데이터 폴더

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

## 데이터 메뉴
- 경로: /project/default/dashboard
- 하는 동작: 사이드바의 데이터를 누른다
- 기대 결과: 폴더 목록과 폴더 생성 버튼이 보인다
- 실행: click "a[href='/project/default/data']"
- 실행: wait "[data-testid=vfolder-filter]"
- 실행: wait 3000

## 폴더 생성 창
- 경로: /project/default/data
- 하는 동작: 폴더 생성을 누른다
- 기대 결과: 이름, 사용 방식, 위치, 자동 마운트 입력이 보인다
- 실행: click "text=폴더 생성"
- 실행: wait "[data-testid=folder-create-auto-mount-section]"
- 실행: wait 2000

## 개인 프로젝트 바로가기
- 경로: /project/default/data?mode=all
- 하는 동작: 폴더 생성 창의 안내에서 바로가기를 확인한다. 누르면 새 탭으로 열리므로 누르지 않는다
- 기대 결과: 개인 프로젝트 바로가기 버튼이 보인다
- 실행: click "text=폴더 생성"
- 실행: wait "text=바로가기"
- 실행: wait 1000

## 폴더 생성
- 경로: /project/default/dashboard?step=create
- 하는 동작: 데이터 메뉴에서 폴더 생성을 눌러 이름을 넣고 생성한다. 프로젝트 공개 확인 창에서도 생성한다
- 기대 결과: 폴더를 생성했다는 알림과 함께 목록에 만든 폴더가 보인다
- 실행: click "a[href='/project/default/data']"
- 실행: click "text=폴더 생성"
- 실행: fill ".uic-modal[data-uic-modal-open] [role=dialog] input[type=text]" "flow-folder-data"
- 실행: wait 1000
- 실행: click "[data-testid=create-folder-button]"
- 실행: click "[data-testid=shared-folder-confirm-modal] button[data-variant=primary]"
- 실행: wait "text=폴더를 생성했습니다"

## 타입 필터
- 경로: /project/default/data?mode=model&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-data%22%7D%7D
- 하는 동작: 모델 필터를 선택하고 만든 일반 폴더의 이름으로 검색한 목록을 연다
- 기대 결과: 일반 폴더는 보이지 않는 모델 폴더 목록이 된다
- 실행: wait "[data-testid=vfolder-filter]"
- 실행: wait 3000
- 실행: wait "[role=radio][data-value=model][aria-checked=true]"
- 실행: wait "tbody:not(:has(a[href*='folder=']))"

## 폴더 상세
- 경로: /project/default/data
- 하는 동작: 폴더 이름을 누른다
- 기대 결과: 메타데이터와 자동 마운트 항목이 보인다
- 실행: click "text=flow-folder-data"
- 실행: wait "[data-testid=folder-explorer-header]"
- 실행: wait "text=VFolder ID"
- 실행: wait "text=이 폴더는 자동 마운트되지 않습니다."
- 실행: wait 3000

## 폴더 공유
- 경로: /project/default/data?statusCategory=active&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-data%22%7D%7D
- 하는 동작: 만든 폴더의 이름으로 거른 목록을 열고 공유를 누른다
- 기대 결과: 프로젝트 폴더의 공유 권한이 보인다. 프로젝트 폴더라 이메일 초대는 없다
- 실행: wait "text=flow-folder-data"
- 실행: wait "tbody tr[aria-rowindex] a[href*='folder=']"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "[data-testid=bai-name-action-share]"
- 실행: wait ".uic-modal[data-uic-modal-open] table"
- 실행: wait 2000

## 휴지통으로 이동
- 경로: /project/default/data?statusCategory=active&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-data%22%7D%7D&step=trash
- 하는 동작: 폴더를 검색해 휴지통으로 이동을 누르고 확인한다
- 기대 결과: 검색한 활성 목록에서 폴더가 없어진다
- 실행: wait "text=flow-folder-data"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "[data-testid=bai-name-action-delete]"
- 실행: click "[popover]:popover-open button[data-variant=destructive]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete]))"

## 폴더 복원
- 경로: /project/default/data?statusCategory=deleted&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-data%22%7D%7D&step=restore
- 하는 동작: 휴지통에서 폴더를 복원한다
- 기대 결과: 검색한 휴지통 목록에서 폴더가 없어진다
- 실행: wait "text=flow-folder-data"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "[data-testid=bai-name-action-restore]"
- 실행: wait 1500
- 실행: click "[popover]:popover-open button[data-variant=primary]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-restore]))"

## 다시 휴지통으로
- 경로: /project/default/data?statusCategory=active&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-data%22%7D%7D&step=trash-again
- 하는 동작: 복원한 폴더를 다시 휴지통으로 보낸다
- 기대 결과: 확인 후 목록에서 사라진다
- 실행: wait "text=flow-folder-data"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "[data-testid=bai-name-action-delete]"
- 실행: click "[popover]:popover-open button[data-variant=destructive]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete]))"

## 영구 삭제
- 경로: /project/default/data?statusCategory=deleted&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-data%22%7D%7D&step=purge
- 하는 동작: 휴지통에서 폴더 이름을 입력해 영구 삭제한다
- 기대 결과: 휴지통 목록에서 폴더가 없어진다
- 실행: wait "text=flow-folder-data"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "[data-testid=bai-name-action-delete-forever]"
- 실행: fill ".uic-modal[data-uic-modal-open] input[type=text]" "flow-folder-data"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete-forever]))"

## 개인 프로젝트 선택
- 경로: /project/default/data
- 하는 동작: 상단 바의 프로젝트 선택에서 내 프로젝트를 고른다
- 기대 결과: 개인 프로젝트의 폴더 목록이 보인다
- 실행: click "[data-testid=selector-project]"
- 실행: click "text=내 프로젝트"
- 실행: wait "[data-testid=selector-project][aria-expanded=false]"
- 실행: wait "a[href='/project/flow-user/data']"
- 실행: wait 3000

## 개인 폴더 생성
- 경로: /project/flow-user/data?step=create-invite
- 하는 동작: setup-local.sh 가 만드는 flow-user 계정의 개인 프로젝트(/project/flow-user)에서 초대해 수락받을 폴더를 만든다
- 기대 결과: 목록에 만든 개인 폴더가 보인다
- 실행: click "text=폴더 생성"
- 실행: fill ".uic-modal[data-uic-modal-open] input[type=text]" "flow-folder-invite"
- 실행: wait 2000
- 실행: click "[data-testid=create-folder-button]"
- 실행: wait "text=폴더를 생성했습니다"

## 라벨 편집
- 경로: /project/flow-user/data?statusCategory=active&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-invite%22%7D%7D
- 하는 동작: 개인 폴더를 열고 라벨 편집을 누른다
- 기대 결과: 라벨 편집 창이 보인다
- 실행: click "tbody a[href*='folder=']"
- 실행: wait "[data-testid=folder-explorer-header]"
- 실행: click "[data-testid=bai-name-action-edit-labels]"
- 실행: wait 500
- 실행: click "[data-testid=bai-name-action-edit-labels]"
- 실행: wait "text=라벨 추가"
- 실행: wait 2000

## 거절받을 폴더 생성
- 경로: /project/flow-user/data?mode=all&step=create-decline
- 하는 동작: 개인 프로젝트에서 초대해 거절받을 폴더를 만든다
- 기대 결과: 목록에 만든 개인 폴더가 보인다
- 실행: click "text=폴더 생성"
- 실행: fill ".uic-modal[data-uic-modal-open] input[type=text]" "flow-folder-decline"
- 실행: wait 2000
- 실행: click "[data-testid=create-folder-button]"
- 실행: wait "text=폴더를 생성했습니다"

## 이메일 초대
- 경로: /project/flow-user/data?statusCategory=active&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-invite%22%7D%7D&step=invite
- 하는 동작: 수락받을 폴더의 공유에서 프로젝트 관리자를 검색해 고르고 읽기 전용으로 초대한다
- 기대 결과: 초대장을 보냈다는 알림과 받는 사람의 대기 중인 초대가 보인다. 권한 값은 초대 확인 단계에서 본다
- 실행: wait "text=flow-folder-invite"
- 실행: wait "tbody tr[aria-rowindex] a[href*='folder=']"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "tbody [data-testid=bai-name-action-share]"
- 실행: click "text=사용자 검색"
- 실행: fill "input:focus" "${FLOW_PROJECT_ADMIN_EMAIL}"
- 실행: wait 2000
- 실행: wait "[popover]:popover-open [role=listbox] [role=option]"
- 실행: wait "[popover]:popover-open [role=listbox]:not(:has([role=option] ~ [role=option]))"
- 실행: click "[popover]:popover-open [role=option]"
- 실행: wait 1000
- 실행: wait "text=flow-project-admin"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "text=초대장을 보냈습니다"
- 실행: wait ".uic-modal[data-uic-modal-open] tbody tr[aria-rowindex]"
- 실행: wait "text=flow-project-admin"
- 실행: wait 2000

## 거절받을 초대
- 경로: /project/flow-user/data?statusCategory=active&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-decline%22%7D%7D&step=invite-decline
- 하는 동작: 거절받을 폴더의 공유에서 프로젝트 관리자를 검색해 고르고 읽기 전용으로 초대한다
- 기대 결과: 초대장을 보냈다는 알림과 받는 사람의 대기 중인 초대가 보인다. 권한 값은 초대 확인 단계에서 본다
- 실행: wait "text=flow-folder-decline"
- 실행: wait "tbody tr[aria-rowindex] a[href*='folder=']"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "tbody [data-testid=bai-name-action-share]"
- 실행: click "text=사용자 검색"
- 실행: fill "input:focus" "${FLOW_PROJECT_ADMIN_EMAIL}"
- 실행: wait 2000
- 실행: wait "[popover]:popover-open [role=listbox] [role=option]"
- 실행: wait "[popover]:popover-open [role=listbox]:not(:has([role=option] ~ [role=option]))"
- 실행: click "[popover]:popover-open [role=option]"
- 실행: wait 1000
- 실행: wait "text=flow-project-admin"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "text=초대장을 보냈습니다"
- 실행: wait ".uic-modal[data-uic-modal-open] tbody tr[aria-rowindex]"
- 실행: wait "text=flow-project-admin"
- 실행: wait 2000

## 초대받은 계정 로그인
- 경로: /project/flow-user/data
- 하는 동작: 로그아웃하고 프로젝트 관리자 계정으로 로그인한다
- 기대 결과: 대시보드가 보인다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "text=로그아웃"
- 실행: fill "input[autocomplete=username]" "${FLOW_PROJECT_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_PROJECT_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000

## 초대 확인
- 경로: /project/flow-project-admin/data?invitation=true
- 하는 동작: setup-local.sh 가 만드는 flow-project-admin 계정이 자신의 개인 프로젝트에서 초대 주소를 연다
- 기대 결과: 초대한 두 폴더와 거부, 허용 버튼이 보인다
- 실행: wait "text=flow-folder-invite"
- 실행: wait "text=flow-folder-decline"
- 실행: wait "text=허용"
- 실행: wait "text=읽기 전용"
- 실행: wait 1000

## 초대 거절
- 경로: /project/flow-project-admin/data?invitation=true
- 하는 동작: 목록 맨 위(가장 최근)의 초대에서 거부를 누른다
- 기대 결과: 초대를 거부했다는 알림이 보이고 다른 초대는 남는다
- 실행: wait "text=flow-folder-invite"
- 실행: wait "text=flow-folder-decline"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=separator]"
- 실행: wait ".uic-modal[data-uic-modal-open]:not(:has([role=separator] ~ [role=separator]))"
- 실행: wait "tbody:not(:has(a[href*='folder=']))"
- 실행: click "text=거부"
- 실행: wait "text=초대를 거부했습니다"
- 실행: wait ".uic-modal[data-uic-modal-open]:not(:has([role=separator]))"
- 실행: wait "text=flow-folder-invite"
- 실행: wait "text=읽기 전용"
- 실행: wait 2000

## 초대 수락
- 경로: /project/flow-project-admin/data?invitation=true
- 하는 동작: 남은 초대에서 허용을 누른다
- 기대 결과: 초대를 수락했다는 알림이 보인다
- 실행: wait ".uic-modal[data-uic-modal-open]:not(:has([role=separator]))"
- 실행: wait "text=flow-folder-invite"
- 실행: click "text=허용"
- 실행: wait "text=초대를 수락했습니다"
- 실행: wait 1000

## 읽기 전용 공유 폴더
- 경로: /project/flow-project-admin/data?statusCategory=active
- 하는 동작: 받은 폴더를 연다
- 기대 결과: 받은 폴더만 목록에 있고 폴더 정보에 읽기 전용 권한이 보인다
- 실행: wait "tbody tr[aria-rowindex] a[href*='folder=']"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "text=flow-folder-invite"
- 실행: wait "[data-testid=folder-explorer-header]"
- 실행: wait "text=읽기 전용"
- 실행: wait 2000

## 만든 계정 다시 로그인
- 경로: /project/flow-project-admin/data
- 하는 동작: 로그아웃하고 일반 사용자 계정으로 로그인한다
- 기대 결과: 대시보드가 보인다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "text=로그아웃"
- 실행: fill "input[autocomplete=username]" "${FLOW_USER_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_USER_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000

## 개인 폴더 휴지통
- 경로: /project/flow-user/data?statusCategory=active&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-invite%22%7D%7D&step=trash
- 하는 동작: 개인 폴더를 휴지통으로 보낸다
- 기대 결과: 검색한 활성 목록에서 폴더가 없어진다
- 실행: wait "text=flow-folder-invite"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "tbody [data-testid=bai-name-action-delete]"
- 실행: click "[popover]:popover-open button[data-variant=destructive]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete]))"

## 개인 폴더 영구 삭제
- 경로: /project/flow-user/data?statusCategory=deleted&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-invite%22%7D%7D&step=purge
- 하는 동작: 휴지통에서 이름을 입력해 영구 삭제한다
- 기대 결과: 검색한 휴지통 목록에서 폴더가 없어진다
- 실행: wait "text=flow-folder-invite"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "tbody [data-testid=bai-name-action-delete-forever]"
- 실행: fill ".uic-modal[data-uic-modal-open] input[type=text]" "flow-folder-invite"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete-forever]))"

## 거절받은 폴더 휴지통
- 경로: /project/flow-user/data?statusCategory=active&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-decline%22%7D%7D&step=trash
- 하는 동작: 거절받은 폴더를 휴지통으로 보낸다
- 기대 결과: 검색한 활성 목록에서 폴더가 없어진다
- 실행: wait "text=flow-folder-decline"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "tbody [data-testid=bai-name-action-delete]"
- 실행: click "[popover]:popover-open button[data-variant=destructive]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete]))"

## 거절받은 폴더 영구 삭제
- 경로: /project/flow-user/data?statusCategory=deleted&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-decline%22%7D%7D&step=purge
- 하는 동작: 휴지통에서 이름을 입력해 영구 삭제한다
- 기대 결과: 검색한 휴지통 목록에서 폴더가 없어진다
- 실행: wait "text=flow-folder-decline"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "tbody [data-testid=bai-name-action-delete-forever]"
- 실행: fill ".uic-modal[data-uic-modal-open] input[type=text]" "flow-folder-decline"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete-forever]))"
