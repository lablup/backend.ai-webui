# 실행 환경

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

## 이미지 목록
- 경로: /admin/dashboard
- 하는 동작: 사이드바에서 실행 환경 메뉴를 누른다
- 기대 결과: 등록된 이미지 목록이 보인다
- 실행: click "a[href='/admin/environment']"
- 실행: wait "[data-testid=image-manage-apps-button]"
- 실행: wait 2000

## 이미지 설치 버튼
- 경로: /admin/environment
- 하는 동작: 이미지 설치 버튼을 확인한다
- 기대 결과: v2 는 이미지 설치가 없어 버튼이 비활성이다
- 실행: wait "button:has(.lucide-arrow-down-to-line)[aria-disabled=true], button:has(.lucide-arrow-down-to-line):disabled"
- 실행: wait 500

## 프로젝트로 좁히기
- 경로: /admin/environment
- 하는 동작: 프로젝트 선택을 연다
- 기대 결과: 고를 수 있는 프로젝트 목록이 보인다
- 실행: click "[data-testid=environment-project-select]"
- 실행: wait "[role=option]"
- 실행: wait 1000

## 이미지 자원 제한
- 경로: /admin/environment?step=limit
- 하는 동작: 행의 최소 이미지 리소스 제한 수정을 누른다
- 기대 결과: 최소 이미지 리소스 제한 수정 창이 열린다. 이 이미지는 정해진 제한이 없어 수정할 최소 자원이 없다는 안내와 닫기 버튼만 보인다
- 실행: click "button[aria-label='최소 이미지 리소스 제한 수정']"
- 실행: wait ".uic-modal[data-uic-modal-open] h3[data-variant=compact]"
- 실행: wait "text=수정할 최소 자원이 없습니다"
- 실행: wait ".uic-modal[data-uic-modal-open]:not(:has(button[data-variant=primary])) button[data-variant=secondary]"
- 실행: wait "text=닫기"
- 실행: wait 1000

## 이미지 앱 관리
- 경로: /admin/environment?step=apps
- 하는 동작: 행의 앱 관리를 누른다
- 기대 결과: 앱 관리 창이 열린다. 저장하지 않는다
- 실행: click "[data-testid=image-manage-apps-button]"
- 실행: wait ".uic-modal[data-uic-modal-open] button:has(.lucide-plus)"
- 실행: wait 1000

## 이미지 가져오기
- 경로: /admin/environment?step=import
- 하는 동작: 이미지 가져오기를 누른다
- 기대 결과: 이미지 경로를 넣는 창이 열린다. 가져오지 않는다
- 실행: click "button:has(.lucide-import)"
- 실행: wait ".uic-modal[data-uic-modal-open] textarea"
- 실행: wait 1000

## 자원 프리셋 탭
- 경로: /admin/environment?tab=preset
- 하는 동작: 자원 프리셋 탭을 연다
- 기대 결과: 프리셋 생성 버튼이 있는 목록이 보인다
- 실행: wait "button:has(.lucide-plus)"
- 실행: wait 2000

## 자원 프리셋 만들기 입력
- 경로: /admin/environment?tab=preset
- 하는 동작: 프리셋 생성을 누르고 이름, CPU, 메모리를 넣는다
- 기대 결과: 입력한 창이 보인다
- 실행: click "button:has(.lucide-plus)"
- 실행: fill ".uic-modal[data-uic-modal-open] input#name" "flow-environments-preset"
- 실행: fill ".uic-modal[data-uic-modal-open] input#resource_slots_cpu" "1"
- 실행: fill ".uic-modal[data-uic-modal-open] input#resource_slots_mem" "1"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-environments-preset']"
- 실행: wait 1000

## 자원 프리셋 생성
- 경로: /admin/environment?tab=preset
- 하는 동작: 생성을 누른다
- 기대 결과: 목록에 새 프리셋이 보인다
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-environments-preset']"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "tbody tr[aria-rowindex]"
- 실행: wait "text=flow-environments-preset"
- 실행: wait 2000

## 자원 프리셋 수정
- 경로: /admin/environment?tab=preset&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-environments-preset%22%7D%7D
- 하는 동작: 새 프리셋의 수정을 누른다
- 기대 결과: 저장된 이름과 값이 든 수정 창이 열린다
- 실행: wait "text=flow-environments-preset"
- 실행: click "[data-testid=bai-name-action-edit]"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value=flow-environments-preset]"
- 실행: wait 1000

## 자원 프리셋 수정 저장
- 경로: /admin/environment?tab=preset&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-environments-preset%22%7D%7D
- 하는 동작: CPU 를 1 올려 저장하고 수정 창을 다시 연다
- 기대 결과: 저장 알림이 보이고, 다시 연 창의 CPU 가 2 다
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-environments-preset']"
- 실행: click ".uic-modal[data-uic-modal-open] input#resource_slots_cpu"
- 실행: press "ArrowUp"
- 실행: press "Tab"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 2000
- 실행: click "[data-testid=bai-name-action-edit]"
- 실행: wait ".uic-modal[data-uic-modal-open] input#resource_slots_cpu[value='2']"
- 실행: wait 1000

## 자원 프리셋 삭제 확인
- 경로: /admin/environment?tab=preset&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-environments-preset%22%7D%7D&step=delete
- 하는 동작: 삭제를 누르고 프리셋 이름을 입력한다
- 기대 결과: 삭제 버튼이 활성화된 확인 창이 보인다
- 실행: wait "text=flow-environments-preset"
- 실행: click "[data-testid=bai-name-action-delete]"
- 실행: fill "input[name=confirmText]" "flow-environments-preset"
- 실행: wait "button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait 1000

