# 사용 흐름

WebUI v2 의 사용자 시나리오 목차와 화면 캡처 도구(`hejo preview flow run`)가 읽는 흐름 파일이다.
흐름 파일은 `user-flows/<흐름>.md` 하나에 하나다.

## 시나리오 목차

기준은 `react/src/routes.tsx`, 메뉴 정의(`react/src/hooks/useWebUIMenuItems.tsx`), `e2e/`, `e2e-agent/` 다.
"흐름 파일" 은 그 시나리오를 맡는 파일이며, 아직 없는 파일도 적는다.
경로의 `:projectName` 은 로컬 스택에서 `default` 다.

### 공통 (로그인 전, 외부 진입)

| 시나리오 | 경로 | 흐름 파일 |
|---|---|---|
| 서버 주소 입력, 로그인, 로그인 실패, 로그아웃 | `/` | `login.md` |
| 만료된 비밀번호 변경, 동시 로그인 확인, 저장한 서버 주소 목록, 잘못된 `sToken` | `/`, `/?sToken=` | `login.md` |
| 유효한 `sToken` 으로 로그인, TOTP 등록과 입력(스택에 토큰 발급 인증기와 2차 인증 설정이 없어 만들지 못한다) | `/`, `/?sToken=` | `external-entry.md` |
| 로그인 거부와 장애 안내: 비활성 계정, 이메일 미인증, 모니터 역할, 허용되지 않은 IP, 반복 실패 차단, 지원하지 않는 Manager 버전, 서버 연결 실패, 계정 정보 읽기 실패, 외부 인증 실패(각각 전용 계정 상태나 서버 구성이 필요해 흐름으로 만들지 않는다) | `/` | `login.md` |
| 다른 탭에서 계정이 바뀐 경우(실행기가 탭 하나만 써서 만들지 못한다) | `/` | `login.md` |
| `config.toml` 의 메뉴 차단과 비활성 목록 | 모든 화면 | `access-control.md` |
| 비밀번호 변경 링크, 이메일 인증 링크(v2 에서 사용할 수 없음) | `/change-password`, `/verify-email` | `login.md` |
| 외부 인증 로그인, CLI 로그인 승인 | `/interactive-login`, `/cli-login` | `external-entry.md` |
| 토큰으로 앱 실행(교육용 실행기, 앱 실행기) | `/edu-applauncher`, `/applauncher` | `external-entry.md` |
| 없는 주소, 오류 화면 | `/*`, `/error`, `/project/:projectName/*`, `/admin/*`, `/project/:projectName/admin/*` | `access-control.md` |
| 권한 없는 역할이 관리자 화면에 접근 | `/admin/users`, `/project/:projectName/admin/users` | `access-control.md` |

### 사용자

