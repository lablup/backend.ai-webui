# 자원

## 로그인
- 경로: /
- 하는 동작: 시스템 관리자 계정으로 로그인하고, 관리자 화면 안내가 열리면 닫는다
- 기대 결과: 관리자 설정의 대시보드가 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000
- 실행: press "Escape"
- 실행: wait 1000

## 에이전트 목록
- 경로: /admin/dashboard
- 하는 동작: 사이드바에서 자원 메뉴를 누른다
- 기대 결과: 연결 중인 에이전트 목록이 보인다
- 실행: click "a[href='/admin/agent']"
- 실행: wait "[data-testid=agent-list] tbody tr[aria-rowindex]"
- 실행: wait 2000

## 에이전트 상세
- 경로: /admin/agent
- 하는 동작: 에이전트 이름을 누른다
- 기대 결과: 자원 그룹, 상태, 자원 할당이 든 상세가 열린다
- 실행: click "text=local_webui-flows-control-plane"
- 실행: wait "dialog.astryx-drawer[open] [data-tab-value=sessions]"
- 실행: wait 3000

## 에이전트 세션 탭
- 경로: /admin/agent
- 하는 동작: 상세의 세션 탭을 누른다
- 기대 결과: 에이전트의 세션 목록이 보인다
- 실행: click "dialog.astryx-drawer[open] [data-tab-value=sessions]"
- 실행: wait "dialog.astryx-drawer[open] table"
- 실행: wait 3000

## 에이전트 설정
- 경로: /admin/agent?step=setting
- 하는 동작: 상세를 열고 설정을 누른다
- 기대 결과: 스케줄링 가능 여부를 바꾸는 창이 열린다. 저장하지 않는다
- 실행: click "text=local_webui-flows-control-plane"
- 실행: click "dialog.astryx-drawer[open] button:has(.lucide-settings)"
- 실행: wait ".uic-modal[data-uic-modal-open] input#schedulable"
- 실행: wait 1000

## 에이전트 자원 그룹 이동
- 경로: /admin/agent?step=move
- 하는 동작: 상세를 열고 자원 그룹 이동을 누른다
- 기대 결과: 옮길 자원 그룹을 고르는 창이 열린다. 이동하지 않는다
- 실행: click "text=local_webui-flows-control-plane"
- 실행: click "dialog.astryx-drawer[open] button:has(.lucide-arrow-right-left)"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=combobox]"
- 실행: wait 1000

## 종료된 에이전트
- 경로: /admin/agent?step=inactive
- 하는 동작: 비활성 상태 탭을 누른다
- 기대 결과: 비활성 에이전트 목록(없으면 빈 목록)이 보인다
- 실행: click "[role=radio][aria-checked=false]"
- 실행: wait "[role=radio][data-value=INACTIVE][aria-checked=true]"
- 실행: wait "h3, tbody tr[aria-rowindex]"
- 실행: wait 2000

## 스토리지 프록시
- 경로: /admin/agent?tab=storages
- 하는 동작: 스토리지 탭을 연다
- 기대 결과: 스토리지 볼륨 목록이 보인다
- 실행: wait "text=local"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait 2000

## 스토리지 상세
- 경로: /admin/agent?tab=storages
- 하는 동작: 볼륨 이름을 누른다
- 기대 결과: 백엔드, 상태, 폴더 권한 탭이 든 상세가 열린다
- 실행: click "tbody tr button.astryx-link"
- 실행: wait "dialog.astryx-drawer[open] [data-tab-value]"
- 실행: wait 3000

## 자원 그룹 목록
- 경로: /admin/agent?tab=resourceGroup
- 하는 동작: 자원 그룹 탭을 연다
- 기대 결과: 자원 그룹 목록과 추가 버튼이 보인다
- 실행: wait "button:has(.lucide-plus)"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait 2000

## 자원 그룹 추가 입력
- 경로: /admin/agent?tab=resourceGroup
- 하는 동작: 자원 그룹 추가를 누르고 이름을 넣는다
- 기대 결과: 입력한 창이 보인다
- 실행: click "button:has(.lucide-plus)"
- 실행: fill ".uic-modal[data-uic-modal-open] input#name" "flow-resources-rg"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-resources-rg']"
- 실행: wait 1000

## 자원 그룹 생성
- 경로: /admin/agent?tab=resourceGroup
- 하는 동작: 생성을 누른다
- 기대 결과: 목록에 새 자원 그룹이 보인다
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-resources-rg']"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "text=flow-resources-rg"
- 실행: wait 3000

## 자원 그룹 상세
- 경로: /admin/agent?tab=resourceGroup
- 하는 동작: 새 자원 그룹 이름을 누른다
- 기대 결과: 속성과 기본 세션 옵션이 든 상세가 열린다
- 실행: click "text=flow-resources-rg"
- 실행: wait "dialog.astryx-drawer[open] button:has(.lucide-square-pen)"
- 실행: wait 3000

## 자원 그룹 수정
- 경로: /admin/agent?tab=resourceGroup
- 하는 동작: 수정을 눌러 활성을 끈다
- 기대 결과: 저장된 이름이 든 창에서 활성이 꺼진다
- 실행: click "dialog.astryx-drawer[open] button:has(.lucide-square-pen)"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value=flow-resources-rg]"
- 실행: click ".uic-modal[data-uic-modal-open] input#active"
- 실행: wait ".uic-modal[data-uic-modal-open] input#active:not(:checked)"
- 실행: wait 1000

## 자원 그룹 비활성화 저장
- 경로: /admin/agent?tab=resourceGroup
- 하는 동작: 저장을 누른다
- 기대 결과: 수정 알림이 보인다
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-resources-rg']"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 2000

## 자원 그룹 삭제 확인
- 경로: /admin/agent?tab=resourceGroup&step=delete
- 하는 동작: 비활성 탭에서 새 자원 그룹의 삭제를 누르고 이름을 입력한다
- 기대 결과: 삭제 버튼이 활성화된 확인 창이 보인다
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: click "[role=radio][aria-checked=false]"
- 실행: fill "input[role=combobox]" "flow-resources-rg"
- 실행: press "Enter"
- 실행: wait 2000
- 실행: wait "text=flow-resources-rg"
- 실행: click "[data-testid=bai-name-action-delete]"
- 실행: fill "input[name=confirmText]" "flow-resources-rg"
- 실행: wait "button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait 1000

## 자원 그룹 삭제
- 경로: /admin/agent?tab=resourceGroup&step=delete
- 하는 동작: 삭제를 누른다
- 기대 결과: 삭제 알림이 보인다
- 실행: click "button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 2000
