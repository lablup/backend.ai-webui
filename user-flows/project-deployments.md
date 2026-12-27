# 프로젝트 배포 관리

## 로그인
- 경로: /
- 하는 동작: 시스템 관리자로 로그인한다
- 기대 결과: 로그인한 첫 화면이 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: wait 1000
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_ADMIN_PASSWORD}"
- 실행: wait 1000
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 3000
- 실행: press "Escape"
- 실행: wait 1000
- 실행: press "Escape"
- 실행: wait 1000

## 관리자의 사용자 콘솔
- 경로: /project/default/dashboard
- 하는 동작: 사용자 콘솔의 대시보드를 열고 콘솔 전환 안내를 닫는다
- 기대 결과: 사용자 콘솔의 대시보드가 보인다
- 실행: wait "a[href='/project/default/data']"
- 실행: wait 4000
- 실행: press "Escape"
- 실행: wait 1000

## 모델 폴더 만들기
- 경로: /project/default/dashboard?step=folder
- 하는 동작: 데이터 메뉴에서 모델 용도의 폴더를 만든다
- 기대 결과: 폴더를 만들었다는 안내와 새 모델 폴더가 보인다
- 실행: click "a[href='/project/default/data']"
- 실행: click "text=폴더 생성"
- 실행: fill ".uic-modal[data-uic-modal-open] [role=dialog] input[type=text]" "flow-project-deployments-model"
- 실행: wait 1000
- 실행: click "[data-testid=model-usage-mode]"
- 실행: wait 1000
- 실행: click "[data-testid=create-folder-button]"
- 실행: click "[data-testid=shared-folder-confirm-modal] button[data-variant=primary]"
- 실행: wait "text=폴더를 생성했습니다"
- 실행: fill "[data-testid=vfolder-filter]" "flow-project-deployments-model"
- 실행: wait 1000
- 실행: press "Enter"
- 실행: wait ".bai-power-search .astryx-token button[aria-label$='flow-project-deployments-model']"
- 실행: wait 3000
- 실행: wait "body:has(.bai-power-search .astryx-token button[aria-label$='flow-project-deployments-model']) tbody:not(:has(tr ~ tr)) tr[aria-rowindex]"

## 배포 목록
- 경로: /project/default/dashboard
- 하는 동작: 배포 메뉴를 누른다
- 기대 결과: 배포 목록과 배포 생성 버튼이 보인다
- 실행: click "a[href='/project/default/deployments']"
- 실행: wait "text=배포 생성"
- 실행: wait ".bai-power-search"
- 실행: wait 3000

## 배포 기본 정보 입력
- 경로: /project/default/deployments?step=create
- 하는 동작: 배포 생성을 누르고 이름과 자원 그룹을 입력한다. 복제본 수는 1 로 둔다
- 기대 결과: 이름과 고른 자원 그룹 default 가 채워진 배포 생성 창이 보인다
- 실행: click "text=배포 생성"
- 실행: fill "[role=dialog] #name" "flow-project-deployments-app"
- 실행: wait 1000
- 실행: click "[role=dialog] #resourceGroup"
- 실행: fill ":popover-open input[role=combobox]" "default"
- 실행: wait ":popover-open .uic-paged-selector__option"
- 실행: wait "body:not(:has(:popover-open .uic-paged-selector__option ~ .uic-paged-selector__option))"
- 실행: click ":popover-open .uic-paged-selector__option"
- 실행: wait 1000
- 실행: click "[role=dialog] #resourceGroup"
- 실행: wait ":popover-open .uic-paged-selector__option[aria-selected=true]"
- 실행: click "[role=dialog] #resourceGroup"
- 실행: wait 1000

## 리비전 추가 창
- 경로: /project/default/deployments?step=create
- 하는 동작: 같은 창의 첫 리비전 입력을 본다
- 기대 결과: 첫 리비전을 입력하는 칸이 있다
- 실행: wait "text=프리셋 모드"
- 실행: wait 3000

## 고급 모드 입력
- 경로: /project/default/deployments?step=create
- 하는 동작: 고급 모드로 전환하고 모델 폴더와 런타임 변형을 고른다. 이미지는 기본값을 쓰고 자원은 최소 요구사항 할당을 고른다
- 기대 결과: 모델 폴더, 런타임, 이미지, 자원이 채워진 창이 보인다
- 실행: click "text=고급 모드"
- 실행: wait 1000
- 실행: click "#modelFolderId"
- 실행: click "text=flow-project-deployments-model"
- 실행: wait 1000
- 실행: click "#runtimeVariantId"
- 실행: fill ":popover-open input[role=combobox]" "nim"
- 실행: wait ":popover-open .uic-paged-selector__option"
- 실행: wait "body:not(:has(:popover-open .uic-paged-selector__option ~ .uic-paged-selector__option))"
- 실행: click ":popover-open .uic-paged-selector__option"
- 실행: wait "text=선택한 인퍼런스 런타임에"
- 실행: click "[role=dialog] button[aria-label='자원 프리셋']"
- 실행: click "text=최소 요구사항 할당"
- 실행: wait 2000
- 실행: wait "text=최소 요구사항 할당"

