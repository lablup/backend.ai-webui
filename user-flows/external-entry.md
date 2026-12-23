# 외부에서 들어오는 화면

## 로그인 전 대화형 로그인
- 경로: /interactive-login?callback=https%3A%2F%2Fexample.com%2Fdone&name=flow-service
- 하는 동작: 외부 서비스가 보낸 주소를 로그인하지 않은 채 연다
- 기대 결과: 로그인 화면이 보인다
- 실행: wait "[data-testid=login-endpoint-step-input]"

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

## 대화형 로그인 확인
- 경로: /interactive-login?callback=https%3A%2F%2Fexample.com%2Fdone&name=flow-service
- 하는 동작: 로그인한 상태로 같은 주소를 연다
- 기대 결과: 계정, 서비스 이름, 돌아갈 주소와 로그인 버튼이 보인다
- 실행: wait ".bai-card button[data-variant=primary]"
- 실행: wait 2000

## 저장소 링크
- 경로: /github?lablup/backend.ai-examples
- 하는 동작: 로그인한 상태로 저장소 주소가 든 /github 링크를 연다
- 기대 결과: 가져오기 창이 노트북 가져오기 탭으로 열리고 저장소 주소가 채워진다
- 실행: wait ".uic-modal[data-uic-modal-open] [data-tab-value=notebook][data-selected]"
- 실행: wait ".uic-modal[data-uic-modal-open] input[value='https://github.com/lablup/backend.ai-examples']"
- 실행: wait 1000

## CLI 로그인 승인
- 경로: /cli-login?port=45999&state=flow-external-entry
- 하는 동작: CLI 가 연 주소를 연다
- 기대 결과: 계정, 서버 주소, 확인 코드와 확인, 취소 버튼이 보인다. 누르지 않는다
- 실행: wait ".bai-card button[data-variant=primary]"
- 실행: wait 2000

## 앱 실행
- 경로: /applauncher?app=jupyter
- 하는 동작: 토큰 없이 로그인한 상태로 앱 실행 주소를 연다
- 기대 결과: 준비 단계와, 세션 템플릿이 없다는 안내가 보인다
- 실행: wait ".bai-card [role=alert]"
- 실행: wait 3000

## 교육용 앱 실행
- 경로: /edu-applauncher?app=jupyter&sToken=flow-invalid-token
- 하는 동작: 유효하지 않은 토큰이 든 교육용 주소를 연다
- 기대 결과: 로그인한 세션으로 진행하거나 토큰 오류를 알린다
- 실행: wait ".bai-card [role=alert], .bai-card-error"
- 실행: wait 3000
