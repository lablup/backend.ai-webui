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
- 경로: /project/default/data
- 하는 동작: 안내의 바로가기를 누른다. 개인 프로젝트는 새 탭으로 열리고 실행기는 한 탭만 캡처한다
- 기대 결과: 개인 프로젝트로 바뀌어 공개 안내가 사라진다
- 실행: click "text=바로가기"
- 실행: wait 3000
- 실행: wait "[role=dialog][aria-modal=true]:not(:has([role=status])) input[type=text]"

## 폴더 생성
- 경로: /project/default/data?statusCategory=active
- 하는 동작: 폴더 생성에서 이름을 넣고 생성한다. 프로젝트 공개 확인 창에서도 생성한다
- 기대 결과: 목록에 만든 폴더가 보인다
- 실행: click "text=폴더 생성"
- 실행: fill "[role=dialog][aria-modal=true] input[type=text]" "flow-folder-data"
- 실행: click "[data-testid=create-folder-button]"
- 실행: wait 1500
- 실행: click "[role=dialog][aria-modal=true]:not(:has([data-testid=create-folder-button])) button[data-variant=primary]"
- 실행: wait 3000
- 실행: wait "text=flow-folder-data"

## 타입 필터
- 경로: /project/default/data?mode=model&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-data%22%7D%7D
- 하는 동작: 모델 필터를 선택하고 만든 일반 폴더의 이름으로 검색한 목록을 연다
- 기대 결과: 일반 폴더는 보이지 않는 모델 폴더 목록이 된다
- 실행: wait "[data-testid=vfolder-filter]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has(a[href*='folder=']))"

## 폴더 상세
- 경로: /project/default/data
- 하는 동작: 폴더 이름을 누른다
- 기대 결과: 메타데이터와 자동 마운트 항목이 보인다
- 실행: click "text=flow-folder-data"
- 실행: wait "[data-testid=folder-explorer-header]"
- 실행: wait "[data-testid=bai-name-action-edit-labels]"
- 실행: wait 3000

## 라벨 편집
- 경로: /project/default/data?statusCategory=active
- 하는 동작: 폴더를 열고 라벨 편집을 누른다
- 기대 결과: 라벨 입력 창이 보인다
- 실행: click "text=flow-folder-data"
- 실행: click "text=라벨"
- 실행: click "[data-testid=bai-name-action-edit-labels]"
- 실행: wait "[role=dialog][aria-modal=true] button[data-variant=primary]"
- 실행: wait 2000

## 폴더 공유
- 경로: /project/default/data
- 하는 동작: 만든 폴더를 검색하고 공유를 누른다
- 기대 결과: 프로젝트 폴더의 공유 권한이 보인다. 프로젝트 폴더라 이메일 초대는 없다
- 실행: fill "[data-testid=vfolder-filter]" "flow-folder-data"
- 실행: press "Enter"
- 실행: wait 2000
- 실행: click "[data-testid=bai-name-action-share]"
- 실행: wait "[role=dialog][aria-modal=true] table"
- 실행: wait 2000

## 폴더 복제
- 경로: /project/default/data?statusCategory=active
- 하는 동작: 폴더 행에서 복제 동작을 찾는다
- 기대 결과: 복제 버튼이 있다
- 실행: wait "text=flow-folder-data"
- 실행: wait "button:has(.lucide-copy-plus), [data-testid*=clone]"

## 휴지통으로 이동
- 경로: /project/default/data
- 하는 동작: 폴더를 검색해 휴지통으로 이동을 누르고 확인한다
- 기대 결과: 검색한 활성 목록에서 폴더가 없어진다
- 실행: fill "[data-testid=vfolder-filter]" "flow-folder-data"
- 실행: press "Enter"
- 실행: wait 2000
- 실행: click "[data-testid=bai-name-action-delete]"
- 실행: click "[popover]:popover-open button[data-variant=destructive]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete]))"

## 폴더 복원
- 경로: /project/default/data?statusCategory=deleted&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-data%22%7D%7D
- 하는 동작: 휴지통에서 폴더를 복원한다
- 기대 결과: 검색한 휴지통 목록에서 폴더가 없어진다
- 실행: wait "text=flow-folder-data"
- 실행: click "[data-testid=bai-name-action-restore]"
- 실행: wait 1500
- 실행: click "[popover]:popover-open button[data-variant=primary]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-restore]))"

## 다시 휴지통으로
- 경로: /project/default/data?statusCategory=active
- 하는 동작: 복원한 폴더를 다시 휴지통으로 보낸다
- 기대 결과: 확인 후 목록에서 사라진다
- 실행: fill "[data-testid=vfolder-filter]" "flow-folder-data"
- 실행: press "Enter"
- 실행: wait 2000
- 실행: click "[data-testid=bai-name-action-delete]"
- 실행: click "[popover]:popover-open button[data-variant=destructive]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete]))"

## 영구 삭제
- 경로: /project/default/data?statusCategory=deleted&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-folder-data%22%7D%7D
- 하는 동작: 휴지통에서 폴더 이름을 입력해 영구 삭제한다
- 기대 결과: 휴지통 목록에서 폴더가 없어진다
- 실행: wait "text=flow-folder-data"
- 실행: click "[data-testid=bai-name-action-delete-forever]"
- 실행: fill "[role=dialog][aria-modal=true] input[type=text]" "flow-folder-data"
- 실행: click "[role=dialog][aria-modal=true] button[data-variant=destructive]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete-forever]))"

