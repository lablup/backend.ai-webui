#!/usr/bin/env bash
# 모델 서빙 흐름(deployment, admin-deployments, project-deployments, deployment-presets,
# runtime-presets, chat)이 쓰는 런타임 변형을 로컬 v2 스택에 만든다. 런타임 변형은 만드는
# 화면이 없어 API 로 만든다. 다시 실행해도 된다: 있으면 그대로 둔다.
#
# 필수 환경 변수
#   FLOW_ADMIN_EMAIL, FLOW_ADMIN_PASSWORD     시스템 관리자
# 선택
#   FLOW_API       Manager 주소 (기본 http://127.0.0.1:18740). loopback 만 받는다
#
# 필요한 명령: curl, jq
set -euo pipefail

api=${FLOW_API:-http://127.0.0.1:18740}
api=${api%/}
variant=flow-serving-runtime

die() {
	echo "$*" >&2
	exit 1
}

[[ $api =~ ^https?://(127\.0\.0\.1|localhost|\[::1\])(:[0-9]+)?/?$ ]] || die "FLOW_API must be a loopback address"
for name in FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD; do
	[ -n "${!name:-}" ] || die "$name is required"
done
command -v curl >/dev/null || die "curl is required"
command -v jq >/dev/null || die "jq is required"

umask 077
jar=$(mktemp)
trap 'rm -f "$jar"' EXIT

# 비밀번호가 프로세스 목록에 남지 않게 본문은 표준 입력으로 보낸다.
post() {
	curl -sS --max-time 30 -b "$jar" -c "$jar" -H 'Content-Type: application/json' \
		--data-binary @- "$api$1"
}

status=$(jq -n '{slug: "password", username: env.FLOW_ADMIN_EMAIL, password: env.FLOW_ADMIN_PASSWORD}' |
	post /api/v2/auth/login | jq -r '.status')
[ "$status" = authenticated ] || die "the system admin cannot sign in: $status"

out=$(jq -n --arg n "$variant" '{query: "query($n: String!) { adminRuntimeVariants(filter: {name: {equals: $n}}) { items { entityId } } }", variables: {n: $n}}' |
	post /api/admin/gql)
jq -e '.errors == null' <<<"$out" >/dev/null || die "GraphQL: $(jq -c '.errors' <<<"$out")"
if [ -n "$(jq -r '.data.adminRuntimeVariants.items[0].entityId // empty' <<<"$out")" ]; then
	echo "exists: $variant"
	exit 0
fi

out=$(jq -n --arg n "$variant" '{name: $n, description: "user-flows: model serving"}' |
	post /api/v2/runtime-variants)
jq -e '.id // .entityId' <<<"$out" >/dev/null || die "create $variant: $(jq -c '{error_code, msg}' <<<"$out")"
echo "created: $variant"
