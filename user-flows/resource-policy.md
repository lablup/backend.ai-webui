# 자원 정책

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

## 자원 정책 탭
- 경로: /admin/dashboard
- 하는 동작: 사이드바에서 자원 정책 메뉴를 누른다
- 기대 결과: 자원 정책 목록이 보인다
- 실행: click "a[href='/admin/resource-policy']"
- 실행: wait "[data-testid=bai-name-action-edit]"
- 실행: wait 2000

## 자원 정책 만들기 입력
- 경로: /admin/resource-policy
- 하는 동작: 생성을 누르고 이름을 넣는다. 한도는 기본값(제한 없음)으로 둔다
- 기대 결과: 입력한 창이 보인다
- 실행: click "button:has(.lucide-plus)"
- 실행: fill ".uic-modal[data-uic-modal-open] input#name" "flow-resource-policy-main"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-resource-policy-main']"
- 실행: wait 1000

## 자원 정책 생성
- 경로: /admin/resource-policy
- 하는 동작: 생성을 누른다
- 기대 결과: 목록에 새 정책이 보인다
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-resource-policy-main']"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "text=flow-resource-policy-main"
- 실행: wait 3000

## 자원 정책 검색
- 경로: /admin/resource-policy?tab=resource&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-resource-policy-main%22%7D%7D
- 하는 동작: 새 정책 이름으로 목록을 좁힌다
- 기대 결과: 새 정책만 보인다
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex])) tr[aria-rowindex]"
- 실행: wait "text=flow-resource-policy-main"
- 실행: wait 2000

## 자원 정책 수정
- 경로: /admin/resource-policy?tab=resource&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-resource-policy-main%22%7D%7D
- 하는 동작: 수정을 누른다
- 기대 결과: 저장된 이름이 든 수정 창이 열린다
- 실행: click "[data-testid=bai-name-action-edit]"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value=flow-resource-policy-main]"
- 실행: wait 1000

## 자원 정책 수정 저장
- 경로: /admin/resource-policy?tab=resource&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-resource-policy-main%22%7D%7D
- 하는 동작: CPU 의 무제한을 끄고 2 를 넣어 저장한 뒤 수정 창을 다시 연다
- 기대 결과: 저장 알림이 보이고, 다시 연 창의 CPU 가 2 다
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-resource-policy-main']"
- 실행: click ".uic-modal[data-uic-modal-open] input[type=checkbox]"
- 실행: fill ".uic-modal[data-uic-modal-open] input[aria-label='CPU']" "2"
- 실행: press "Tab"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 2000
- 실행: click "[data-testid=bai-name-action-edit]"
- 실행: wait ".uic-modal[data-uic-modal-open] input[aria-label='CPU'][value='2']"
- 실행: wait 1000

## 자원 정책 삭제 확인
- 경로: /admin/resource-policy?tab=resource&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-resource-policy-main%22%7D%7D&step=delete
- 하는 동작: 삭제를 누르고 정책 이름을 입력한다
- 기대 결과: 삭제 버튼이 활성화된 확인 창이 보인다
- 실행: wait "text=flow-resource-policy-main"
- 실행: click "[data-testid=bai-name-action-delete]"
- 실행: fill "input[name=confirmText]" "flow-resource-policy-main"
- 실행: wait "button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait 1000

## 자원 정책 삭제
- 경로: /admin/resource-policy?tab=resource&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-resource-policy-main%22%7D%7D&step=delete
- 하는 동작: 삭제를 누른다
- 기대 결과: 삭제 알림이 보인다
- 실행: click "button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 2000

## 스토리지 정책 탭
- 경로: /admin/resource-policy?tab=storage
- 하는 동작: 스토리지 정책 탭을 연다
- 기대 결과: 스토리지 정책 목록이 보인다
- 실행: wait "[data-testid=bai-name-action-edit]"
- 실행: wait 2000

## 스토리지 정책 만들기 입력
- 경로: /admin/resource-policy?tab=storage
- 하는 동작: 생성을 누르고 이름을 넣는다. 한도는 기본값(제한 없음)으로 둔다
- 기대 결과: 입력한 창이 보인다
- 실행: click "button:has(.lucide-plus)"
- 실행: fill ".uic-modal[data-uic-modal-open] input#name" "flow-resource-policy-storage"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-resource-policy-storage']"
- 실행: wait 1000

## 스토리지 정책 생성
- 경로: /admin/resource-policy?tab=storage
- 하는 동작: 생성을 누른다
- 기대 결과: 목록에 새 정책이 보인다
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-resource-policy-storage']"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "text=flow-resource-policy-storage"
- 실행: wait 3000

## 스토리지 정책 검색
- 경로: /admin/resource-policy?tab=storage&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-resource-policy-storage%22%7D%7D
- 하는 동작: 새 정책 이름으로 목록을 좁힌다
- 기대 결과: 새 정책만 보인다
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex])) tr[aria-rowindex]"
- 실행: wait "text=flow-resource-policy-storage"
- 실행: wait 2000

## 스토리지 정책 수정
- 경로: /admin/resource-policy?tab=storage&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-resource-policy-storage%22%7D%7D
- 하는 동작: 수정을 누른다
- 기대 결과: 저장된 이름이 든 수정 창이 열린다
- 실행: click "[data-testid=bai-name-action-edit]"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value=flow-resource-policy-storage]"
- 실행: wait 1000

## 스토리지 정책 수정 저장
- 경로: /admin/resource-policy?tab=storage&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-resource-policy-storage%22%7D%7D
- 하는 동작: 최대 폴더 수 의 무제한을 끄고 7 를 넣어 저장한 뒤 수정 창을 다시 연다
- 기대 결과: 저장 알림이 보이고, 다시 연 창의 최대 폴더 수 가 7 다
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-resource-policy-storage']"
- 실행: click ".uic-modal[data-uic-modal-open] input[type=checkbox]"
- 실행: fill ".uic-modal[data-uic-modal-open] input[aria-label='최대 폴더 수']" "7"
- 실행: press "Tab"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 2000
- 실행: click "[data-testid=bai-name-action-edit]"
- 실행: wait ".uic-modal[data-uic-modal-open] input[aria-label='최대 폴더 수'][value='7']"
- 실행: wait 1000

## 스토리지 정책 삭제 확인
- 경로: /admin/resource-policy?tab=storage&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-resource-policy-storage%22%7D%7D&step=delete
- 하는 동작: 삭제를 누르고 정책 이름을 입력한다
- 기대 결과: 삭제 버튼이 활성화된 확인 창이 보인다
- 실행: wait "text=flow-resource-policy-storage"
- 실행: click "[data-testid=bai-name-action-delete]"
- 실행: fill "input[name=confirmText]" "flow-resource-policy-storage"
- 실행: wait "button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait 1000

## 스토리지 정책 삭제
- 경로: /admin/resource-policy?tab=storage&filter=%7B%22name%22%3A%7B%22iContains%22%3A%22flow-resource-policy-storage%22%7D%7D&step=delete
- 하는 동작: 삭제를 누른다
- 기대 결과: 삭제 알림이 보인다
- 실행: click "button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 2000
