# 배포

## 로그인
- 경로: /
- 하는 동작: 일반 사용자로 로그인한다
- 기대 결과: 로그인한 첫 화면이 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_USER_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_USER_PASSWORD}"
- 실행: press "Enter"
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 3000

## 모델 폴더 만들기
- 경로: /project/default/dashboard
- 하는 동작: 데이터 메뉴에서 모델 용도의 폴더를 만든다
- 기대 결과: 폴더 목록에 새 모델 폴더가 보인다
- 실행: click "a[href='/project/default/data']"
- 실행: click "text=폴더 생성"
- 실행: fill ".uic-modal[data-uic-modal-open] [role=dialog] input[type=text]" "flow-deployment-model"
- 실행: click "[data-testid=model-usage-mode]"
- 실행: wait 1000
- 실행: click "[data-testid=create-folder-button]"
- 실행: click "[data-testid=shared-folder-confirm-modal] button[data-variant=primary]"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait "text=flow-deployment-model"

## 폴더에서 배포 시작
- 경로: /project/default/data
- 하는 동작: 모델 폴더 행의 서비스 시작 버튼을 누른다. 창을 확인만 하고 만들지 않는다
- 기대 결과: 프리셋을 골라 배포를 만드는 창이 열린다. 프리셋이 없으면 없다는 안내가 보인다
- 실행: click "[data-testid=bai-name-action-start-service]"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=dialog] button[data-variant=primary]"
- 실행: wait 3000

## 배포 목록
- 경로: /project/default/dashboard
- 하는 동작: 배포 메뉴를 누른다
- 기대 결과: 배포 목록과 배포 생성 버튼이 보인다
- 실행: click "a[href='/project/default/deployments']"
- 실행: wait "text=배포 생성"
- 실행: wait 3000

## 배포 기본 정보 입력
- 경로: /project/default/deployments
- 하는 동작: 배포 생성을 누르고 이름과 자원 그룹을 입력한다. 복제본 수는 1 로 둔다
- 기대 결과: 입력한 값이 채워진 배포 생성 창이 보인다
- 실행: click "text=배포 생성"
- 실행: fill "[role=dialog] #name" "flow-deployment-app"
- 실행: click "[role=dialog] #resourceGroup"
- 실행: click ".uic-paged-selector__option"
- 실행: wait "[role=dialog] #replicaCount"
- 실행: wait 1000

## 리비전 추가 창
- 경로: /project/default/deployments
- 하는 동작: 다음을 누른다
- 기대 결과: 첫 리비전을 입력하는 창이 열린다
- 실행: click ".uic-modal[data-uic-modal-open] [role=dialog] button[data-variant=primary]"
- 실행: wait "text=프리셋 모드"
- 실행: wait 3000

## 고급 모드 입력
- 경로: /project/default/deployments
- 하는 동작: 고급 모드로 전환하고 모델 폴더와 런타임 변형을 고른다. 이미지와 자원은 기본값을 쓰고 자원은 최소 요구사항 할당을 고른다
- 기대 결과: 모델 폴더, 런타임, 이미지, 자원이 채워진 창이 보인다
- 실행: click "text=고급 모드"
- 실행: wait 1000
- 실행: click "#modelFolderId"
- 실행: click "text=flow-deployment-model"
- 실행: wait 1000
- 실행: click "#runtimeVariantId"
- 실행: click "text=flow-serving-runtime"
- 실행: wait "text=선택한 인퍼런스 런타임에"
- 실행: click "[role=dialog] button[aria-label='자원 프리셋']"
- 실행: click "text=최소 요구사항 할당"
- 실행: wait 2000

## 배포 만들기
- 경로: /project/default/deployments
- 하는 동작: 리비전 추가를 누른다
- 기대 결과: 만든 배포의 상세 화면에 리비전 히스토리 탭이 보인다
- 실행: click ".uic-modal[data-uic-modal-open] [role=dialog] button[data-variant=primary]"
- 실행: wait "text=리비전 히스토리"
- 실행: wait 5000

## 모델 폴더 휴지통으로
- 경로: /project/default/data
- 하는 동작: 만든 모델 폴더를 이름으로 검색해 휴지통으로 옮긴다
- 기대 결과: 검색한 목록에서 폴더가 사라진다
- 실행: fill "[data-testid=vfolder-filter]" "flow-deployment-model"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: click "tbody:has(> tr:only-child) [data-testid=bai-name-action-delete]"
- 실행: click "text=확인"
- 실행: wait "tbody:not(:has([data-testid=bai-name-action-delete]))"
- 실행: wait 2000

## 모델 폴더 영구 삭제
- 경로: /project/default/data?statusCategory=deleted
- 하는 동작: 휴지통에서 폴더를 이름으로 검색해 완전히 지운다
- 기대 결과: 영구 삭제 안내가 보인다
- 실행: fill "[data-testid=vfolder-filter]" "flow-deployment-model"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: click "tbody:has(> tr:only-child) [data-testid=bai-name-action-delete-forever]"
- 실행: fill ".uic-modal[data-uic-modal-open] [role=dialog] input[type=text]" "flow-deployment-model"
- 실행: click ".uic-modal[data-uic-modal-open] [role=dialog] button[data-variant=destructive]"
- 실행: wait "text=영구 삭제했습니다"
