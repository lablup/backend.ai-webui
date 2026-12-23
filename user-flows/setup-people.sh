#!/usr/bin/env bash
# admin-dashboard, project-dashboard 흐름이 중간에 멈춰 감사 로그 패널의 "실패만 보기"가 켜진 채
# 남은 경우 끈다. 두 흐름을 실행하기 전에 돌린다. 다시 실행해도 된다.
#
# 필수 환경 변수
#   FLOW_ADMIN_EMAIL, FLOW_ADMIN_PASSWORD                     시스템 관리자
#   FLOW_PROJECT_ADMIN_EMAIL, FLOW_PROJECT_ADMIN_PASSWORD     프로젝트 관리자
# 선택
#   FLOW_API       Manager 주소 (기본 http://127.0.0.1:18740). loopback 만 받는다
#
# 필요한 명령: curl, jq
set -euo pipefail

api=${FLOW_API:-http://127.0.0.1:18740}
api=${api%/}

die() {
	echo "$*" >&2
	exit 1
}

[[ $api =~ ^https?://(127\.0\.0\.1|localhost|\[::1\])(:[0-9]+)?/?$ ]] || die "FLOW_API must be a loopback address"
for name in FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD FLOW_PROJECT_ADMIN_EMAIL FLOW_PROJECT_ADMIN_PASSWORD; do
	[ -n "${!name:-}" ] || die "$name is required"
done

umask 077
jar=$(mktemp)
trap 'rm -f "$jar"' EXIT

post() {
	curl -sS --max-time 30 -b "$jar" -c "$jar" -H 'Content-Type: application/json' \
		--data-binary @- "$api$1"
}

gql() {
	local out
	out=$(jq -n --arg q "$1" --argjson v "$2" '{query: $q, variables: $v}' | post /api/admin/gql)
	jq -e '.errors == null' <<<"$out" >/dev/null || die "GraphQL: $(jq -c '.errors' <<<"$out")"
	jq -c '.data' <<<"$out"
}

for who in FLOW_ADMIN FLOW_PROJECT_ADMIN; do
	email=${who}_EMAIL password=${who}_PASSWORD
	: >"$jar"
	# 비밀번호가 프로세스 목록에 남지 않게 본문은 표준 입력으로 보낸다.
	EMAIL=${!email} PASSWORD=${!password} jq -n '{slug: "password", username: env.EMAIL, password: env.PASSWORD}' |
		post /api/v2/auth/login >/dev/null
	me=$(gql 'query { myUser { entityId } }' '{}' | jq -er '.myUser.entityId')
	config=$(gql 'query($u: UUID!) { scopedAppConfigFragments(scope: {userId: $u}, limit: 100) { items { entityId name settings } } }' \
		"$(jq -n --arg u "$me" '{u: $u}')" |
		jq -c '.scopedAppConfigFragments.items[] | select(.name == "userConfig"
			and ([.settings.dashboard | .. | objects
				| select(.key? == "projectAuditLog" and .filter == {status: {in: ["ERROR", "DENIED"]}})] | length > 0))')
	[ -n "$config" ] || continue
	# 감사 로그 패널에 흐름이 저장한 필터만 지운다. set 은 지정한 최상위 키만 바꾼다.
	input=$(jq -c '{id: .entityId, input: {set: {dashboard: (.settings.dashboard
		| walk(if type == "object" and .key? == "projectAuditLog"
			and .filter == {status: {in: ["ERROR", "DENIED"]}} then .filter = null else . end))}}}' <<<"$config")
	gql 'mutation($id: UUID!, $input: UpdateAppConfigFragmentInput!) { updateAppConfigFragment(id: $id, input: $input) { entityId } }' \
		"$input" >/dev/null
	echo "reset: $who"
done
