# 유지보수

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

## 유지보수 탭
- 경로: /admin/dashboard
- 하는 동작: 사이드바에서 유지보수 메뉴를 누른다
- 기대 결과: 이미지 리스캔 버튼이 있는 유지보수 항목이 보인다. 전체 이미지를 다시 읽는 작업이라 누르지 않는다
- 실행: click "a[href='/admin/maintenance']"
- 실행: wait "button:has(.lucide-redo-2)"
- 실행: wait 2000

## 데이터 보존 탭
- 경로: /admin/maintenance?tab=retention-policy
- 하는 동작: 데이터 보존 탭을 연다
- 기대 결과: 보존 정책 목록이 보인다
- 실행: wait "[data-testid=bai-name-action-edit]"
- 실행: wait 2000

## 보존 정책 수정 창
- 경로: /admin/maintenance?tab=retention-policy&step=edit
- 하는 동작: 기존 정책의 수정을 누른다
- 기대 결과: 저장된 값이 든 수정 창이 열린다. 저장하지 않는다
- 실행: click "[data-testid=bai-name-action-edit]"
- 실행: wait ".uic-modal[data-uic-modal-open] input#retentionPeriodDays"
- 실행: wait 1000

## 보존 정책 삭제 확인
- 경로: /admin/maintenance?tab=retention-policy&step=delete
- 하는 동작: 기존 정책의 삭제를 누른다
- 기대 결과: 삭제 확인 창이 열린다. 삭제하지 않는다
- 실행: click "[data-testid=bai-name-action-delete]"
- 실행: wait ".uic-modal[data-uic-modal-open] button[data-variant=destructive]"
- 실행: wait 1000

## 보존 정책 만들기 입력
- 경로: /admin/maintenance?tab=retention-policy&step=create
- 하는 동작: 정책 생성을 누르고 보존 기간을 넣는다
- 기대 결과: 입력한 창이 보인다. 저장하지 않는다
- 실행: click "button:has(.lucide-plus)"
- 실행: fill ".uic-modal[data-uic-modal-open] input#retentionPeriodDays" "30"
- 실행: wait ".uic-modal[data-uic-modal-open] input#retentionPeriodDays[value='30']"
- 실행: wait 1000

## 클라이언트 IP 마스킹 탭
- 경로: /admin/maintenance?tab=client-ip-masking
- 하는 동작: 클라이언트 IP 마스킹 탭을 연다
- 기대 결과: 마스킹 정책 목록과 생성 버튼이 보인다
- 실행: wait "button:has(.lucide-plus)"
- 실행: wait 2000

## 마스킹 정책 입력
- 경로: /admin/maintenance?tab=client-ip-masking
- 하는 동작: 정책 생성을 누르고 IPv4 프리픽스 창을 확인한다
- 기대 결과: 대상과 방식을 고르는 창이 열린다. 저장하지 않는다
- 실행: click "button:has(.lucide-plus)"
- 실행: wait ".uic-modal[data-uic-modal-open] input#ipv4Prefix"
- 실행: click ".uic-modal[data-uic-modal-open] #targetType"
- 실행: wait "[role=option]"
- 실행: wait 1000