## 배포 만들기
- 경로: /project/default/deployments?step=create
- 하는 동작: 생성을 누른다
- 기대 결과: 만든 배포의 상세 화면에 리비전 히스토리 탭이 보인다
- 실행: click ".uic-modal[data-uic-modal-open] [role=dialog] button[data-variant=primary]"
- 실행: wait "text=리비전 히스토리"
- 실행: wait 5000

## 리비전 추가 방식 되돌리기
- 경로: /project/default/deployments?step=restore
- 하는 동작: 배포 생성을 다시 열어 처음 값인 프리셋 모드를 고른다. 계정에 저장되는 설정이다. 만들지 않는다
- 기대 결과: 프리셋 모드의 창이 보인다
- 실행: click "text=배포 생성"
- 실행: fill "[role=dialog] #name" "flow-project-deployments-app"
- 실행: wait 1000
- 실행: click "[role=dialog] #resourceGroup"
- 실행: fill ":popover-open input[role=combobox]" "default"
- 실행: wait ":popover-open .uic-paged-selector__option"
- 실행: wait "body:not(:has(:popover-open .uic-paged-selector__option ~ .uic-paged-selector__option))"
- 실행: click ":popover-open .uic-paged-selector__option"
- 실행: wait 1000
- 실행: click "[role=dialog] #resourceGroup"
- 실행: wait ":popover-open .uic-paged-selector__option[aria-selected=true]"
- 실행: click "[role=dialog] #resourceGroup"
- 실행: wait 1000
- 실행: wait 2000
- 실행: click "text=프리셋 모드"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=dialog]:not(:has(.bai-collapsible-section))"
- 실행: wait 3000

## 프로젝트 관리자로 전환
- 경로: /project/default/deployments
- 하는 동작: 로그아웃하고 프로젝트 관리자로 로그인한다
- 기대 결과: 프로젝트 관리자의 화면이 보인다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "text=로그아웃"
- 실행: fill "input[autocomplete=username]" "${FLOW_PROJECT_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_PROJECT_ADMIN_PASSWORD}"
- 실행: wait 1000
- 실행: press "Enter"
- 실행: wait "a[href$='/admin/dashboard']"
- 실행: wait 3000

## 프로젝트 설정 배포 목록
- 경로: /project/default/dashboard
- 하는 동작: 프로젝트 설정으로 들어가 배포 메뉴를 누른다
- 기대 결과: 프로젝트의 배포 목록에 다른 사람이 만든 배포가 보인다
- 실행: click "a[href$='/admin/dashboard']"
- 실행: click "a[href='/project/default/admin/deployments']"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "text=flow-project-deployments-app"
- 실행: wait 3000

## 배포 상세
- 경로: /project/default/admin/deployments
- 하는 동작: 목록에서 flow-project-deployments-app 를 눌러 상세를 연다
- 기대 결과: 배포의 기본 정보, 리비전, 복제본이 보인다
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: click "text=flow-project-deployments-app"
- 실행: wait "button:has(.lucide-ellipsis-vertical)"
- 실행: wait "text=리비전 히스토리"
- 실행: wait 3000
- 실행: wait "text=리비전 히스토리"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "text=replica-"
- 실행: wait 2000

## 배포 편집
- 경로: /project/default/admin/deployments?step=edit
- 하는 동작: 상세에서 편집을 누른다. 저장하지 않는다
- 기대 결과: 배포 수정 창이 열린다
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: click "text=flow-project-deployments-app"
- 실행: wait "button:has(.lucide-ellipsis-vertical)"
- 실행: wait "text=리비전 히스토리"
- 실행: wait 3000
- 실행: click "button:has(.lucide-square-pen)"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=dialog] #replicaCount"
- 실행: wait 1000

## 남의 배포 리비전 추가 창
- 경로: /project/default/admin/deployments?step=revision
- 하는 동작: 소유자가 아닌 프로젝트 관리자가 리비전 추가를 누른다. 추가하지 않는다
- 기대 결과: 리비전을 입력하는 창이 열린다
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: click "text=flow-project-deployments-app"
- 실행: wait "button:has(.lucide-ellipsis-vertical)"
- 실행: wait "text=리비전 히스토리"
- 실행: wait 3000
- 실행: click "text=리비전 추가"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=dialog]"
- 실행: wait "text=프리셋 모드"
- 실행: wait 2000

