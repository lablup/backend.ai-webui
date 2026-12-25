# 프로메테우스 프리셋과 런타임 파라미터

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

## 프로메테우스 프리셋 목록
- 경로: /admin/deployments?tab=prometheus-preset
- 하는 동작: 배포의 프로메테우스 프리셋 탭을 연다
- 기대 결과: 검색 칸, 프리셋 생성 버튼, 프리셋 표가 보인다
- 실행: wait "#astryx-app-shell-main input[role=combobox]"
- 실행: wait "#astryx-app-shell-main table"
- 실행: wait 2000

## 프로메테우스 프리셋 생성 창
- 경로: /admin/deployments?tab=prometheus-preset&filter={"name":{"iContains":"flow-runtime-presets-metric"}}
- 하는 동작: 만들 이름으로 검색한 상태에서 프리셋 생성을 누른다
- 기대 결과: 이름, 지표 이름, 쿼리 템플릿을 입력하는 창이 열린다
- 실행: click "#astryx-app-shell-main button:has(.lucide-plus)"
- 실행: wait "[role=dialog] #name"

## 프로메테우스 프리셋 만들기
- 경로: /admin/deployments?tab=prometheus-preset&filter={"name":{"iContains":"flow-runtime-presets-metric"}}
- 하는 동작: 이름, 지표 이름, 쿼리 템플릿을 입력하고 생성을 누른다
- 기대 결과: 만든 프리셋이 표에 보인다
- 실행: fill "[role=dialog] #name" "flow-runtime-presets-metric"
- 실행: fill "[role=dialog] #metricName" "container_cpu_percent"
- 실행: click "[role=dialog] #queryTemplate"
- 실행: press "avg(backendai_container_utilization)"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] [role=dialog] button[data-variant=primary]"
- 실행: wait "#astryx-app-shell-main tbody [data-testid=bai-name-action-edit]"
- 실행: wait 1000

## 프로메테우스 프리셋 수정 창
- 경로: /admin/deployments?tab=prometheus-preset&filter={"name":{"iContains":"flow-runtime-presets-metric"}}&step=edit
- 하는 동작: 이름으로 검색한 프리셋의 수정을 누른다
- 기대 결과: 저장한 값이 채워진 수정 창이 열린다
- 실행: click "#astryx-app-shell-main [data-testid=bai-name-action-edit]"
- 실행: wait "[role=dialog] #name"
- 실행: wait 1000

## 프로메테우스 프리셋 수정 저장
- 경로: /admin/deployments?tab=prometheus-preset&filter={"name":{"iContains":"flow-runtime-presets-metric"}}&step=edit
- 하는 동작: 시간 범위를 입력하고 저장한다
- 기대 결과: 저장했다는 알림이 보이고 표에 입력한 시간 범위가 보인다
- 실행: wait "[role=dialog] #name[value=flow-runtime-presets-metric]"
- 실행: fill "[role=dialog] #timeWindow" "37m"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] [role=dialog] button[data-variant=primary]"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait "text=37m"

## 프로메테우스 프리셋 삭제 확인
- 경로: /admin/deployments?tab=prometheus-preset&filter={"name":{"iContains":"flow-runtime-presets-metric"}}&step=delete
- 하는 동작: 삭제를 누른다
- 기대 결과: 이름을 입력해야 지울 수 있는 확인 창이 열린다
- 실행: click "#astryx-app-shell-main [data-testid=bai-name-action-delete]"
- 실행: wait ".uic-modal[data-uic-modal-open] input"

## 프로메테우스 프리셋 삭제
- 경로: /admin/deployments?tab=prometheus-preset&filter={"name":{"iContains":"flow-runtime-presets-metric"}}&step=delete
- 하는 동작: 프리셋 이름을 입력하고 삭제한다
- 기대 결과: 삭제했다는 알림이 보인다
- 실행: fill ".uic-modal[data-uic-modal-open] input" "flow-runtime-presets-metric"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait "#astryx-app-shell-main:not(:has([data-testid=bai-name-action-delete])) tbody"

## 런타임 파라미터 목록
- 경로: /admin/deployments?tab=runtime-variant-presets&order=-createdAt
- 하는 동작: 런타임 파라미터 탭을 연다
- 기대 결과: 검색 칸, 파라미터 생성 버튼, 파라미터 표가 보인다
- 실행: wait "#astryx-app-shell-main input[role=combobox]"
- 실행: wait "#astryx-app-shell-main table"
- 실행: wait 2000

