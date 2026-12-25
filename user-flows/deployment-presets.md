# 배포 프리셋

## 로그인
- 경로: /
- 하는 동작: 시스템 관리자로 로그인하고 첫 방문 안내를 닫는다
- 기대 결과: 관리자 대시보드가 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 2000
- 실행: press "Escape"
- 실행: wait 500
- 실행: press "Escape"

## 배포 프리셋 목록
- 경로: /admin/deployments?tab=deployment-presets&order=-createdAt
- 하는 동작: 배포의 배포 프리셋 탭을 연다
- 기대 결과: 검색 칸, 프리셋 생성 버튼, 프리셋 표가 보인다
- 실행: wait "#astryx-app-shell-main input[role=combobox]"
- 실행: wait "#astryx-app-shell-main table"
- 실행: wait 2000

## 프리셋 생성 화면
- 경로: /admin/deployments?tab=deployment-presets&order=-createdAt
- 하는 동작: 프리셋 생성을 누른다
- 기대 결과: 기본 정보, 자원, 배포 설정을 입력하는 화면이 열린다
- 실행: click "#astryx-app-shell-main button:has(.lucide-plus)"
- 실행: wait "#name"
- 실행: wait "#cpu"
- 실행: wait 2000

## 필수 값 없이 검토
- 경로: /admin/deployments/deployment-presets/new
- 하는 동작: 아무것도 입력하지 않고 검토로 건너뛰기를 누른다
- 기대 결과: 검토 화면에 입력 오류가 보이고 생성 버튼을 누를 수 없다
- 실행: click "[data-test-id=deployment-preset-step-navigation] button:has(.lucide-chevrons-right)"
- 실행: wait "[data-test-id=deployment-preset-step-navigation] button[aria-disabled=true], [data-test-id=deployment-preset-step-navigation] button[disabled]"
- 실행: wait 2000

## 기본 정보 입력
- 경로: /admin/deployments/deployment-presets/new
- 하는 동작: 이름, 런타임, 이미지, CPU, 메모리, 복제본 수를 입력한다
- 기대 결과: 입력한 값이 기본 정보 화면에 보인다
- 실행: wait "#name"
- 실행: fill "#name" "flow-deployment-presets-basic"
- 실행: click "#runtimeVariantId"
- 실행: fill ":popover-open input[role=combobox]" "nim"
- 실행: wait ":popover-open [role=option]"
- 실행: wait "body:not(:has(:popover-open [role=option] ~ [role=option]))"
- 실행: click ":popover-open [role=option]"
- 실행: click "[data-uic-field-item=imageId] button[role=combobox]"
- 실행: click "text=Bai Local Kernel"
- 실행: fill "#cpu" "1"
- 실행: fill "#mem" "1"
- 실행: fill "#replicaCount" "1"
- 실행: wait "#runtimeVariantId[aria-expanded=false]"
- 실행: click "#runtimeVariantId"
- 실행: fill ":popover-open input[role=combobox]" "nim"
- 실행: wait ":popover-open [role=option]"
- 실행: wait "body:not(:has(:popover-open [role=option] ~ [role=option]))"
- 실행: wait ":popover-open [role=option][aria-selected=true]"
- 실행: press "Escape"
- 실행: wait "#runtimeVariantId[aria-expanded=false]"
- 실행: wait 1000

## 모델과 실행 단계
- 경로: /admin/deployments/deployment-presets/new?step=model
- 하는 동작: 모델 & 실행 단계를 연다
- 기대 결과: 시작 명령, 부트스트랩 스크립트, 환경 변수 칸이 보인다
- 실행: wait "#startupCommand"
- 실행: wait 1000

## 프리셋 검토
- 경로: /admin/deployments/deployment-presets/new?step=basic
- 하는 동작: 기본 정보를 입력하고 검토로 건너뛴다
- 기대 결과: 입력한 값의 요약이 보이고 생성 버튼을 누를 수 있다
- 실행: wait "#name"
- 실행: fill "#name" "flow-deployment-presets-basic"
- 실행: click "#runtimeVariantId"
- 실행: fill ":popover-open input[role=combobox]" "nim"
- 실행: wait ":popover-open [role=option]"
- 실행: wait "body:not(:has(:popover-open [role=option] ~ [role=option]))"
- 실행: click ":popover-open [role=option]"
- 실행: click "[data-uic-field-item=imageId] button[role=combobox]"
- 실행: click "text=Bai Local Kernel"
- 실행: fill "#cpu" "1"
- 실행: fill "#mem" "1"
- 실행: fill "#replicaCount" "1"
- 실행: wait 1000
- 실행: click "[data-test-id=deployment-preset-step-navigation] button:has(.lucide-chevrons-right)"
- 실행: wait "[data-test-id=deployment-preset-step-navigation]:not(:has(.lucide-chevrons-right)) button[data-variant=primary]:not([aria-disabled=true]):not([disabled])"
- 실행: wait "text=flow-deployment-presets-basic"
- 실행: wait 2000

