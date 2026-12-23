# 대시보드

## 로그인
- 경로: /
- 하는 동작: 일반 사용자로 로그인한다
- 기대 결과: 상단에 계정 이름이 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_SCREENS_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_SCREENS_PASSWORD}"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000

## 대시보드 보기
- 경로: /project/default/dashboard
- 하는 동작: 로그인하면 열리는 대시보드를 본다
- 기대 결과: 내 세션, 자원, 시작 카드가 보인다
- 실행: wait "[data-board-item-id='mySession']"
- 실행: wait "[data-board-item-id='start.session']"
- 실행: wait 2000

## 패널 편집 열기
- 경로: /project/default/dashboard
- 하는 동작: 편집을 누른다
- 기대 결과: 카드 목록이 오른쪽에 열린다
- 실행: click "[data-testid=dashboard-edit-toggle]"
- 실행: wait "[data-testid=dashboard-card-search]"

## 카드 빼기
- 경로: /project/default/dashboard
- 하는 동작: URL 카드를 찾아 선택을 푼다
- 기대 결과: URL 로 시작 카드가 화면에서 빠진다
- 실행: fill "[data-testid=dashboard-card-search]" "URL"
- 실행: wait 1000
- 실행: click "li[data-pressable-container] input[type=checkbox]:checked"
- 실행: wait "li[data-pressable-container] input[type=checkbox]:not(:checked)"
- 실행: wait "[data-testid=page-dashboard]:not(:has([data-board-item-id='start.url']))"

## 카드 다시 넣기
- 경로: /project/default/dashboard
- 하는 동작: 같은 카드를 다시 선택한다
- 기대 결과: URL 로 시작 카드가 돌아온다
- 실행: click "li[data-pressable-container] input[type=checkbox]:not(:checked)"
- 실행: wait "[data-board-item-id='start.url']"

## 사용자 정의 패널 추가 창
- 경로: /project/default/dashboard?from=panel
- 하는 동작: 편집을 열고 사용자 정의 패널의 추가를 누른다
- 기대 결과: 패널 형식, 데이터 소스, 제목, 조건을 정하는 창이 열린다
- 실행: click "[data-testid=dashboard-edit-toggle]"
- 실행: click "[data-testid=dashboard-custom-panels] button"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=radiogroup]"

## 사용자 정의 패널 추가
- 경로: /project/default/dashboard?from=panel
- 하는 동작: 제목을 입력하고 추가한다
- 기대 결과: 새 패널이 대시보드에 생긴다
- 실행: fill ".uic-modal[data-uic-modal-open] input:not([role]):not([type=radio])" "flow-dashboard-panel"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "[data-board-item-id^=session-]"
- 실행: wait 2000

## 사용자 정의 패널 수정
- 경로: /project/default/dashboard?from=panel&step=edit
- 하는 동작: 편집을 열고 만든 패널의 수정을 누르고 제목 뒤에 -edited 를 붙여 저장한다
- 기대 결과: 패널 제목이 바뀐다
- 실행: click "[data-testid=dashboard-edit-toggle]"
- 실행: fill "[data-testid=dashboard-card-search]" "flow-dashboard-panel"
- 실행: wait 1000
- 실행: wait "[data-testid=dashboard-custom-panels]:not(:has(li ~ li))"
- 실행: click "[data-testid=dashboard-custom-panels] button:has(.lucide-square-pen)"
- 실행: wait ".uic-modal[data-uic-modal-open] input[value='flow-dashboard-panel']"
- 실행: click ".uic-modal[data-uic-modal-open] input[value='flow-dashboard-panel']"
- 실행: press "-edited"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "text=flow-dashboard-panel-edited"
- 실행: wait 2000