## 런타임 파라미터 생성 창
- 경로: /admin/deployments?tab=runtime-variant-presets&filter={"name":{"iContains":"flow-runtime-presets-param"}}&order=-createdAt
- 하는 동작: 만들 이름으로 검색한 상태에서 파라미터 생성을 누른다
- 기대 결과: 런타임, 이름, 대상, 값 유형, 키를 입력하는 창이 열린다
- 실행: click "#astryx-app-shell-main button:has(.lucide-plus)"
- 실행: wait "[role=dialog] #name"

## 런타임 변형 선택
- 경로: /admin/deployments?tab=runtime-variant-presets&filter={"name":{"iContains":"flow-runtime-presets-param"}}&order=-createdAt
- 하는 동작: 런타임 목록에서 변형을 고른다
- 기대 결과: 창의 런타임 칸에 고른 변형이 보인다
- 실행: click "[role=dialog] #runtimeVariantId"
- 실행: fill ":popover-open input[role=combobox]" "nim"
- 실행: wait ":popover-open .uic-paged-selector__option"
- 실행: wait "body:not(:has(:popover-open .uic-paged-selector__option ~ .uic-paged-selector__option))"
- 실행: click ":popover-open .uic-paged-selector__option"
- 실행: wait "[role=dialog] #runtimeVariantId[aria-expanded=false]"
- 실행: click "[role=dialog] #runtimeVariantId"
- 실행: fill ":popover-open input[role=combobox]" "nim"
- 실행: wait ":popover-open .uic-paged-selector__option"
- 실행: wait "body:not(:has(:popover-open .uic-paged-selector__option ~ .uic-paged-selector__option))"
- 실행: wait ":popover-open .uic-paged-selector__option[aria-selected=true]"
- 실행: press "Escape"
- 실행: wait 1000

## 런타임 파라미터 만들기
- 경로: /admin/deployments?tab=runtime-variant-presets&filter={"name":{"iContains":"flow-runtime-presets-param"}}&order=-createdAt
- 하는 동작: 이름과 키를 입력하고 생성을 누른다
- 기대 결과: 만든 파라미터가 표에 보인다
- 실행: fill "[role=dialog] #name" "flow-runtime-presets-param"
- 실행: fill "[role=dialog] #key" "FLOW_PARAM"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] [role=dialog] button[data-variant=primary]"
- 실행: wait "#astryx-app-shell-main tbody [data-testid=bai-name-action-edit]"
- 실행: wait 1000

## 런타임 파라미터 수정 창
- 경로: /admin/deployments?tab=runtime-variant-presets&filter={"name":{"iContains":"flow-runtime-presets-param"}}&order=-createdAt&step=edit
- 하는 동작: 이름으로 검색한 파라미터의 수정을 누른다
- 기대 결과: 저장한 값이 채워지고 런타임은 바꿀 수 없는 창이 열린다
- 실행: click "#astryx-app-shell-main [data-testid=bai-name-action-edit]"
- 실행: wait "[role=dialog] #name"
- 실행: wait 1000

## 런타임 파라미터 수정 저장
- 경로: /admin/deployments?tab=runtime-variant-presets&filter={"name":{"iContains":"flow-runtime-presets-param"}}&order=-createdAt&step=edit
- 하는 동작: 기본값을 입력하고 저장한다
- 기대 결과: 저장했다는 알림이 보이고 표에 바뀐 기본값이 보인다
- 실행: wait "[role=dialog] #name[value=flow-runtime-presets-param]"
- 실행: fill "[role=dialog] #defaultValue" "flow-edited"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] [role=dialog] button[data-variant=primary]"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait "text=flow-edited"

## 런타임 파라미터 삭제 확인
- 경로: /admin/deployments?tab=runtime-variant-presets&filter={"name":{"iContains":"flow-runtime-presets-param"}}&order=-createdAt&step=delete
- 하는 동작: 삭제를 누른다
- 기대 결과: 이름을 입력해야 지울 수 있는 확인 창이 열린다
- 실행: click "#astryx-app-shell-main [data-testid=bai-name-action-delete]"
- 실행: wait ".uic-modal[data-uic-modal-open] input"

## 런타임 파라미터 삭제
- 경로: /admin/deployments?tab=runtime-variant-presets&filter={"name":{"iContains":"flow-runtime-presets-param"}}&order=-createdAt&step=delete
- 하는 동작: 파라미터 이름을 입력하고 삭제한다
- 기대 결과: 삭제했다는 알림이 보이고 파라미터가 목록에서 사라진다
- 실행: fill ".uic-modal[data-uic-modal-open] input" "flow-runtime-presets-param"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait "#astryx-app-shell-main:not(:has([data-testid=bai-name-action-delete])) tbody"