| 시나리오 | 메뉴 키 | 경로 | 흐름 파일 |
|---|---|---|---|
| 개인 설정: 화면 모드, 알림, 언어, SSH 키페어, 쉘 스크립트, 실험 기능 | - | `?settings=general` | `settings.md` |
| 요청 로그, 로그인 세션, 로그인 기록 | - | `?settings=logs`, `?settings=login-sessions`, `?settings=login-history` | `settings.md` |
| 사용자 정보 변경(성명, 허용 IP) | - | 사용자 메뉴 | `settings.md` |
| 대시보드 보기, 패널 추가, 편집, 삭제, 보드 탭, 필터와 기간, 패널에서 상세 열기, 프로젝트 바꾸기 | `dashboard`, `start`, `summary` | `/project/:projectName`, `/project/:projectName/dashboard`, `/project/:projectName/start` | `dashboard.md` |
| 대시보드 시작 카드: 최근 기록으로 세션 시작, 배치 세션, 인터랙티브 세션, 폴더 생성, 배포 시작, URL 에서 가져오기 | - | `/project/:projectName/dashboard` | `dashboard.md` |
| URL 에서 가져오기 창(Notebook, GitHub, GitLab, 실험 기능을 켠 경우 Hugging Face). `?type=url&data=` 와 `/import`, `/github` 링크로도 열린다 | - | `/project/:projectName/dashboard?type=url&data=` | `dashboard.md` |
| 상단 바: 전역 검색, 알림, 도움말, 테마 전환, 다운로드, 소개, 약관, 세션 모니터, 도우미 | - | 모든 화면 | `header.md` |
| 세션 생성(대화형, 배치, 모델 정의, 입력 오류, 클러스터 모드, 의존 세션, 템플릿, 자원 프리셋과 정책 한도) | `session`, `job` | `/project/:projectName/session/start` | `session-create.md` |
| 세션 목록(종류, 상태, 검색), 상세(`?sessionDetail=`), 상태 배지, 스케줄 기록, 의존 세션, 자원 격자, 세션 모니터, 로그, 감사 로그, 종료, 앱과 터미널(v2 에서 비활성) | `session` | `/project/:projectName/session` | `session-list.md` |
| 데이터 폴더 목록(종류 탭, 필터), 생성(종류, 자동 마운트, 라벨), 공유, 초대 수락(`?invitation=`), 복제, 휴지통, 복원, 영구 삭제 | `data` | `/project/:projectName/data` | `folder.md` |
| 파일 탐색기(`?folder=`): 목록, 정보 패널, 폴더와 파일 생성, 올리기(끌어 놓기, 중복, 하위 폴더), 내려받기, 편집, 이름 변경, 삭제, 읽기 전용, 감사 로그 | `data` | `/project/:projectName/data` | `file-explorer.md` |
| 배포 목록, 생성, 상세, 리비전 추가(프리셋, 직접 설정, 시작 명령, 상태 확인, 추가 마운트), 복제본, 접근 토큰, 감사 로그, 삭제 | `deployments` | `/project/:projectName/deployments`, `/project/:projectName/deployments/:deploymentId` | `deployment.md` |
| 모델 스토어 검색과 정렬, 모델 카드 상세 창, 배포(프리셋 선택, 자동 배포) | `model-store` | `/project/:projectName/model-store` | `model-store.md` |
| 채팅, 파일 첨부, 창 여러 개와 입력 동기화, 파라미터, 대화 기록, 오류 | `chat` | `/project/:projectName/chat/:id?` | `chat.md` |
| 나의 실행 환경(커스텀 이미지) 목록과 삭제 | `my-environment` | `/project/:projectName/my-environment` | `my-environment.md` |
| 할당 기록, 세션 기록 | `statistics` | `/project/:projectName/statistics` | `statistics.md` |
| 에이전트 요약(기본 숨김) | `agent-summary` | `/project/:projectName/agent-summary` | `statistics.md` |
| AI 에이전트(실험 기능을 켠 경우) | `ai-agent` | `/project/:projectName/ai-agent` | `ai-agent.md` |
| 파이프라인(FastTrack 주소를 설정한 경우 외부 링크) | `pipeline` | 외부 | `header.md` |

### 도메인 관리자

사용자 화면은 일반 사용자와 같고, 콘솔 전환 뒤 사용자와 세션 두 메뉴만 보인다. 로그인 세션 탭과 대기 세션 탭은 숨겨진다.

| 시나리오 | 메뉴 키 | 경로 | 흐름 파일 |
|---|---|---|---|
| 관리자 콘솔 전환 | - | 사용자 메뉴 | `domain-admin.md` |
| 자기 도메인의 사용자 관리(로그인 세션 탭 없음) | `credential` | `/admin/users` | `domain-admin.md` |
| 자기 도메인의 세션 보기(대기 세션 탭, 자원 정책 선택 없음) | `admin-session` | `/admin/session` | `domain-admin.md` |

### 프로젝트 관리자

| 시나리오 | 메뉴 키 | 경로 | 흐름 파일 |
|---|---|---|---|
| 프로젝트 설정 진입, 프로젝트 대시보드와 패널 | `admin-dashboard` | `/project/:projectName/admin`, `/project/:projectName/admin/dashboard` | `project-dashboard.md` |
| 프로젝트 멤버 목록, 추가, 제거, 역할 | `project-admin-users` | `/project/:projectName/admin/users` | `project-members.md` |
| 프로젝트의 세션 보기와 종료 | `project-admin-session` | `/project/:projectName/admin/session` | `project-sessions.md` |
| 프로젝트의 배포 보기와 관리 | `project-admin-deployments` | `/project/:projectName/admin/deployments`, `/project/:projectName/admin/deployments/:deploymentId` | `project-deployments.md` |
| 프로젝트 화면의 채팅 | `admin-chat` | `/project/:projectName/admin/chat/:id?` | `chat.md` |

### 시스템 관리자