## 배포 삭제
- 경로: /project/default/admin/deployments?step=delete
- 하는 동작: 목록에서 flow-project-deployments-app 를 눌러 상세를 열고 더 보기의 배포 삭제를 누른 후 이름을 입력해 지운다
- 기대 결과: 배포를 종료한다는 안내가 보인다
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: click "text=flow-project-deployments-app"
- 실행: wait "button:has(.lucide-ellipsis-vertical)"
- 실행: wait "text=리비전 히스토리"
- 실행: wait 3000
- 실행: click "button:has(.lucide-ellipsis-vertical)"
- 실행: click "text=배포 삭제"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=dialog] input[placeholder='flow-project-deployments-app']"
- 실행: fill ".uic-modal[data-uic-modal-open] [role=dialog] input[type=text]" "flow-project-deployments-app"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] [role=dialog] button[data-variant=destructive]"
- 실행: wait "text=배포를 종료하는 중입니다"
- 실행: wait "button[aria-disabled=true]:has(.lucide-square-pen)"

## 종료됨 탭
- 경로: /project/default/admin/deployments?filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-project-deployments-app%22%7D%7D&step=finished
- 하는 동작: 이름으로 거른 실행 중 목록에 지운 배포가 없는 것을 확인하고 종료됨 상태를 고른다
- 기대 결과: 지운 배포가 진행 중 목록에서 빠지고 종료됨 목록에 보인다
- 실행: wait ".bai-power-search .astryx-token button[aria-label$='flow-project-deployments-app']"
- 실행: wait "tbody:not(:has(tr[aria-rowindex])) .lucide-inbox"
- 실행: click "text=종료됨"
- 실행: wait 3000
- 실행: wait "body:has(.bai-power-search .astryx-token button[aria-label$='flow-project-deployments-app']) tbody tr[aria-rowindex]"
- 실행: wait 2000

## 관리자로 다시 전환
- 경로: /project/default/admin/deployments?step=relogin
- 하는 동작: 로그아웃하고 시스템 관리자로 로그인한다
- 기대 결과: 시스템 관리자의 화면이 보인다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "text=로그아웃"
- 실행: fill "input[autocomplete=username]" "${FLOW_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_ADMIN_PASSWORD}"
- 실행: wait 1000
- 실행: press "Enter"
- 실행: wait "text=admin@example.com"
- 실행: wait 3000
- 실행: press "Escape"
- 실행: wait 1000
- 실행: press "Escape"
- 실행: wait 1000

## 모델 폴더 휴지통으로
- 경로: /project/default/data?step=trash
- 하는 동작: 만든 모델 폴더를 이름으로 검색해 휴지통으로 옮긴다
- 기대 결과: 검색한 목록에서 폴더가 사라진다
- 실행: wait 30000
- 실행: wait 30000
- 실행: wait 30000
- 실행: wait "text=flow-project-deployments-model"
- 실행: fill "[data-testid=vfolder-filter]" "flow-project-deployments-model"
- 실행: wait 1000
- 실행: press "Enter"
- 실행: wait ".bai-power-search .astryx-token button[aria-label$='flow-project-deployments-model']"
- 실행: wait 3000
- 실행: click "body:has(.bai-power-search .astryx-token button[aria-label$='flow-project-deployments-model']) tbody:has(> tr:only-child) [data-testid=bai-name-action-delete]"
- 실행: click "[role=dialog]:not(.uic-modal [role=dialog]) button[data-variant=destructive]"
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete]))"
- 실행: wait 2000

## 모델 폴더 영구 삭제
- 경로: /project/default/data?statusCategory=deleted&step=purge
- 하는 동작: 휴지통에서 폴더를 이름으로 검색해 완전히 지운다
- 기대 결과: 삭제를 요청했다는 안내가 보인다
- 실행: wait "text=flow-project-deployments-model"
- 실행: fill "[data-testid=vfolder-filter]" "flow-project-deployments-model"
- 실행: wait 1000
- 실행: press "Enter"
- 실행: wait ".bai-power-search .astryx-token button[aria-label$='flow-project-deployments-model']"
- 실행: wait 3000
- 실행: click "body:has(.bai-power-search .astryx-token button[aria-label$='flow-project-deployments-model']) tbody:has(> tr:only-child) [data-testid=bai-name-action-delete-forever]"
- 실행: fill ".uic-modal[data-uic-modal-open] [role=dialog] input[type=text]" "flow-project-deployments-model"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] [role=dialog] button[data-variant=destructive]"
- 실행: wait "text=삭제를 요청했습니다"
