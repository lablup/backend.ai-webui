# 스케줄러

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

## 자원 그룹 단계
- 경로: /admin/scheduler?tab=fair-share
- 하는 동작: 스케줄러의 Fair Share 탭 주소를 연다
- 기대 결과: Fair Share 의 자원 그룹 목록이 보인다
- 실행: wait "[data-testid=bai-name-action-settings]"
- 실행: wait 2000

## 자원 그룹 설정
- 경로: /admin/scheduler?tab=fair-share
- 하는 동작: 자원 그룹 default 를 검색해 설정을 누르고 CPU 가중치를 넣는다
- 기대 결과: 입력한 설정 창이 보인다. 저장하지 않는다
- 실행: fill "input[role=combobox]" "default"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: click "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex])) [data-testid=bai-name-action-settings]"
- 실행: fill ".uic-modal[data-uic-modal-open] input#resourceWeights_cpu" "2"
- 실행: wait ".uic-modal[data-uic-modal-open] input#resourceWeights_cpu[value='2']"
- 실행: wait 1000

## 도메인 단계
- 경로: /admin/scheduler?tab=fair-share&step=domain
- 하는 동작: 자원 그룹 default 를 검색해 누른다
- 기대 결과: 도메인 목록이 보인다
- 실행: fill "input[role=combobox]" "default"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: click "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex])) button.astryx-link"
- 실행: wait "table:has(th[data-column-key=domainName]) tbody tr[aria-rowindex]"
- 실행: wait 2000

## 도메인 가중치 설정
- 경로: /admin/scheduler?tab=fair-share&step=weight
- 하는 동작: 자원 그룹 default 를 고르고 도메인의 설정을 누른다
- 기대 결과: 가중치 설정 창이 열린다. 저장하지 않는다
- 실행: fill "input[role=combobox]" "default"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: click "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex])) button.astryx-link"
- 실행: wait "table:has(th[data-column-key=domainName]) tbody tr[aria-rowindex]"
- 실행: wait 2000
- 실행: click "tbody [data-testid=bai-name-action-settings]"
- 실행: wait ".uic-modal[data-uic-modal-open] input"
- 실행: wait 1000

## 프로젝트 단계
- 경로: /admin/scheduler?tab=fair-share&step=project
- 하는 동작: 자원 그룹 default 를 고르고 도메인을 누른다
- 기대 결과: 프로젝트 목록이 보인다
- 실행: fill "input[role=combobox]" "default"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: click "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex])) button.astryx-link"
- 실행: wait "table:has(th[data-column-key=domainName]) tbody tr[aria-rowindex]"
- 실행: wait 2000
- 실행: click "tbody tr[aria-rowindex] button.astryx-link"
- 실행: wait "table:has(th[data-column-key=projectName]) tbody tr[aria-rowindex]"
- 실행: wait 2000

## 사용자 단계
- 경로: /admin/scheduler?tab=fair-share&step=user
- 하는 동작: 자원 그룹 default, 도메인, 프로젝트를 차례로 누른다
- 기대 결과: 사용자 목록이 보인다
- 실행: fill "input[role=combobox]" "default"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: click "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex])) button.astryx-link"
- 실행: wait "table:has(th[data-column-key=domainName]) tbody tr[aria-rowindex]"
- 실행: wait 2000
- 실행: click "tbody tr[aria-rowindex] button.astryx-link"
- 실행: wait "table:has(th[data-column-key=projectName]) tbody tr[aria-rowindex]"
- 실행: wait 2000
- 실행: click "tbody tr[aria-rowindex] button.astryx-link"
- 실행: wait "table:has(th[data-column-key=email]) tbody tr[aria-rowindex]"
- 실행: wait 2000

## 사용량 그래프
- 경로: /admin/scheduler?tab=fair-share&step=usage
- 하는 동작: 사용자 단계에서 첫 행을 선택하고 사용량 그래프를 누른다
- 기대 결과: 선택한 사용자의 사용량 그래프 창이 열린다
- 실행: fill "input[role=combobox]" "default"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: click "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex])) button.astryx-link"
- 실행: wait "table:has(th[data-column-key=domainName]) tbody tr[aria-rowindex]"
- 실행: wait 2000
- 실행: click "tbody tr[aria-rowindex] button.astryx-link"
- 실행: wait "table:has(th[data-column-key=projectName]) tbody tr[aria-rowindex]"
- 실행: wait 2000
- 실행: click "tbody tr[aria-rowindex] button.astryx-link"
- 실행: wait "table:has(th[data-column-key=email]) tbody tr[aria-rowindex]"
- 실행: wait 2000
- 실행: click "tbody input[type=checkbox]"
- 실행: click "button:has(.lucide-chart-no-axes-combined)"
- 실행: wait ".uic-modal[data-uic-modal-open] [role=dialog]"
- 실행: wait 3000

## 가중치 일괄 수정
- 경로: /admin/scheduler?tab=fair-share&step=bulk
- 하는 동작: 사용자 단계에서 첫 행을 선택하고 일괄 수정을 누른다
- 기대 결과: 선택한 항목의 가중치를 바꾸는 창이 열린다. 저장하지 않는다
- 실행: fill "input[role=combobox]" "default"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: click "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex])) button.astryx-link"
- 실행: wait "table:has(th[data-column-key=domainName]) tbody tr[aria-rowindex]"
- 실행: wait 2000
- 실행: click "tbody tr[aria-rowindex] button.astryx-link"
- 실행: wait "table:has(th[data-column-key=projectName]) tbody tr[aria-rowindex]"
- 실행: wait 2000
- 실행: click "tbody tr[aria-rowindex] button.astryx-link"
- 실행: wait "table:has(th[data-column-key=email]) tbody tr[aria-rowindex]"
- 실행: wait 2000
- 실행: click "tbody input[type=checkbox]"
- 실행: click "button:has(.lucide-square-pen)"
- 실행: wait ".uic-modal[data-uic-modal-open] input"
- 실행: wait 1000