| 시나리오 | 메뉴 키 | 경로 | 흐름 파일 |
|---|---|---|---|
| 관리자 대시보드와 패널(통계, 실패 로그인, 감사 로그 등), 처음 접속 안내, 콘솔 전환 | `admin-dashboard` | `/admin`, `/admin/dashboard` | `admin-dashboard.md` |
| 사용자 생성(일괄, CSV), 상세, 수정, 허용 IP, 프로젝트 소속, 로그인 차단 해제, 비활성, 영구 삭제, 로그인 세션 탭 | `credential` | `/admin/users` | `users.md` |
| 프로젝트 생성, 수정, 활성과 비활성 목록, 삭제, 멤버 | `project` | `/admin/project` | `projects.md` |
| 전체 데이터 폴더 관리, 폴더 생성 | `admin-data` | `/admin/data` | `admin-data.md` |
| 전체 세션, 대기 세션 | `admin-session` | `/admin/session` | `admin-sessions.md` |
| 전체 배포 관리 | `admin-deployments` | `/admin/deployments`, `/admin/deployments/:deploymentId` | `admin-deployments.md` |
| 모델 카드 관리 | `admin-deployments` | `/admin/deployments` | `model-card.md` |
| 배포 프리셋 생성, 수정 | `admin-deployments` | `/admin/deployments/deployment-presets/new`, `/admin/deployments/deployment-presets/:presetId/edit` | `deployment-presets.md` |
| Prometheus 프리셋, 런타임 변형 프리셋 | `admin-deployments` | `/admin/deployments` | `runtime-presets.md` |
| 관리자 채팅 | `admin-chat` | `/admin/chat/:id?` | `chat.md` |
| 이미지, 자원 프리셋, 컨테이너 레지스트리 | `environment` | `/admin/environment` | `environments.md` |
| 아티팩트 저장소와 상세(`enableReservoir` 를 켠 경우) | `reservoir` | `/admin/reservoir`, `/admin/reservoir/:artifactId` | `reservoir.md` |
| 공정 분배 스케줄러 | `scheduler` | `/admin/scheduler` | `scheduler.md` |
| 자원 정책 탭, 스토리지 정책 탭 | `resource-policy` | `/admin/resource-policy` | `resource-policy.md` |
| 에이전트(상태 탭, 상세), 저장소 프록시, 리소스 그룹(상세) | `agent` | `/admin/agent` | `resources.md` |
| 유지보수, 보존 정책, 클라이언트 IP 가리기 | `maintenance` | `/admin/maintenance` | `maintenance.md` |
| 진단(CSP, 저장소, 엔드포인트, 설정, 앱 설정 절) | `diagnostics` | `/admin/diagnostics` | `diagnostics.md` |
| 역할 탭(상세 창, 권한, 할당), 권한 프리셋 탭 | `rbac` | `/admin/rbac` | `rbac.md` |
| 브랜딩, 테마 | `branding` | `/admin/branding` | `branding.md` |
| 시스템 설정, 구성, JSON 편집 | `system-settings`, `settings` | `/admin/system-settings`, `/admin/settings` | `system-settings.md` |
| 시스템 정보 | `information` | `/admin/information` | `information.md` |
| 플러그인이 추가한 메뉴(플러그인을 설치한 경우) | - | 플러그인 경로 | `information.md` |

### redirect 전용 경로

화면이 따로 없고 다른 경로로 옮긴다. `access-control.md` 가 대표 경로를 확인한다.
`/usersettings` 는 모든 역할에서 개인 설정 창을 연다. `/admin-dashboard`, `/admin-chat` 은 시스템 관리자가 아니면 프로젝트 관리자 화면으로 간다.
`/import`, `/github` 의 `?type=url&data=` 는 가져오기 창을 연다.

| 옛 경로 | 옮겨 가는 화면 |
|---|---|
| `/start`, `/dashboard`, `/summary`, `/session`, `/session/start`, `/job`, `/deployments`, `/deployments/:deploymentId`, `/serving`, `/serving/:serviceId`, `/service`, `/service/:endpointId`, `/model-store`, `/chat/:id?`, `/data`, `/my-environment`, `/agent-summary`, `/statistics`, `/ai-agent`, `/import`, `/github` | 현재 프로젝트의 사용자 화면 |
| `/project-admin-session`, `/project-admin-users`, `/project-admin-deployments`, `/project-admin-deployments/:deploymentId` | 프로젝트 관리자 화면 |
| `/admin-session`, `/admin-deployments`, `/admin-deployments/deployment-presets/new`, `/admin-deployments/deployment-presets/:presetId/edit`, `/admin-deployments/:deploymentId`, `/admin-serving`, `/admin-serving/:serviceId`, `/admin-data`, `/admin-dashboard`, `/admin-chat`, `/credential`, `/environment`, `/resource-policy`, `/reservoir`, `/reservoir/:artifactId`, `/scheduler`, `/agent`, `/project`, `/settings`, `/maintenance`, `/diagnostics`, `/rbac`, `/branding`, `/information`, `/storage-settings/:hostname` | 관리자 화면 |
| `/usersettings` | 현재 화면의 개인 설정 창 |
| `/admin/settings` | `/admin/system-settings?tab=configurations` |
| `/app/index.html`, `/build/electron-app/app/index.html` | 첫 화면 |