## 사용자 정의 패널 삭제
- 경로: /project/default/dashboard?from=panel&step=delete
- 하는 동작: 편집을 열고 카드 목록을 만든 패널의 이름으로 거른 후 삭제를 누르고 확인한다
- 기대 결과: 패널이 사라진다
- 실행: click "[data-testid=dashboard-edit-toggle]"
- 실행: fill "[data-testid=dashboard-card-search]" "flow-dashboard-panel"
- 실행: wait 1000
- 실행: wait "[data-testid=dashboard-custom-panels]:not(:has(li ~ li))"
- 실행: wait "text=flow-dashboard-panel"
- 실행: click "[data-testid=dashboard-custom-panels] button:has(.lucide-trash-2)"
- 실행: click "[popover]:popover-open button[data-variant=destructive]"
- 실행: wait "[data-testid=page-dashboard]:not(:has([data-board-item-id^=session-]))"
- 실행: wait 3000

## 배치 초기화
- 경로: /project/default/dashboard?from=reset
- 하는 동작: 편집을 열어 사용자 정의 패널이 없는지 보고, URL 카드를 뺀 후 기본 배치로 초기화를 누르고 확인한다
- 기대 결과: 뺀 카드가 돌아와 기본 배치가 된다
- 실행: click "[data-testid=dashboard-edit-toggle]"
- 실행: wait "[data-testid=dashboard-custom-panels]:not(:has(li))"
- 실행: fill "[data-testid=dashboard-card-search]" "URL"
- 실행: wait 1000
- 실행: click "li[data-pressable-container] input[type=checkbox]:checked"
- 실행: wait "[data-testid=page-dashboard]:not(:has([data-board-item-id='start.url']))"
- 실행: click "[data-testid=dashboard-reset-layout]"
- 실행: click "[popover]:popover-open button[data-variant=destructive]"
- 실행: wait "[data-board-item-id='start.url']"
- 실행: wait 2000

## 자동 새로고침 주기
- 경로: /project/default/dashboard?from=reset
- 하는 동작: 편집을 닫고 새로고침 주기 목록을 연다
- 기대 결과: 주기를 고를 수 있다
- 실행: click "[data-testid=dashboard-edit-toggle]"
- 실행: click "[data-testid=dashboard-filter-bar] button[aria-haspopup=menu]"
- 실행: wait "[popover]:popover-open [role=menuitemradio]"

## 패널 기간 선택
- 경로: /project/default/dashboard?from=panel
- 하는 동작: 생성된 세션 패널의 기간을 연다
- 기대 결과: 미리 정한 기간과 날짜를 고를 수 있다
- 실행: press "Escape"
- 실행: click "[data-board-item-id=sessionsCreated] [data-testid=panel-header-settings] button"
- 실행: wait "[data-board-item-id=sessionsCreated] [popover]:popover-open [role=group] button"

## 패널 기간 바꾸기
- 경로: /project/default/dashboard?from=panel
- 하는 동작: 최근 1시간을 고른다
- 기대 결과: 패널이 최근 1시간으로 바뀐다
- 실행: click "text=최근 1시간"
- 실행: wait "[data-board-item-id=sessionsCreated] [data-testid=panel-header-settings] button[aria-label*='1시간']"
- 실행: wait 2000

## 세션 수에서 목록 열기
- 경로: /project/default/dashboard?from=count
- 하는 동작: 나의 세션의 실행 중 수를 누른다
- 기대 결과: 그 상태의 세션 목록 창이 열린다
- 실행: wait "[data-board-item-id='mySession']"
- 실행: click "text=실행 중"
- 실행: wait ".uic-modal[data-uic-modal-open] table"
- 실행: wait 1000

## 패널에서 전체 보기
- 경로: /project/default/dashboard?from=all
- 하는 동작: 나의 세션의 전체 보기를 누른다
- 기대 결과: 실행 중으로 거른 세션 목록 화면이 열린다
- 실행: click "[data-board-item-id='mySession'] button:has(.lucide-chevron-right)"
- 실행: wait "a[href='/project/default/session'][aria-current=page]"
- 실행: wait 3000

