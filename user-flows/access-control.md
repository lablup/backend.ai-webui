# 접근 권한과 주소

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

## 사용자의 관리자 사용자 화면
- 경로: /admin/users
- 하는 동작: 주소를 직접 연다
- 기대 결과: 접근 권한이 없다는 안내와 첫 화면 이동 버튼이 보인다
- 실행: wait "#astryx-app-shell-main:not(:has(span[style*='wavy'])) button:has(.lucide-arrow-right)"
- 실행: wait 1500

## 사용자의 관리자 대시보드
- 경로: /admin/dashboard
- 하는 동작: 주소를 직접 연다
- 기대 결과: 접근 권한이 없다는 안내와 첫 화면 이동 버튼이 보인다
- 실행: wait "#astryx-app-shell-main:not(:has(span[style*='wavy'])) button:has(.lucide-arrow-right)"
- 실행: wait 1500

## 사용자의 프로젝트 설정 사용자 화면
- 경로: /project/default/admin/users
- 하는 동작: 주소를 직접 연다
- 기대 결과: 접근 권한이 없다는 안내와 첫 화면 이동 버튼이 보인다
- 실행: wait "#astryx-app-shell-main:not(:has(span[style*='wavy'])) button:has(.lucide-arrow-right)"
- 실행: wait 1500

## 없는 주소
- 경로: /flow-access-control-missing
- 하는 동작: 없는 주소를 연다
- 기대 결과: 페이지를 찾을 수 없다는 안내가 보인다
- 실행: wait "span[style*='wavy']"
- 실행: wait "button:has(.lucide-arrow-right)"
- 실행: wait 1500

## 프로젝트의 없는 주소
- 경로: /project/default/flow-missing
- 하는 동작: 없는 주소를 연다
- 기대 결과: 페이지를 찾을 수 없다는 안내가 보인다
- 실행: wait "span[style*='wavy']"
- 실행: wait "button:has(.lucide-arrow-right)"
- 실행: wait 1500

## 관리자의 없는 주소
- 경로: /admin/flow-missing
- 하는 동작: 없는 주소를 연다
- 기대 결과: 페이지를 찾을 수 없다는 안내가 보인다
- 실행: wait "span[style*='wavy']"
- 실행: wait "button:has(.lucide-arrow-right)"
- 실행: wait 1500

## 프로젝트 설정의 없는 주소
- 경로: /project/default/admin/flow-missing
- 하는 동작: 없는 주소를 연다
- 기대 결과: 페이지를 찾을 수 없다는 안내가 보인다
- 실행: wait "span[style*='wavy']"
- 실행: wait "button:has(.lucide-arrow-right)"
- 실행: wait 1500

## 없는 프로젝트
- 경로: /project/flow-no-project/dashboard
- 하는 동작: 없는 프로젝트의 주소를 연다
- 기대 결과: 프로젝트가 없거나 권한이 없다는 안내가 보인다
- 실행: wait "span[style*='wavy']"
- 실행: wait 2000

## 오류 화면 주소
- 경로: /error
- 하는 동작: /error 를 연다
- 기대 결과: 오류 안내가 보인다
- 실행: wait "button:has(.lucide-arrow-right)"

## 옛 세션 주소
- 경로: /session
- 하는 동작: 옛 주소 /session 를 연다
- 기대 결과: 현재 프로젝트의 세션 화면으로 이동한다
- 실행: wait "a[href='/project/default/session'][aria-current=page]"
- 실행: wait 2000

## 옛 데이터 주소
- 경로: /data
- 하는 동작: 옛 주소 /data 를 연다
- 기대 결과: 현재 프로젝트의 데이터 화면으로 이동한다
- 실행: wait "a[href='/project/default/data'][aria-current=page]"
- 실행: wait 2000

## 옛 시작 주소
- 경로: /start
- 하는 동작: 옛 주소 /start 를 연다
- 기대 결과: 대시보드 화면으로 이동한다
- 실행: wait "a[href='/project/default/dashboard'][aria-current=page]"
- 실행: wait 2000

## 옛 설정 주소
- 경로: /usersettings
- 하는 동작: 옛 주소 /usersettings 를 연다
- 기대 결과: 설정 창 화면으로 이동한다
- 실행: wait "[data-testid=user-settings-modal]"
- 실행: wait 2000

## 사용자 로그아웃
- 경로: /project/default/dashboard
- 하는 동작: 계정 메뉴에서 로그아웃한다
- 기대 결과: 로그인 화면으로 돌아간다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "[popover]:popover-open [role=menuitem]:has(.lucide-log-out)"
- 실행: wait "input[autocomplete=username]"
- 실행: wait 3000

## 프로젝트 관리자 로그인
- 경로: /?as=project_admin
- 하는 동작: 프로젝트 관리자로 로그인한다
- 기대 결과: 상단에 계정 이름이 보인다
- 실행: fill "input[autocomplete=username]" "${FLOW_PROJECT_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_PROJECT_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000

