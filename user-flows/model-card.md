# 모델 카드 관리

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

## 모델 스토어 관리 목록
- 경로: /admin/deployments?tab=model-store-management
- 하는 동작: 배포의 모델 스토어 관리 탭을 연다
- 기대 결과: 검색 칸, 모델 카드 생성 버튼, 모델 카드 표가 보인다
- 실행: wait "#astryx-app-shell-main input[role=combobox]"
- 실행: wait "#astryx-app-shell-main button:has(.lucide-plus)"
- 실행: wait "#astryx-app-shell-main table"
- 실행: wait 2000

## 모델 카드 생성 창
- 경로: /admin/deployments?tab=model-store-management
- 하는 동작: 모델 카드 생성을 누른다
- 기대 결과: 이름, 모델 저장 폴더 등을 입력하는 칸이 있는 창이 열린다
- 실행: click "#astryx-app-shell-main button:has(.lucide-plus)"
- 실행: wait "[role=dialog] #name"
