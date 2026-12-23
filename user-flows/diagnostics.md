# 진단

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

## 진단 결과
- 경로: /admin/dashboard
- 하는 동작: 사이드바에서 진단 메뉴를 누른다
- 기대 결과: CSP, 스토리지 프록시, 엔드포인트, 웹 서버 설정, 앱 설정 구획의 결과가 보인다
- 실행: click "a[href='/admin/diagnostics']"
- 실행: wait "button:has(.lucide-ellipsis-vertical)"
- 실행: wait 2000

## 진단 재실행
- 경로: /admin/diagnostics
- 하는 동작: 진단 재실행을 누른다
- 기대 결과: 결과가 다시 보인다
- 실행: click "button:has(.lucide-rotate-cw)"
- 실행: wait 3000
- 실행: wait "svg.lucide-circle-check, svg[class*=lucide-circle-check]"

## 실패한 항목만
- 경로: /admin/diagnostics
- 하는 동작: 실패한 항목만 표시를 켠다
- 기대 결과: 경고나 안내가 있는 구획만 남는다
- 실행: click "input[role=switch]"
- 실행: wait "input[role=switch]:checked"
- 실행: wait 2000

## 내보내기 메뉴
- 경로: /admin/diagnostics
- 하는 동작: 더보기를 누른다
- 기대 결과: CSV 내보내기 메뉴가 열린다
- 실행: click "button:has(.lucide-ellipsis-vertical)"
- 실행: wait "[role=menuitem]:has(.lucide-download)"
- 실행: wait 500