## 최근 기록으로 시작
- 경로: /project/default/dashboard?card=start.recentHistory
- 하는 동작: 기록 보기를 누른다
- 기대 결과: 최근 세션 기록 창이 열린다
- 실행: wait "[data-board-item-id='start.recentHistory'] button"
- 실행: click "[data-board-item-id='start.recentHistory'] button:not([aria-roledescription]):not([aria-label])"
- 실행: wait ".uic-modal[data-uic-modal-open]"
- 실행: wait 2000

## 배치 세션 시작 카드
- 경로: /project/default/dashboard?card=start.batchSession
- 하는 동작: 배치 세션 시작을 누른다
- 기대 결과: 배치 유형이 선택된 세션 시작 화면이 열린다
- 실행: wait "[data-board-item-id='start.batchSession'] button"
- 실행: click "[data-board-item-id='start.batchSession'] button:not([aria-roledescription]):not([aria-label])"
- 실행: wait "input[type=radio][value=batch]:checked"
- 실행: wait 2000

## 인터랙티브 세션 시작 카드
- 경로: /project/default/dashboard?card=start.session
- 하는 동작: 세션 시작을 누른다
- 기대 결과: 세션 시작 화면이 열린다
- 실행: wait "[data-board-item-id='start.session'] button"
- 실행: click "[data-board-item-id='start.session'] button:not([aria-roledescription]):not([aria-label])"
- 실행: wait "input[type=radio][value=interactive]:checked"
- 실행: wait 2000

## 폴더 생성 시작 카드
- 경로: /project/default/dashboard?card=start.folder
- 하는 동작: 폴더 생성하기를 누른다
- 기대 결과: 폴더 생성 창이 열린다
- 실행: wait "[data-board-item-id='start.folder'] button"
- 실행: click "[data-board-item-id='start.folder'] button:not([aria-roledescription]):not([aria-label])"
- 실행: wait ".uic-modal[data-uic-modal-open] input"
- 실행: wait 2000

## 배포 시작 카드
- 경로: /project/default/dashboard?card=start.deployment
- 하는 동작: 배포 생성을 누른다
- 기대 결과: 배포 생성 창이나 화면이 열린다
- 실행: wait "[data-board-item-id='start.deployment'] button"
- 실행: click "[data-board-item-id='start.deployment'] button:not([aria-roledescription]):not([aria-label])"
- 실행: wait ".uic-modal[data-uic-modal-open] input"
- 실행: wait 2000

## URL 가져오기 창
- 경로: /project/default/dashboard?card=start.url
- 하는 동작: 지금 시작하기를 누른다
- 기대 결과: Notebook, GitHub, GitLab 탭이 있는 창이 열린다
- 실행: wait "[data-board-item-id='start.url'] button"
- 실행: click "[data-board-item-id='start.url'] button:not([aria-roledescription]):not([aria-label])"
- 실행: wait ".uic-modal[data-uic-modal-open] [data-tab-value=github]"
- 실행: wait 2000

## GitHub 가져오기 탭
- 경로: /project/default/dashboard?from=github
- 하는 동작: URL 로 시작 창에서 GitHub 탭을 누른다
- 기대 결과: GitHub 저장소를 가져오는 칸이 보인다
- 실행: click "[data-board-item-id='start.url'] button:not([aria-roledescription]):not([aria-label])"
- 실행: click ".uic-modal[data-uic-modal-open] [data-tab-value=github]"
- 실행: wait ".uic-modal[data-uic-modal-open] [data-tab-value=github][data-selected]"
- 실행: wait 2000

## GitLab 가져오기 탭
- 경로: /project/default/dashboard?from=github
- 하는 동작: GitLab 탭을 누른다
- 기대 결과: GitLab 저장소를 가져오는 칸이 보인다
- 실행: click ".uic-modal[data-uic-modal-open] [data-tab-value=gitlab]"
- 실행: wait ".uic-modal[data-uic-modal-open] [data-tab-value=gitlab][data-selected]"
- 실행: wait 2000

