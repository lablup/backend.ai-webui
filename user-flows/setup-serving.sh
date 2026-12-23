#!/usr/bin/env bash
# 모델 서빙 흐름(deployment, admin-deployments, project-deployments, deployment-presets,
# runtime-presets)이 쓰는 런타임 변형을 로컬 v2 스택에 만든다. 런타임 변형은 만드는
# 화면이 없어 API 로 만든다. 다시 실행해도 된다: 있으면 그대로 둔다.
#
# 필수 환경 변수
#   FLOW_ADMIN_EMAIL, FLOW_ADMIN_PASSWORD     시스템 관리자
# 선택
#   FLOW_API       Manager 주소 (기본 http://127.0.0.1:18740). loopback 만 받는다
#
# 필요한 명령: curl, jq
set -euo pipefail

# shellcheck source=setup-common.sh
source "$(dirname "${BASH_SOURCE[0]}")/setup-common.sh"
variant=flow-serving-runtime
require_env FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD

login FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD
found=$(gql 'query($n: String!) { adminRuntimeVariants(filter: {name: {equals: $n}}) { items { entityId } } }' \
	"$(jq -n --arg n "$variant" '{n: $n}')")
if [ -n "$(jq -r '.adminRuntimeVariants.items[0].entityId // empty' <<<"$found")" ]; then
	echo "exists: $variant"
	exit 0
fi

out=$(jq -n --arg n "$variant" '{name: $n, description: "user-flows: model serving"}' |
	post /api/v2/runtime-variants)
jq -e '.id // .entityId' <<<"$out" >/dev/null || die "create $variant: $(jq -c '{error_code, msg}' <<<"$out")"
echo "created: $variant"
