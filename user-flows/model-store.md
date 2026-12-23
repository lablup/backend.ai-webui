# 모델 스토어

## 로그인
- 경로: /
- 하는 동작: 일반 사용자로 로그인한다
- 기대 결과: 대시보드가 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_USER_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_USER_PASSWORD}"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait "[data-testid=selector-project]"
- 실행: wait 3000

## 모델 스토어 열기
- 경로: /project/default/dashboard
- 하는 동작: 사이드바의 모델 스토어를 누른다
- 기대 결과: 검색 칸, 정렬 목록, 공개 모델 카드 목록이 보인다
- 실행: click "a[href$='/model-store']"
- 실행: wait "#astryx-app-shell-main input[role=combobox]"
- 실행: wait "#astryx-app-shell-main .astryx-pagination"

## 모델 검색
- 경로: /project/default/model-store?filter={"name":{"iContains":"flow"}}
- 하는 동작: 모델 이름에 flow 가 든 모델을 검색한다
- 기대 결과: 검색 조건과 조건에 맞는 모델 카드만 보인다
- 실행: wait "#astryx-app-shell-main .astryx-grid:not(:has(.astryx-card:not(:has(.uic-text-highlighter__match)))) .uic-text-highlighter__match"

## 모델 정렬
- 경로: /project/default/model-store?sort=NAME_ASC
- 하는 동작: 정렬을 이름 오름차순으로 바꾼다
- 기대 결과: 모델 카드가 이름 순으로 보인다
- 실행: wait "text=이름 (A→Z)"
- 실행: wait "#astryx-app-shell-main .astryx-grid .astryx-card"
