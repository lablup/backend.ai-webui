# 시스템 설정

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

## 시스템 설정 탭
- 경로: /admin/dashboard
- 하는 동작: 사이드바에서 시스템 설정 메뉴를 누른다
- 기대 결과: 모든 사용자에게 적용된다는 안내와 설정 목록이 보인다
- 실행: click "a[href='/admin/system-settings']"
- 실행: wait "[data-testid=webui-settings-save-notice]"
- 실행: wait 2000

## 설정 검색
- 경로: /admin/system-settings
- 하는 동작: 검색에 CPU 를 넣는다
- 기대 결과: CPU 설정만 보이고 다른 설정은 사라진다
- 실행: fill "input[aria-label]" "CPU"
- 실행: wait "body:not(:has([data-testid=webui-setting-autoLogout])) [data-testid=webui-setting-maxCPUCoresPerContainer]"
- 실행: wait 1500

## JSON 설정
- 경로: /admin/system-settings?step=json
- 하는 동작: JSON 설정을 누른다
- 기대 결과: 전체 설정의 JSON 편집 창이 열린다. 적용하지 않는다
- 실행: click "[data-testid=webui-settings-json-config]"
- 실행: wait "[data-testid=webui-settings-json-export]"
- 실행: wait 1500

## 공지사항 수정
- 경로: /admin/system-settings?step=notice
- 하는 동작: 공지사항 수정을 누르고 제목을 넣는다
- 기대 결과: 입력한 편집 창이 보인다. 발행하지 않는다
- 실행: click "[data-testid=system-announcement] button"
- 실행: fill ".uic-modal[data-uic-modal-open] input#title" "flow-system-settings-notice"
- 실행: wait ".uic-modal[data-uic-modal-open] input#title[value='flow-system-settings-notice']"
- 실행: wait 1000

## 모두 초기화 확인
- 경로: /admin/system-settings?step=reset
- 하는 동작: 초기화를 누른다
- 기대 결과: 되돌릴 수 없다는 확인 창이 열린다. 초기화하지 않는다
- 실행: click "button:has(.lucide-redo-2)[data-variant=destructive]"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=dialog], [role=alertdialog]"
- 실행: wait 1000

## 환경 설정 탭
- 경로: /admin/system-settings?tab=configurations
- 하는 동작: 환경 설정 탭을 연다
- 기대 결과: 스케줄러, 플러그인, 엔터프라이즈 항목이 보인다
- 실행: wait "[data-testid=settings-general]"
- 실행: wait 2000

## 스케줄러 설정
- 경로: /admin/system-settings?tab=configurations
- 하는 동작: 스케줄러의 설정을 누르고 스케줄러 목록을 연다
- 기대 결과: 고를 수 있는 스케줄링 프로필이 보인다. 저장하지 않는다
- 실행: click "[data-testid=settings-general] button:has(.lucide-settings)"
- 실행: click ".uic-modal[data-uic-modal-open] #profileId"
- 실행: wait "[role=option]"
- 실행: wait 1000

## 예전 구성 주소
- 경로: /admin/settings
- 하는 동작: 예전 주소를 연다
- 기대 결과: 시스템 설정의 환경 설정 탭으로 옮겨진다
- 실행: wait "[data-testid=settings-general]"
- 실행: wait 2000