## 주소로 가져오기 창 열기
- 경로: /project/default/dashboard?type=url&data=%7B%22url%22%3A%22https%3A%2F%2Fexample.com%2Fflow.ipynb%22%7D
- 하는 동작: type=url 링크를 연다
- 기대 결과: 가져오기 창이 링크의 내용으로 열린다
- 실행: wait ".uic-modal[data-uic-modal-open] [data-tab-value=notebook][data-selected]"
- 실행: wait ".uic-modal[data-uic-modal-open] input[value='https://example.com/flow.ipynb']"
- 실행: wait 2000

## import 링크
- 경로: /import?type=url&data=%7B%22url%22%3A%22https%3A%2F%2Fexample.com%2Fflow.ipynb%22%7D
- 하는 동작: /import 링크를 연다
- 기대 결과: 대시보드에서 가져오기 창이 열린다
- 실행: wait ".uic-modal[data-uic-modal-open] [data-tab-value=notebook][data-selected]"
- 실행: wait ".uic-modal[data-uic-modal-open] input[value='https://example.com/flow.ipynb']"
- 실행: wait 2000

## github 링크
- 경로: /github?lablup/backend.ai-examples
- 하는 동작: 저장소 주소가 든 /github 링크를 연다
- 기대 결과: 가져오기 창이 노트북 가져오기 탭으로 열리고 저장소 주소가 채워진다
- 실행: wait ".uic-modal[data-uic-modal-open] [data-tab-value=notebook][data-selected]"
- 실행: wait ".uic-modal[data-uic-modal-open] input[value='https://github.com/lablup/backend.ai-examples']"
- 실행: wait 1000

## Hugging Face 실험 기능 켜기
- 경로: /project/default/dashboard?settings=general
- 하는 동작: 설정에서 Hugging Face에서 가져오기를 켠다
- 기대 결과: 항목이 선택된다
- 실행: click "[data-testid=items-experimental-import-from-huggingface] input:not(:checked)"
- 실행: wait "[data-testid=items-experimental-import-from-huggingface] input:checked"
- 실행: wait 2000

## Hugging Face 가져오기 탭
- 경로: /project/default/dashboard?from=hf
- 하는 동작: URL 로 시작의 Hugging Face 탭을 연다
- 기대 결과: Hugging Face 모델을 가져오는 칸이 보인다
- 실행: click "[data-board-item-id='start.url'] button:not([aria-roledescription]):not([aria-label])"
- 실행: click "text=Hugging Face"
- 실행: wait ".uic-modal[data-uic-modal-open] [data-tab-value=huggingface][data-selected]"
- 실행: wait 2000

## Hugging Face 실험 기능 끄기
- 경로: /project/default/dashboard?settings=general
- 하는 동작: 실험 기능을 다시 끈다
- 기대 결과: 항목 선택이 풀린다
- 실행: click "[data-testid=items-experimental-import-from-huggingface] input:checked"
- 실행: wait "[data-testid=items-experimental-import-from-huggingface] input:not(:checked)"
- 실행: wait 2000

## 프로젝트 선택 열기
- 경로: /project/default/dashboard?from=project
- 하는 동작: 상단의 프로젝트 선택을 연다
- 기대 결과: 두 프로젝트가 보인다
- 실행: click "[data-testid=selector-project]"
- 실행: wait "text=flow-screens-project"

## 프로젝트 전환
- 경로: /project/default/dashboard?from=project
- 하는 동작: flow-screens-project 를 고른다
- 기대 결과: 그 프로젝트의 대시보드가 열린다
- 실행: click "text=flow-screens-project"
- 실행: wait "a[href='/project/flow-screens-project/dashboard']"
- 실행: wait "[data-board-item-id='mySession']"
- 실행: wait 3000
