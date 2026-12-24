# Architecture overview

이 문서는 현행 ADR(Architecture Decision Record)의 색인이다. 진본은 각 ADR 파일(`docs/adr/`)이며,
이 표는 새 해석을 더하지 않는다. `main`에 착지한 ADR은 발효된 결정이고, 코드는 그 결정을 따른다.
이 문서는 `ARCHITECTURE.md`의 한국어 번역이다. 두 문서가 다르면 영어 문서가 맞고, 이 문서를 고친다(ADR 0018).

## ADR 목록

<!-- prettier-ignore -->
| ADR | 무엇을 정하는가 |
| --- | --- |
| [0001 — Explicit project prop contract for leaf components](adr/0001-explicit-project-prop-contract.ko.md) | leaf component는 현재 project를 필수 prop `project`로 받는다. page만 ambient 값을 읽고, ESLint가 `/admin/*` route에서 `useCurrentProjectValue` import를 막는다. |
| [0002 — Pin set link grammar and a single codec](adr/0002-pin-set-link-grammar-and-single-codec.ko.md) | review overlay의 pin 여러 개는 `#bai=v3` part를 `&`로 이어 붙인 링크 하나로 나르고, overlay의 codec 하나만 이를 읽으며 `pnpm run review-pins`가 그 codec을 노출한다. |
| [0003 — Committed search index artifact](adr/0003-committed-search-index-artifact.ko.md) | global search palette의 index `react/src/generated/searchIndex.json`은 source에서 생성해 commit한다. 어긋남과 conflict는 손으로 고치지 않고 다시 생성해 해결한다. |
| [0004 — Walkthrough stops in the v3 anchor](adr/0004-walkthrough-stops-in-the-v3-anchor.ko.md) | walkthrough의 Stop은 v3 pin anchor에 더한 선택 field 묶음이고 version은 올리지 않는다. PR 하나는 `bai-walkthrough` comment 하나에 stop을 20개까지 싣는다. |
| [0005 — Container image meta row](adr/0005-container-image-meta-row.ko.md) | container image 하나의 정체는 image node의 schema에 맞는 BUI component(`BAIImageNodeSimpleTagV2` 또는 `BAIImageNodeSimpleTag`)가 그리고, tag chip은 `imageNodeTagFacts`만 정한다. |
| [0006 — Version-gated field pairs across manager versions](adr/0006-version-gated-field-pairs-across-manager-versions.ko.md) | `data/schema.graphql`은 supergraph 사본 하나로 둔다. manager version이 다른 field는 `@since`와 `@deprecatedSince`를 붙여 한 document에 함께 두고, `graphql-transformer.ts`가 연결된 manager에 없는 쪽을 지운다. feature flag 규칙은 ADR 0010이 대체한다. |
| [0007 — Badge for live values and Token for settled values](adr/0007-badge-for-live-values-and-token-for-settled-values.ko.md) | system이 스스로 바꾸는 값의 chip은 Astryx `Badge`, 사용자가 고칠 때만 바뀌는 값·분류 label·기록된 결과의 chip은 `Token`이다. chip component 이름은 그에 따라 `*Badge`나 `*Token`으로 끝난다. |
| [0008 — Host-agnostic review overlay client](adr/0008-host-agnostic-review-overlay-client.ko.md) | review overlay client가 dev server에서만 얻던 것은 모두 host가 `bootOverlay`로 답하는 option이고, Chrome extension은 `client/*.ts`를 byte 단위로 그대로 vendoring한다. |
| [0009 — @lablup/ui-common as the single entry point to Astryx](adr/0009-ui-common-as-the-single-entry-point-to-astryx.ko.md) | `react/`와 BUI는 Astryx를 `@lablup/ui-common` subpath로만 import하고, ESLint가 `@astryxdesign/*` import를 막는다. form control 규칙은 ADR 0014가 대체한다. |
| [0010 — Component-level manager version gates](adr/0010-component-level-manager-version-gates.ko.md) | 지원하는 manager 기준선은 LTS line 전체다. 그 이하에서 들어온 기능의 gate는 지우고, 더 새로운 기능은 쓰는 곳에서 `baiClient.isManagerVersionCompatibleWith('<version>')`로 가른다. 일부는 ADR 0011과 ADR 0052가 대체한다. |
| [0011 — Manager compatibility policy in the team dev catalog](adr/0011-manager-compatibility-policy-in-the-team-dev-catalog.ko.md) | webui branch가 지원하는 manager 하한 line은 team dev catalog의 `policy.webui.branches[<branch>].min_manager_line`이 선언하고, `pnpm run dev-env compat`이 그 이하의 version gate를 보고한다. 한 부분은 ADR 0052가 대체한다. |
| [0012 — Scoped search fields in place of admin fields](adr/0012-scoped-search-fields-in-place-of-admin-fields.ko.md) | admin 화면은 짝이 되는 `admin*` field 대신 entity마다 하나인 `scoped*` field를 `scope` input 하나(현재 domain)로 읽는다. domain에 묶이지 않은 entity를 관리하는 화면과 superadmin audit log는 `admin*`을 유지한다. `scoped*`를 읽는 화면은 manager 26.9.0a4 이상이 필요하다. |
| [0013 — Source export condition for backend.ai-ui](adr/0013-source-export-condition-for-backend-ai-ui.ko.md) | `react/`가 `backend.ai-ui`를 source로 읽는 방법은 BUI `package.json`의 `exports`에 있는 custom condition `@backend.ai/source` 하나뿐이며, `paths`나 `resolve.alias` 항목은 두지 않는다. |
| [0014 — BAI names for ui-common form controls](adr/0014-bai-names-for-ui-common-form-controls.ko.md) | `react/`는 ui-common의 Form.Item-aware form control을 `backend.ai-ui`의 `BAI<X>` re-export로 import하고, ESLint가 ui-common subpath에서 가져오는 것을 막는다. `BAISelector` 부분은 ADR 0017이 대체한다. |
| [0015 — Risk-tiered review policy in REVIEW.md](adr/0015-risk-tiered-review-policy-in-review-md.ko.md) | PR review 정책과 risk tier 목록은 root의 `REVIEW.md`에 있고, `fw:pr-ready-gate`가 tier에 따라 review effort와 권장 승인 수를 정한다. |
| [0016 — Rule module for the resource allocation form](adr/0016-rule-module-for-the-resource-allocation-form.ko.md) | session launcher의 resource allocation에서 field 사이의 규칙은 `resourceAllocationRules.ts`의 함수 `applyRule` 하나에 있고, 이 함수는 derive, apply, invalidate일 때만 값을 바꾼다. |
| [0017 — Single select for client-held option lists](adr/0017-single-select-for-client-held-option-lists.ko.md) | client가 이미 가진 option 목록에서 고르는 control은 `backend.ai-ui`의 `BAISelect` 하나뿐이고, `BAISelector`는 없앤다. |
| [0018 — ADRs as the only design record](adr/0018-adrs-as-the-only-design-record.ko.md) | `docs/adr/`은 이 저장소의 유일한 설계 기록이다. 영어로 쓰고 한국어 `.ko.md` 짝을 두며 `scripts/check-adr-pairs.mjs`가 그 짝을 검사한다. |
| [0019 — Ant Design removal and its replacements](adr/0019-ant-design-removal-and-its-replacements.ko.md) | `antd`, `antd-style`, `@ant-design/icons`, `ahooks`, `@lobehub/*`는 `react/`와 BUI의 dependency가 아니다(직접이든 transitive든). 각각 대체물이 하나씩 있다. |
| [0020 — Container-driven grids and one breakpoint hook](adr/0020-container-driven-grids-and-one-breakpoint-hook.ko.md) | 열 수가 바뀌는 grid는 `Grid columns={{ minWidth, max }}`로 container를 따르고, viewport 폭에 따라 갈라지는 code는 Astryx `useMediaQuery`가 아니라 `useBAIBreakpoint()`를 부른다. |
| [0021 — Per-tab URL state for multi-tab pages](adr/0021-per-tab-url-state-for-multi-tab-pages.ko.md) | page 수준의 tab 묶음은 활성 tab을 search param `tab`에 두고, URL에는 활성 tab의 목록 상태만 둔다. tab이 Relay 목록을 읽는 page는 그 query들을 소유하고 tab click에서 시작한다. |
| [0022 — sToken login boundary for token URL entry points](adr/0022-stoken-login-boundary-for-token-url-entry-points.ko.md) | URL sToken을 받는 모든 route는 `STokenLoginBoundary`로 login하며, 이 boundary는 login이 성공한 뒤에만 `children`을 render한다. Suspense 항목은 ADR 0051이 고치고, launcher route 부분은 ADR 0057이 대체한다. |
| [0023 — Multi-version docs site from source archive branches](adr/0023-multi-version-docs-site-from-source-archive-branches.ko.md) | 사용자 매뉴얼은 `webui.docs.backend.ai`의 AWS Amplify app 하나이고 각 version은 `/<minor>/<lang>/…` 아래에 있다. `main`의 toolkit이 orphan branch `docs-archive/<minor>`들에서 render한다. |
| [0024 — Per-page placement by usage count](adr/0024-per-page-placement-by-usage-count.ko.md) | page 세 곳 이하가 쓰고 page 밖의 공용 code가 import하지 않는 module은 `react/src/pages/<Name>Page/` 아래 page folder에 두고, 그 밖의 module은 공용으로 둔다. |
| [0025 — WebMCP tool surface](adr/0025-webmcp-tool-surface.ko.md) | WebUI는 WebMCP tool을 browser의 `document.modelContext.registerTool`로만 등록한다. tool 이름은 `bai_*`이고, 읽기·이동·form 채우기만 한다. ADR 0041이 WebUI Assistant의 page registry를 두 번째 등록 대상으로 더한다. |
| [0026 — Dashboard boards in manager app config](adr/0026-dashboard-boards-in-manager-app-config.ko.md) | 사용자의 dashboard board는 page별로 `userConfig.dashboard`에 저장하고 `useDashboardBoards`만 쓴다. 기본 board는 domain의 `dashboardTemplates`에서 온다. app config hook과 write의 기준은 ADR 0033이 대체한다. |
| [0027 — Dashboard refresh bar and per-card settings](adr/0027-dashboard-filter-bar.ko.md) | dashboard page가 card가 읽는 범위를 정하고, `RefreshScheduler` 하나로 다시 읽는 때를 정한다. resource group과 기간은 card별 설정이고, 보는 사람이 읽을 수 없는 card는 숨긴다. |
| [0028 — WebUI settings in the app config settings key](adr/0028-webui-settings-in-the-app-config-settings-key.ko.md) | `config.toml`에만 있던 WebUI 설정 52개를 manager의 app config document의 `settings` key 아래에 저장하고, document의 값이 code default를 덮어쓴다. `config.toml`은 이 설정들을 더는 갖지 않는다. write hook과 저장 흐름은 ADR 0033과 ADR 0034가 대체한다. |
| [0029 — User manual images in Git LFS](adr/0029-user-manual-images-in-git-lfs.ko.md) | 매뉴얼의 image는 Git LFS에 저장하고 기본 clone에서는 pointer file로 남는다. docs를 쓰는 모든 곳은 먼저 `pull-docs-images.sh`를 실행한다. |
| [0030 — Dev-only tools as Vite plugin packages](adr/0030-dev-only-tools-as-vite-plugin-packages.ko.md) | 개발자 전용 도구는 `packages/` 아래 자기 private package에 있고 `apply: 'serve'`인 Vite plugin으로만 app에 닿으므로, production build에는 그 code로 가는 경로가 없다. editor 부분은 ADR 0050이 대체한다. |
| [0031 — Visual regression tests for backend.ai-ui stories](adr/0031-visual-regression-tests-for-backend-ai-ui-stories.ko.md) | BUI의 모든 Storybook story는 Vitest browser mode에서 commit된 screenshot과 비교한다. baseline은 고정된 Playwright container에서만 만들고 Git LFS에 저장한다. |
| [0033 — App config hooks](adr/0033-scoped-and-merged-app-config-hooks.ko.md) | sign-in이 병합된 `myAppConfigs`를 atom `myAppConfigState`에 읽어 둔다. 화면은 `useMyAppConfig`로 읽고, admin page는 `useScopedAppConfig`로 scope 하나를 편집한다. |
| [0034 — System Settings changes applied without a reload](adr/0034-system-settings-changes-applied-without-a-reload.ko.md) | WebUI 설정은 `loginConfigState`에만 있고 `useEffectiveLoginConfig()`로 읽는다. System Settings는 row가 바뀔 때마다 optimistic하게 저장하며 reload하지 않는다. |
| [0035 — Personal settings in the user app config](adr/0035-personal-settings-in-the-user-app-config.ko.md) | 계정에 속하는 개인 설정은 `userConfig.settings` 아래에 저장하고 `isAccountUserSetting`이 그 목록이다. 나머지 `UserSettings` key는 localStorage에 남는다. |
| [0036 — Component unit test conventions](adr/0036-component-unit-test-conventions.ko.md) | component나 hook의 Vitest unit test는 모든 API·network 경계를 mock하고, 오용이 아니라 component가 하기로 한 동작을 검사한다. |
| [0037 — Supported browser range and the load block below it](adr/0037-supported-browser-range-and-load-block.ko.md) | WebUI는 Chrome 123+, Edge 123+, Safari 17.5+, Firefox 125+(Astryx Tier 2)를 지원하고, `manifest/app.js`가 그 밖의 browser를 loading splash에 머물게 한다. ADR 0038이 use-anyway 경로를 더한다. |
| [0038 — Use-anyway path past the unsupported-browser block](adr/0038-use-anyway-past-the-unsupported-browser-block.ko.md) | 미지원 browser 차단 화면에 "Use anyway" button을 두고, 수락은 `sessionStorage`에 tab session 동안 유지한다. |
| [0039 — PostHog analytics behind the domain app config](adr/0039-posthog-analytics-behind-the-domain-app-config.ko.md) | 모든 build는 PostHog analytics code를 lazy chunk로 싣고, sign-in한 domain의 `domainConfig.analytics`에 `posthogKey`와 `https:` `posthogHost`가 있을 때만 load한다. mount 위치는 ADR 0051이 고친다. |
| [0040 — Form store ownership: a ref by default](adr/0040-form-store-ownership.ko.md) | form은 기본으로 `<Form ref={formRef}>`로 접근한다. `Form.useForm()`은 `<Form>` 밖에서 render 중에 읽거나 입력이 잠깐의 unmount를 넘겨야 할 때만 남긴다. |
| [0041 — WebUI Assistant tool calls through the page's WebMCP tools](adr/0041-webui-assistant-calls-page-webmcp-tools.ko.md) | WebUI Assistant는 endpoint가 `tools`를 받으면 page의 WebMCP tool과 `search_manual`로 tool calling을 해서 답하고, 받지 않으면 prompt-only 경로로 돌아간다. `search_manual` 항목은 ADR 0045가 대체한다. |
| [0042 — Manager plugin settings through raw etcd with write-only secrets](adr/0042-manager-plugin-settings-through-raw-etcd-with-write-only-secrets.ko.md) | manager plugin의 설정(SSO provider의 설정)은 superadmin etcd config API로 편집하되 `helper/pluginEtcdConfig.ts`와 provider별 key-map module 하나만 거친다. secret은 write-only다. |
| [0043 — Theme family sync at sign-in](adr/0043-theme-family-sync-at-sign-in.ko.md) | sign-in 뒤 `AccountThemeFamilyGate`는 app 수준의 `WebUIThemeProvider`가 계정의 theme family를 render한 다음에야 shell을 render한다. |
| [0044 — One auto-mount per folder](adr/0044-one-auto-mount-per-folder.ko.md) | WebUI는 folder를 소유한 scope(`USER` 또는 `PROJECT`)에만 auto-mount를 설정하고, folder 하나에 auto-mount는 많아야 하나라고 본다. |
| [0045 — User manual read from the hosted docs site](adr/0045-user-manual-read-from-the-hosted-docs-site.ko.md) | WebUI build는 사용자 매뉴얼 사본을 싣지 않는다. WebUI Assistant는 docs site의 `search-index.json`과 `<slug>.md` page에서 매뉴얼을 읽는다. |
| [0046 — User manual screenshots stored as lossless WebP](adr/0046-user-manual-screenshots-stored-as-lossless-webp.ko.md) | 매뉴얼 screenshot은 lossless WebP이고 `images/<name>.webp`로 참조한다. capture는 `docs-toolkit accept:images`가 저장할 때까지 PNG로 남는다. |
| [0047 — Per-PR bundle size comparison](adr/0047-per-pr-bundle-size-comparison.ko.md) | `.github/workflows/bundle-size.yml`은 PR이 영향을 주는 bundle target을 PR head와 merge base에서 각각 build해 차이를 PR comment 하나로 보고한다. 비교는 실패하지 않고, 같은 workflow의 `scripts/bundle-budget.mjs` budget 단계는 실패한다. |
| [0048 — Login page bundle without the authenticated shell](adr/0048-login-page-bundle-without-the-authenticated-shell.ko.md) | login page의 JavaScript에는 `MainLayout`과 route layout이 들어가지 않고(`React.lazy`), `scripts/bundle-budget.mjs`가 initial chunk의 상한을 둔다. download를 시작하는 시점은 ADR 0052가 대체한다. |
| [0049 — Error boundary fallback policy](adr/0049-error-boundary-fallback-policy.ko.md) | 어떤 error boundary도 `null`을 render하지 않는다. card나 tab panel은 `BAIErrorBoundary`를 쓰고, 나머지는 error가 가장 가까운 boundary까지 가게 둔다. |
| [0050 — Astryx CodeEditor as the only code editor](adr/0050-astryx-codeeditor-as-the-only-code-editor.ko.md) | 모든 code editor는 Astryx `CodeEditor`를 render하고(`react/`는 `BAICodeEditor`를 통해, GraphQL devtools panel은 직접), `monaco-editor`는 dependency가 아니다. |
| [0051 — Suspense boundary placed by the caller](adr/0051-suspense-boundary-placed-by-the-caller.ko.md) | component는 자기 출력을 `<Suspense>`로 감싸지 않는다. boundary는 부르는 쪽이 두고, `suspenseRootRestriction`이 이를 강제한다. click으로 여는 modal에 대해서는 ADR 0053이 이를 좁힌다. |
| [0052 — Sign-in block on an unsupported manager version](adr/0052-sign-in-block-on-an-unsupported-manager-version.ko.md) | sign-in은 `MIN_SUPPORTED_MANAGER_LINE`보다 낮은 manager를 거부한다. `connectViaGQL`이 `UnsupportedManagerVersionError`를 던지고, login 화면은 계속할 방법이 없는 안내를 보여 준다. |
| [0053 — Preloaded queries for click-opened modals](adr/0053-preloaded-queries-for-click-opened-modals.ko.md) | button이 여는 modal 가운데 query variable이 click 시점에 정해지는 것은 `queryRef`를 받아 `usePreloadedQuery`로 읽는다. 여는 쪽이 `useQueryLoader`를 소유하고 button의 action 안에서 `loadQuery`를 부른다. 이 modal들에 한해 ADR 0051을 좁힌다. |
| [0054 — ESLint suppressions baseline for new lint rules](adr/0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md) | 기존 code가 이미 어기는 lint 규칙은 `eslint-suppressions.json`의 baseline과 함께 `error`로 켜고, baseline은 줄어들기만 한다. |
| [0057 — Launcher route token removal from the URL](adr/0057-launcher-route-token-removal-from-the-url.ko.md) | `/edu-applauncher`와 `/applauncher`는 login이 성공하면 URL에서 sToken을 지우고, reload나 Back/Forward 때는 `sToken` cookie에서 다시 읽는다. |
| [0058 — Unused export lint rule for react/src](adr/0058-unused-export-lint-rule-for-react-src.ko.md) | ESLint 규칙 `import-x/no-unused-modules`는 `react/src`에서 error이고, 모든 package에서 `eslint-plugin-import-x`가 `eslint-plugin-import`를 대체한다. |

## 새 ADR을 적는 방법

언제 ADR이 필요한지는 `.claude/rules/adr.md`가, 파일 이름·제목·절 구성·문장 규칙·착지 전 검사는
`.claude/skills/adr-writing/` 스킬이 정한다. ADR 파일과 그 `.ko.md` 짝, 이 표와 `ARCHITECTURE.md`의 한 줄, 그 결정을 따르는 코드는 한 PR로 들어간다.
한 줄은 무엇을 정했는지를 한 문장으로 말하고 그 일부를 대체하거나 좁히는 ADR을 짧게 가리키며, 근거와 세부는
ADR 파일에 둔다. 이 표는 열을 맞추지
않으므로(`prettier-ignore`) 한 줄의 크기는 그 줄의 글자뿐이다.
