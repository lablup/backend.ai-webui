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
- 기대 결과: 커스터마이즈한 이미지 목록이 보인다
- 실행: click "a[href='/project/default/my-environment']"
- 실행: wait "table"
- 실행: wait 3000

## 이미지 검색
- 경로: /project/default/my-environment
- 하는 동작: 이미지 검색 칸에 없는 이름을 입력한다
- 기대 결과: 걸러진 빈 목록이 보인다
- 실행: fill "input[type=search], main input, #astryx-app-shell-main input" "flow-no-image"
- 실행: wait "#astryx-app-shell-main table"
- 실행: wait 1000

## 커스터마이즈한 이미지 삭제
- 경로: /project/default/my-environment?from=delete
- 하는 동작: 이미지의 삭제를 누른다
- 기대 결과: 이름을 입력해 확인하는 삭제 창이 열린다. 삭제는 하지 않는다
- 실행: click "#astryx-app-shell-main table button:has(.lucide-trash-2)"
- 실행: wait ".uic-modal[data-uic-modal-open] input"
