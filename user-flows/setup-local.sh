#!/usr/bin/env bash
# user-flows/ 를 실행할 일반 사용자와 프로젝트 관리자 계정을 로컬 v2 스택에 만든다.
# 시스템 관리자 계정은 스택이 만든 것을 쓴다. 다시 실행해도 된다: 있는 계정은 그대로 두고
# 비밀번호를 바꾸지 않는다.
#
# 필수 환경 변수
#   FLOW_ADMIN_EMAIL, FLOW_ADMIN_PASSWORD                     시스템 관리자
#   FLOW_USER_EMAIL, FLOW_USER_PASSWORD                       만들 일반 사용자
#   FLOW_PROJECT_ADMIN_EMAIL, FLOW_PROJECT_ADMIN_PASSWORD     만들 프로젝트 관리자
# 선택
#   FLOW_API       Manager 주소 (기본 http://127.0.0.1:18740)
#   FLOW_PROJECT   두 계정이 속할 프로젝트 이름 (기본 default)
#
# 필요한 명령: curl, jq
set -euo pipefail

api=${FLOW_API:-http://127.0.0.1:18740}
project_name=${FLOW_PROJECT:-default}

die() {
	echo "$*" >&2
	exit 1
}

for name in FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD FLOW_USER_EMAIL FLOW_USER_PASSWORD \
	FLOW_PROJECT_ADMIN_EMAIL FLOW_PROJECT_ADMIN_PASSWORD; do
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

gql() {
	local out
	out=$(jq -n --arg q "$1" --argjson v "$2" '{query: $q, variables: $v}' | post /api/admin/gql)
	jq -e '.errors == null' <<<"$out" >/dev/null || die "GraphQL: $(jq -c '.errors' <<<"$out")"
	jq -c '.data' <<<"$out"
}

FLOW_ADMIN_EMAIL=$FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD=$FLOW_ADMIN_PASSWORD \
	jq -n '{slug: "password", username: env.FLOW_ADMIN_EMAIL, password: env.FLOW_ADMIN_PASSWORD}' |
	post /api/v2/auth/login >/dev/null
me=$(gql 'query { myUser { domain { entityId } } }' '{}')
domain_id=$(jq -er '.myUser.domain.entityId' <<<"$me") || die "the system admin cannot sign in"

project_id=$(gql 'query($n: String!) { adminProjects(filter: {name: {equals: $n}}) { items { entityId } } }' \
	"$(jq -n --arg n "$project_name" '{n: $n}')" | jq -er '.adminProjects.items[0].entityId') ||
	die "no project named $project_name"

# ensure_user <email> <password> 는 계정의 UUID 를 출력한다.
ensure_user() {
	local email=$1 found
	found=$(gql 'query($e: String!) { adminUsers(filter: {email: {equals: $e}}) { items { entityId } } }' \
		"$(jq -n --arg e "$email" '{e: $e}')" | jq -r '.adminUsers.items[0].entityId // empty')
	if [ -n "$found" ]; then
		echo "exists: $email" >&2
		printf '%s\n' "$found"
		return
	fi
	found=$(FLOW_PASSWORD=$2 jq -n --arg d "$domain_id" --arg e "$email" --arg p "$project_id" \
		'{domain_id: $d, username: ($e | split("@")[0]), email: $e, password: env.FLOW_PASSWORD,
		  role: "user", project_ids: [$p]}' | post /api/v2/users)
	jq -er '.id' <<<"$found" >/dev/null || die "create $email: $(jq -c '{error_code, msg, data}' <<<"$found")"
	echo "created: $email" >&2
	jq -r '.id' <<<"$found"
}

ensure_user "$FLOW_USER_EMAIL" "$FLOW_USER_PASSWORD" >/dev/null
project_admin_id=$(ensure_user "$FLOW_PROJECT_ADMIN_EMAIL" "$FLOW_PROJECT_ADMIN_PASSWORD")

# 프로젝트에 붙은 역할 중 scope_admin 권한이 있는 역할을 준다.
role_id=$(gql 'query($p: UUID!) { adminRoles(filter: {scopeType: {iEquals: "project"}, scopeId: {equals: $p}, permissions: {some: {entityType: {iEquals: "scope_admin"}}}}) { items { entityId } } }' \
	"$(jq -n --arg p "$project_id" '{p: $p}')" | jq -er '.adminRoles.items[0].entityId') ||
	die "project $project_name has no admin role"
linked=$(gql 'mutation($i: PartialBulkLinkRoleUserInput!) { partialBulkLinkRoleUser(input: $i) { successes { userId } failed { message } } }' \
	"$(jq -n --arg r "$role_id" --arg u "$project_admin_id" '{i: {items: [{roleId: $r, userId: $u}]}}')")
jq -r '.partialBulkLinkRoleUser.failed[].message | "role not linked: \(.)"' <<<"$linked" >&2
echo "project admin of $project_name: $FLOW_PROJECT_ADMIN_EMAIL"
