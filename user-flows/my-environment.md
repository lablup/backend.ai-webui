# 나의 실행 환경

## 로그인
- 경로: /
- 하는 동작: 일반 사용자로 로그인한다
- 기대 결과: 상단에 계정 이름이 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_USER_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_USER_PASSWORD}"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000

## 나의 실행 환경
- 경로: /project/default/dashboard
- 하는 동작: 사이드바의 나의 실행 환경을 누른다
- 기대 결과: 커스터마이즈한 이미지 화면이 열리고, 만든 이미지가 없으면 빈 목록 안내가 보인다
- 실행: click "a[href='/project/default/my-environment']"
- 실행: wait "a[href='/project/default/my-environment'][aria-current=page]"
- 실행: wait "#astryx-app-shell-main:not(:has([data-board-item-id])) tbody .lucide-inbox"
- 실행: wait 2000
