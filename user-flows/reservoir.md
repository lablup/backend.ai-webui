# 아티팩트 저장소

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

## 사이드바 확인
- 경로: /admin/dashboard
- 하는 동작: enableReservoir 가 꺼진 서버에서 사이드바를 본다
- 기대 결과: 아티팩트 저장소 메뉴가 없다
- 실행: wait "nav:has(a[href='/admin/environment']):not(:has(a[href='/admin/reservoir']))"
- 실행: wait 1000

## 주소로 열기
- 경로: /admin/reservoir
- 하는 동작: 주소를 직접 연다
- 기대 결과: 아티팩트 목록 화면이 보인다
- 실행: wait "[role=radio]"
- 실행: wait 3000

## 비활성 아티팩트
- 경로: /admin/reservoir
- 하는 동작: 비활성 탭을 누른다
- 기대 결과: 비활성 아티팩트 목록(없으면 빈 목록)이 보인다
- 실행: click "[role=radio][aria-checked=false]"
- 실행: wait "[role=radio][data-value=DELETED][aria-checked=true]"
- 실행: wait 2000