## 자원 프리셋 삭제
- 경로: /admin/environment?tab=preset&filter=%7B%22name%22%3A%7B%22contains%22%3A%22flow-environments-preset%22%7D%7D&step=delete
- 하는 동작: 삭제를 누른다
- 기대 결과: 삭제 알림이 보이고 목록에서 사라진다
- 실행: click "button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait "body:not(:has(tbody [data-testid=bai-name-action-delete]))"
- 실행: wait 2000

## 레지스트리 탭
- 경로: /admin/environment?tab=registry
- 하는 동작: 레지스트리 탭을 연다
- 기대 결과: 레지스트리 목록과 서버, 네임스페이스 추가 버튼이 보인다
- 실행: wait "[data-testid=bai-name-action-server]"
- 실행: wait 2000

## 레지스트리 서버 추가
- 경로: /admin/environment?tab=registry
- 하는 동작: 서버 추가를 누르고 이름, 존재하지 않는 주소, 유형을 넣는다. 자격 증명은 넣지 않는다
- 기대 결과: 입력한 창이 보인다
- 실행: click "button:has(.lucide-plus)[data-variant=secondary]"
- 실행: fill ".uic-modal[data-uic-modal-open] input#registryName" "flow-environments-reg"
- 실행: fill ".uic-modal[data-uic-modal-open] input#url" "https://flow-environments.example.invalid"
- 실행: click ".uic-modal[data-uic-modal-open] #type"
- 실행: click "text=harbor2"
- 실행: wait ".uic-modal[data-uic-modal-open] input#url[value='https://flow-environments.example.invalid']"
- 실행: wait 1000

## 레지스트리 서버 저장
- 경로: /admin/environment?tab=registry
- 하는 동작: 추가를 누른다
- 기대 결과: 서버 추가 알림이 보인다
- 실행: wait ".uic-modal[data-uic-modal-open] input#registryName[value='flow-environments-reg']"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 2000

## 네임스페이스 추가
- 경로: /admin/environment?tab=registry&step=ns
- 하는 동작: 네임스페이스 추가를 눌러 새 서버를 고르고 네임스페이스를 넣는다
- 기대 결과: 입력한 창이 보인다
- 실행: wait "button:has(.lucide-plus)[data-variant=primary]"
- 실행: click "button:has(.lucide-plus)[data-variant=primary]"
- 실행: click ".uic-modal[data-uic-modal-open] #registryId"
- 실행: click "text=flow-environments-reg"
- 실행: fill ".uic-modal[data-uic-modal-open] input#namespace" "flow-environments-ns"
- 실행: wait ".uic-modal[data-uic-modal-open] input#namespace[value='flow-environments-ns']"
- 실행: wait 1000

## 네임스페이스 저장
- 경로: /admin/environment?tab=registry&step=ns
- 하는 동작: 추가를 누른다
- 기대 결과: 목록에 새 레지스트리와 네임스페이스가 보인다
- 실행: wait ".uic-modal[data-uic-modal-open] input#namespace[value='flow-environments-ns']"
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "text=flow-environments-ns"
- 실행: wait 2000

## 새 레지스트리만 보기
- 경로: /admin/environment?tab=registry&step=filter
- 하는 동작: 검색에 새 네임스페이스 이름을 넣는다
- 기대 결과: 새 네임스페이스 한 줄만 보인다
- 실행: wait "[data-testid=bai-name-action-server]"
- 실행: fill "input[role=combobox]" "flow-environments-ns"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "tbody:not(:has(tr[aria-rowindex] ~ tr[aria-rowindex])) [data-testid=bai-name-action-server]"
- 실행: wait "text=flow-environments-ns"

## 레지스트리 서버 수정
- 경로: /admin/environment?tab=registry&filter=%7B%22namespace%22%3A%7B%22iContains%22%3A%22flow-environments-ns%22%7D%7D
- 하는 동작: 서버 수정을 눌러 창을 연다
- 기대 결과: 저장된 이름이 든 수정 창이 열린다. 저장하지 않는다
- 실행: wait "text=flow-environments-ns"
- 실행: click "[data-testid=bai-name-action-server]"
- 실행: wait ".uic-modal[data-uic-modal-open] input#registryName[value=flow-environments-reg]"
- 실행: wait 1000

## 네임스페이스 삭제 확인
- 경로: /admin/environment?tab=registry&filter=%7B%22namespace%22%3A%7B%22iContains%22%3A%22flow-environments-ns%22%7D%7D
- 하는 동작: 창을 닫고 네임스페이스 삭제를 누른다
- 기대 결과: 확인 문구를 입력해야 하는 창이 열린다. 여기서는 취소한다
- 실행: press "Escape"
- 실행: wait 1000
- 실행: wait "text=flow-environments-ns"
- 실행: click "[data-testid=bai-name-action-delete]"
- 실행: wait "input[name=confirmText]"
- 실행: wait 1000

## 레지스트리 서버 삭제
- 경로: /admin/environment?tab=registry&filter=%7B%22namespace%22%3A%7B%22iContains%22%3A%22flow-environments-ns%22%7D%7D
- 하는 동작: 창을 닫고 서버 삭제를 눌러 서버 이름을 입력하고 삭제한다
- 기대 결과: 삭제 요청 알림이 보인다
- 실행: press "Escape"
- 실행: wait 1000
- 실행: wait "text=flow-environments-ns"
- 실행: click "[data-testid=bai-name-action-delete-server]"
- 실행: fill "input[name=confirmText]" "flow-environments-reg"
- 실행: click "button[data-variant=destructive]:not([aria-disabled=true])"
- 실행: wait ".astryx-toast[data-type=info]"
- 실행: wait 2000