### 화면이 없는 경로

| 경로 | 내용 |
|---|---|
| `/logs` | 그릴 화면이 없다 |
| `/project/:projectName/stylex-probe` | 개발 확인용 |

### v2 에서 막히거나 제한된 화면

단계는 두고 막힌 화면이 캡처되게 한다.

- 세션의 앱 실행, 터미널, SFTP 버튼은 비활성이고 컨테이너 로그 본문은 비어 있다
- `/change-password`, `/verify-email` 은 사용할 수 없는 페이지다. 비밀번호 찾기 링크, TOTP, 본인 비밀번호 변경은 없다
- 저장소의 사용량, 용량, 할당량, 이미지 설치, HuggingFace 레지스트리 설정, 키페어 관리는 없다
- 프로젝트에 공유한 폴더는 목록에 나오지 않는다. 배포의 공개 여부는 만든 뒤 바꿀 수 없다

## 흐름 작성 규칙

### 파일과 단계

- 관심사 하나에 흐름 하나다. 파일 이름은 `[a-z0-9][a-z0-9-]*.md` 다
- 제목(`#`)은 하나, 단계(`##`)는 100개 이하다
- 단계 이름은 한글 명사구(예: `로그인 세션`)이고 파일 안에서 겹치지 않는다. 실행 사이의 비교 기준이므로 뜻이 같으면 바꾸지 않는다
- 필드는 `경로`, `하는 동작`, `기대 결과`, `실행` 이다. 명령은 `click`, `fill`, `press`, `wait` 다
- `경로` 가 지금 주소(경로와 쿼리)와 같으면 화면 상태를 유지하고, 다르면 새로 연다. 모달이나 입력 중인 상태를 잇는 단계는 지금 주소를 그대로 적는다
- 흐름마다 새 브라우저로 시작하므로 로그인 단계부터 둔다
- `fill` 은 빈 칸에만 한다. 지금 실행기는 React 입력 칸의 값을 지우지 못하고 뒤에 이어 쓰므로, 값이 남은 칸은 `경로` 를 바꿔 새로 연 화면에서 채운다
- 명령이 실패하면 그 단계의 남은 명령을 건너뛰고 멈춘 화면을 캡처한 뒤 다음 단계로 간다
- 모든 단계는 기대 결과를 보여 주는 요소를 `wait` 한다. `wait <ms>` 만으로 끝내지 않는다. 화면이 그려질 시간이 필요하면 요소 `wait` 뒤에 `wait <ms>` 를 더한다

### 선택자

- `data-testid`, `autocomplete`, `role` 같은 CSS 선택자를 먼저 쓴다. `text=` 는 브라우저의 언어에 따라 달라진다
- 파일 올리기 명령이 없으므로 올리기는 올리기 창까지만 간다

### 환경 변수

`${이름}` 은 `fill` 의 값에서만 바뀐다. `click` 선택자에서는 바뀌지 않는다.

| 이름 | 값 |
|---|---|
| `SERVER` | `--api-server` 로 넘긴 주소 |
| `FLOW_USER_EMAIL`, `FLOW_USER_PASSWORD` | 일반 사용자 |
| `FLOW_PROJECT_ADMIN_EMAIL`, `FLOW_PROJECT_ADMIN_PASSWORD` | 프로젝트 관리자 |
| `FLOW_ADMIN_EMAIL`, `FLOW_ADMIN_PASSWORD` | 시스템 관리자 |
| `FLOW_DOMAIN_ADMIN_EMAIL`, `FLOW_DOMAIN_ADMIN_PASSWORD` | 도메인 관리자 |
| `FLOW_EXPIRED_EMAIL`, `FLOW_EXPIRED_PASSWORD` | 비밀번호를 바꿔야 하는 사용자 |
| `FLOW_LIMITED_EMAIL`, `FLOW_LIMITED_PASSWORD` | 동시 로그인이 1개인 사용자 |

