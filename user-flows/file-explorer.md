# 파일 탐색기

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
- 기대 결과: 폴더 목록이 보인다
- 실행: click "a[href='/project/default/data']"
- 실행: wait "[data-testid=vfolder-filter]"
- 실행: wait 2000

## 탐색할 폴더 생성
- 경로: /project/default/dashboard?step=create
- 하는 동작: 데이터 메뉴에서 폴더 생성을 눌러 이름을 넣고 생성한다. 프로젝트 공개 확인 창에서도 생성한다
- 기대 결과: 폴더를 생성했다는 알림과 함께 목록에 만든 폴더가 보인다
- 실행: click "a[href='/project/default/data']"
- 실행: click "text=폴더 생성"
- 실행: fill ".uic-modal[data-uic-modal-open] [role=dialog] input[type=text]" "flow-file-explorer-data"
- 실행: wait 1000
- 실행: click "[data-testid=create-folder-button]"
- 실행: click "[data-testid=shared-folder-confirm-modal] button[data-variant=primary]"
- 실행: wait "text=폴더를 생성했습니다"

## 파일 목록
- 경로: /project/default/data
- 하는 동작: 폴더 이름을 눌러 파일 탐색기를 연다
- 기대 결과: 파일 보기를 지원하지 않는다는 안내가 보인다
- 실행: click "text=flow-file-explorer-data"
- 실행: wait "[data-testid=folder-explorer-header]"
- 실행: wait "text=이 서버에서는 아직 폴더 파일 보기를 지원하지 않습니다."

## 정보 패널
- 경로: /project/default/data?statusCategory=active
- 하는 동작: 오른쪽 메타데이터 패널을 본다
- 기대 결과: 경로, 호스트, 권한이 보인다
- 실행: click "text=flow-file-explorer-data"
- 실행: wait "text=VFolder ID"
- 실행: wait ".uic-modal[data-uic-modal-open] dl dt:nth-of-type(3) + dd"
- 실행: wait ".uic-modal[data-uic-modal-open] dl dt:nth-of-type(5) + dd"
- 실행: wait "text=마운트 권한"
- 실행: wait 2000

## 폴더 만들기
- 경로: /project/default/data
- 하는 동작: 폴더 생성 버튼의 상태를 본다
- 기대 결과: 폴더 생성 버튼이 비활성이다
- 실행: click "text=flow-file-explorer-data"
- 실행: wait ".uic-modal[data-uic-modal-open] button:has(.lucide-folder-plus)[aria-disabled=true]"
- 실행: wait 1000

## 파일 만들기
- 경로: /project/default/data?statusCategory=active
- 하는 동작: 파일 생성 버튼의 상태를 본다
- 기대 결과: 파일 생성 버튼이 비활성이다
- 실행: click "text=flow-file-explorer-data"
- 실행: wait ".uic-modal[data-uic-modal-open] button:has(.lucide-file-plus)[aria-disabled=true]"
- 실행: wait 1000

## 올리기
- 경로: /project/default/data
- 하는 동작: 업로드 버튼의 상태를 본다
- 기대 결과: 업로드 버튼이 비활성이다
- 실행: click "text=flow-file-explorer-data"
- 실행: wait ".uic-modal[data-uic-modal-open] button:has(.lucide-upload)[aria-disabled=true]"
- 실행: wait 1000

## 파일 행 작업
- 경로: /project/default/data?statusCategory=active
- 하는 동작: 받기, 편집, 이름 변경, 삭제를 할 파일 행이 있는지 본다
- 기대 결과: 지원하지 않는다는 안내만 있고 파일 행이 없다
- 실행: click "text=flow-file-explorer-data"
- 실행: wait "text=이 서버에서는 아직 폴더 파일 보기를 지원하지 않습니다."
- 실행: wait ".uic-modal[data-uic-modal-open]:not(:has(tbody tr[aria-rowindex]))"
- 실행: wait 1000

## 감사 로그
- 경로: /project/default/data?statusCategory=active
- 하는 동작: 감사로그 탭을 누른다
- 기대 결과: 폴더 감사 로그 행이 보인다
- 실행: click "text=flow-file-explorer-data"
- 실행: click "text=감사로그"
- 실행: wait ".uic-modal[data-uic-modal-open] tbody tr[aria-rowindex]"
- 실행: wait 2000

## 휴지통으로 이동
- 경로: /project/default/data?statusCategory=active&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-file-explorer-data%22%7D%7D&step=trash
- 하는 동작: 폴더를 검색해 휴지통으로 보낸다
- 기대 결과: 활성 목록에서 사라진다
- 실행: wait "text=flow-file-explorer-data"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "[data-testid=bai-name-action-delete]"
- 실행: click "[popover]:popover-open button[data-variant=destructive]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete]))"

## 영구 삭제
- 경로: /project/default/data?statusCategory=deleted&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-file-explorer-data%22%7D%7D&step=purge
- 하는 동작: 휴지통에서 폴더 이름을 입력해 영구 삭제한다
- 기대 결과: 휴지통 목록에서 폴더가 없어진다
- 실행: wait "text=flow-file-explorer-data"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex]))"
- 실행: click "[data-testid=bai-name-action-delete-forever]"
- 실행: fill ".uic-modal[data-uic-modal-open] input[type=text]" "flow-file-explorer-data"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]"
- 실행: wait 3000
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete-forever]))"
