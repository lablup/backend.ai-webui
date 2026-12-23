# 브랜딩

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

## 브랜딩 설정
- 경로: /admin/dashboard
- 하는 동작: 사이드바에서 브랜딩 메뉴를 누른다
- 기대 결과: 테마, 로고, 폰트 설정이 보인다
- 실행: click "a[href='/admin/branding']"
- 실행: wait "[data-testid=group-theme-customization]"
- 실행: wait 2000

## 로고 설정
- 경로: /admin/branding
- 하는 동작: 왼쪽 목록에서 로고 CI 를 확인한다
- 기대 결과: 로고 크기와 경로 설정이 보인다
- 실행: wait "[data-testid=group-logo-customization] input[role=spinbutton]"
- 실행: click "[data-testid=group-logo-customization] input[role=spinbutton]"
- 실행: wait 1000

## 테마 JSON
- 경로: /admin/branding?step=json
- 하는 동작: JSON 설정을 누른다
- 기대 결과: 테마 JSON 창이 열린다. 확인하지 않는다
- 실행: click "button:has(.lucide-settings):not([aria-label])"
- 실행: wait ".uic-modal[data-uic-modal-open] button:has(.lucide-import)"
- 실행: wait 1500

## 도메인에 적용 확인
- 경로: /admin/branding?step=apply
- 하는 동작: 적용을 누른다
- 기대 결과: 모든 사용자에게 적용된다는 확인 창이 열린다. 적용하지 않는다
- 실행: click "button:has(.lucide-check)[data-variant=primary]"
- 실행: wait "[role=alertdialog]"
- 실행: wait 1000

## 초안 만들기
- 경로: /admin/branding?step=draft
- 하는 동작: 로고 크기 칸에서 위쪽 화살표를 눌러 초안을 만든다
- 기대 결과: 바뀐 값이 보인다. 적용하지 않는다
- 실행: click "[data-testid=group-logo-customization] input[role=spinbutton]"
- 실행: press "ArrowUp"
- 실행: wait 500
- 실행: press "Tab"
- 실행: wait 1000
- 실행: wait "[data-testid=group-logo-customization] input[role=spinbutton][value='160']"

## 적용 없이 나가기
- 경로: /admin/branding?step=draft
- 하는 동작: 사이드바에서 정보 메뉴를 누른다
- 기대 결과: 적용하지 않은 테마를 버릴지 묻는 창이 열린다
- 실행: click "a[href='/admin/information']"
- 실행: wait "[role=alertdialog], .uic-modal[data-uic-modal-open] [role=dialog]"
- 실행: wait 1000

## 초안 버리기
- 경로: /admin/branding?step=draft
- 하는 동작: 버리기를 누른다
- 기대 결과: 정보 화면으로 이동한다
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive], [role=alertdialog] button[data-variant=destructive]"
- 실행: wait ".astryx-card button:has(.lucide-circle-question-mark)"
- 실행: wait 2000