## 프리셋 만들기
- 경로: /admin/deployments/deployment-presets/new
- 하는 동작: 기본 정보를 다시 입력하고 검토에서 생성을 누른다
- 기대 결과: 배포 프리셋 목록에 만든 프리셋이 보인다
- 실행: wait "#name"
- 실행: fill "#name" "flow-deployment-presets-basic"
- 실행: click "#runtimeVariantId"
- 실행: fill ":popover-open input[role=combobox]" "nim"
- 실행: wait ":popover-open [role=option]"
- 실행: wait "body:not(:has(:popover-open [role=option] ~ [role=option]))"
- 실행: click ":popover-open [role=option]"
- 실행: click "[data-uic-field-item=imageId] button[role=combobox]"
- 실행: click "text=Bai Local Kernel"
- 실행: fill "#cpu" "1"
- 실행: fill "#mem" "1"
- 실행: fill "#replicaCount" "1"
- 실행: wait 1000
- 실행: click "[data-test-id=deployment-preset-step-navigation] button:has(.lucide-chevrons-right)"
- 실행: wait 2000
- 실행: click "[data-test-id=deployment-preset-step-navigation] button[data-variant=primary]"
- 실행: wait "#astryx-app-shell-main tbody [data-testid=bai-name-action-edit]"
- 실행: wait "text=flow-deployment-presets-basic"
- 실행: wait 2000

## 프리셋 검색
- 경로: /admin/deployments?tab=deployment-presets&filter={"name":{"iContains":"flow-deployment-presets-basic"}}&order=-createdAt
- 하는 동작: 만든 프리셋의 이름으로 검색한다
- 기대 결과: 만든 프리셋 한 건이 수정, 삭제 버튼과 함께 보인다
- 실행: wait "#astryx-app-shell-main tbody tr:only-of-type [data-testid=bai-name-action-edit]"
- 실행: wait 1000

## 프리셋 수정 화면
- 경로: /admin/deployments?tab=deployment-presets&filter={"name":{"iContains":"flow-deployment-presets-basic"}}&order=-createdAt
- 하는 동작: 프리셋의 수정을 누른다
- 기대 결과: 저장한 값이 채워지고 런타임은 바꿀 수 없는 수정 화면이 열린다
- 실행: click "#astryx-app-shell-main [data-testid=bai-name-action-edit]"
- 실행: wait "#name"
- 실행: wait 2000

## 프리셋 수정 저장
- 경로: /admin/deployments?tab=deployment-presets&filter={"name":{"iContains":"flow-deployment-presets-basic"}}&order=-createdAt&step=save
- 하는 동작: 목록에서 수정을 누르고 설명과 리비전 기록 한도를 입력한 뒤 검토에서 저장한다
- 기대 결과: 배포 프리셋 목록으로 돌아가고 저장했다는 알림이 보인다
- 실행: click "#astryx-app-shell-main [data-testid=bai-name-action-edit]"
- 실행: wait "#revisionHistoryLimit"
- 실행: wait 2000
- 실행: wait "#name[value=flow-deployment-presets-basic]"
- 실행: click "#description"
- 실행: press "flow-described"
- 실행: fill "#revisionHistoryLimit" "37"
- 실행: wait 1000
- 실행: click "[data-test-id=deployment-preset-step-navigation] button:has(.lucide-chevrons-right)"
- 실행: wait 2000
- 실행: click "[data-test-id=deployment-preset-step-navigation] button[data-variant=primary]"
- 실행: wait ".astryx-toast[data-type=info]"

## 프리셋 수정 확인
- 경로: /admin/deployments?tab=deployment-presets&filter={"name":{"iContains":"flow-deployment-presets-basic"}}&order=-createdAt&step=check
- 하는 동작: 수정 화면을 다시 열고 검토로 건너뛴다
- 기대 결과: 요약에 저장한 설명과 리비전 기록 한도가 보인다
- 실행: click "#astryx-app-shell-main [data-testid=bai-name-action-edit]"
- 실행: wait "#name"
- 실행: wait 2000
- 실행: click "[data-test-id=deployment-preset-step-navigation] button:has(.lucide-chevrons-right)"
- 실행: wait "text=flow-described"
- 실행: wait "text=37"

## 프리셋 삭제 확인
- 경로: /admin/deployments?tab=deployment-presets&filter={"name":{"iContains":"flow-deployment-presets-basic"}}&order=-createdAt&step=delete
- 하는 동작: 삭제를 누른다
- 기대 결과: 이름을 입력해야 지울 수 있는 확인 창이 열린다
- 실행: click "#astryx-app-shell-main [data-testid=bai-name-action-delete]"
- 실행: wait ".uic-modal[data-uic-modal-open] input"

## 프리셋 삭제
- 경로: /admin/deployments?tab=deployment-presets&filter={"name":{"iContains":"flow-deployment-presets-basic"}}&order=-createdAt&step=delete
- 하는 동작: 프리셋 이름을 입력하고 삭제한다
- 기대 결과: 삭제했다는 알림이 보이고 프리셋이 목록에서 사라진다
- 실행: fill ".uic-modal[data-uic-modal-open] input" "flow-deployment-presets-basic"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait "#astryx-app-shell-main:not(:has([data-testid=bai-name-action-delete])) tbody"
- 실행: wait 2000