### 데이터 준비와 정리

- 흐름이 만드는 자원의 이름은 `flow-<흐름>-<대상>` 고정값이다(예: `flow-folder-data`). 선택자에도 같은 값을 그대로 적는다
- 만든 자원은 같은 흐름의 마지막 단계에서 지운다
- 앞 실행이 중간에 실패해 자원이 남은 경우 다음 실행 전에 화면이나 API 로 지운다
- 흐름은 다른 흐름이 만든 자원에 기대지 않는다
- 서버 전체 설정과 `default` 자원 정책은 바꾸지 않는다

### 비밀 값

- 비밀번호는 비밀번호 칸에만 `fill` 한다
- 키, 토큰, 비밀 값이 그대로 보이는 화면은 열지 않는다. 캡처는 hejo 에 올라간다

## 로컬 v2 서버로 실행

v2 Manager 는 CORS 헤더를 보내지 않으므로, WebUI 개발 서버가 `/api` 를 Manager 로 넘기고 API 서버 주소로 WebUI 주소를 쓴다.

1. backend.ai `v2` 체크아웃에서 로컬 스택을 띄운다. 포트는 `BAI_*` 환경 변수로 정하고, `BAI_STORAGE_PROXY_ALLOWED_ORIGIN` 은 WebUI 주소다.

   ```bash
   export BAI_K8S_CLUSTER=webui-flows BAI_LOCAL_MANAGER_PORT=18740 BAI_LOCAL_DB_PORT=18741 \
     BAI_STORAGE_PROXY_PORT=18742 BAI_STORAGE_PROXY_CLIENT_PORT=18743 \
     BAI_STORAGE_PROXY_ALLOWED_ORIGIN=http://127.0.0.1:9481
   scripts/k8s-local-stack.sh up
   ```

2. WebUI 루트에서 `pnpm install` 후 `config.toml` 을 만든다. 서버 주소를 비워야 로그인 화면이 주소를 묻는다.

   ```toml
   [general]
   apiEndpoint = ""
   connectionMode = "SESSION"
   ```

3. 프록시를 더한 Vite 설정을 `react/node_modules/.cache/user-flows/vite.config.ts` 에 둔다.

   ```ts
   import type { ConfigEnv, UserConfig } from 'vite';
   import base from '../../../vite.config';

   export default async (env: ConfigEnv): Promise<UserConfig> => {
     const config = await (typeof base === 'function' ? base(env) : base);
     return {
       ...config,
       server: { ...config.server, proxy: { '/api': 'http://127.0.0.1:18740' } },
     };
   };
   ```

4. `react/` 에서 개발 서버를 띄운다.

   ```bash
   PORT=9481 VITE_DEV_CSP=off VITE_DEV_REVIEW_OVERLAY=0 pnpm exec vite \
     --config node_modules/.cache/user-flows/vite.config.ts --host 127.0.0.1 --port 9481 --strictPort
   ```

5. 위 환경 변수 표의 `FLOW_*` 를 설정하고 계정을 만든다(`curl`, `jq` 필요). 시스템 관리자는 스택이 만든 계정을 쓴다. `FLOW_ADMIN_EMAIL`, `FLOW_ADMIN_PASSWORD` 의 값은 backend.ai 의 `scripts/k8s-local-stack.sh` 에서 `username: "admin"` 사용자를 만드는 `POST /users` 요청(이메일은 `user_email` 변수, 비밀번호는 그 요청의 `password`)에 있다.
   이 스크립트는 관리자의 화면 안내 닫음 기록도 지우고 `flow-one-login` 정책의 로그인 세션 하나를 남긴다. `login` 흐름을 실행하기 전에 매번 실행한다.

   ```bash
   user-flows/setup-local.sh
   ```

6. 흐름을 실행한다. `--url` 과 `--api-server` 는 모두 WebUI 주소다.

   ```bash
   hejo preview flow run . --app backend.ai-webui --main --url http://127.0.0.1:9481 \
     --commit "$(git rev-parse HEAD)" --api-server http://127.0.0.1:9481 --flow login --flow settings
   ```

## 알려진 제약

- 로컬 스택의 일반 사용자는 이미지 권한이 없어 세션을 만들지 못한다(스택 스크립트의 설명이며 흐름으로 확인하지 않았다)