## 프로젝트 관리자의 관리자 사용자 화면
- 경로: /admin/users
- 하는 동작: 주소를 직접 연다
- 기대 결과: 접근 권한이 없다는 안내와 첫 화면 이동 버튼이 보인다
- 실행: wait "#astryx-app-shell-main:not(:has(span[style*='wavy'])) button:has(.lucide-arrow-right)"
- 실행: wait 1500

## 옛 관리 대시보드 주소
- 경로: /admin-dashboard
- 하는 동작: 옛 주소 /admin-dashboard 를 연다
- 기대 결과: 프로젝트 설정의 대시보드 화면으로 이동한다
- 실행: wait "a[href='/project/default/admin/dashboard'][aria-current=page]"
- 실행: wait 2000

## 옛 프로젝트 사용자 주소
- 경로: /project-admin-users
- 하는 동작: 옛 주소 /project-admin-users 를 연다
- 기대 결과: 프로젝트 설정의 사용자 화면으로 이동한다
- 실행: wait "a[href='/project/default/admin/users'][aria-current=page]"
- 실행: wait 2000

## 프로젝트 관리자 로그아웃
- 경로: /project/default/dashboard
- 하는 동작: 계정 메뉴에서 로그아웃한다
- 기대 결과: 로그인 화면으로 돌아간다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "[popover]:popover-open [role=menuitem]:has(.lucide-log-out)"
- 실행: wait "input[autocomplete=username]"
- 실행: wait 3000

## 도메인 관리자 로그인
- 경로: /?as=domain_admin
- 하는 동작: 도메인 관리자로 로그인한다
- 기대 결과: 상단에 계정 이름이 보인다
- 실행: fill "input[autocomplete=username]" "${FLOW_DOMAIN_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_DOMAIN_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000

## 도메인 관리자의 실행 환경 화면
- 경로: /admin/environment
- 하는 동작: 주소를 직접 연다
- 기대 결과: 접근 권한이 없다는 안내와 첫 화면 이동 버튼이 보인다
- 실행: wait "#astryx-app-shell-main:not(:has(span[style*='wavy'])) button:has(.lucide-arrow-right)"
- 실행: wait 1500

## 도메인 관리자의 관리 대시보드
- 경로: /admin/dashboard
- 하는 동작: 주소를 직접 연다
- 기대 결과: 접근 권한이 없다는 안내와 첫 화면 이동 버튼이 보인다
- 실행: wait "#astryx-app-shell-main:not(:has(span[style*='wavy'])) button:has(.lucide-arrow-right)"
- 실행: wait 1500

## 도메인 관리자의 프로젝트 설정
- 경로: /project/default/admin/users
- 하는 동작: 주소를 직접 연다
- 기대 결과: 접근 권한이 없다는 안내와 첫 화면 이동 버튼이 보인다
- 실행: wait "#astryx-app-shell-main:not(:has(span[style*='wavy'])) button:has(.lucide-arrow-right)"
- 실행: wait 1500

## 도메인 관리자의 관리자 첫 주소
- 경로: /admin
- 하는 동작: /admin 을 연다
- 기대 결과: 사용자 화면으로 이동한다
- 실행: wait "a[href='/admin/users'][aria-current=page]"
- 실행: wait 2000

## 도메인 관리자 로그아웃
- 경로: /admin/users
- 하는 동작: 계정 메뉴에서 로그아웃한다
- 기대 결과: 로그인 화면으로 돌아간다
- 실행: click "[data-testid=user-dropdown-button]"
- 실행: click "[popover]:popover-open [role=menuitem]:has(.lucide-log-out)"
- 실행: wait "input[autocomplete=username]"
- 실행: wait 3000

## 시스템 관리자 로그인
- 경로: /?as=admin
- 하는 동작: 시스템 관리자로 로그인한다
- 기대 결과: 상단에 계정 이름이 보인다
- 실행: fill "input[autocomplete=username]" "${FLOW_ADMIN_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_ADMIN_PASSWORD}"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000

## 옛 사용자 관리 주소
- 경로: /credential
- 하는 동작: 옛 주소 /credential 를 연다
- 기대 결과: 관리자의 사용자 화면으로 이동한다
- 실행: wait "a[href='/admin/users'][aria-current=page]"
- 실행: wait 2000

## 옛 실행 환경 주소
- 경로: /environment
- 하는 동작: 옛 주소 /environment 를 연다
- 기대 결과: 관리자의 실행 환경 화면으로 이동한다
- 실행: wait "a[href='/admin/environment'][aria-current=page]"
- 실행: wait 2000

## 옛 설정 관리 주소
- 경로: /settings
- 하는 동작: 옛 주소 /settings 를 연다
- 기대 결과: 시스템 설정 화면으로 이동한다
- 실행: wait "a[href='/admin/system-settings'][aria-current=page]"
- 실행: wait 2000
