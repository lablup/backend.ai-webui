#!/usr/bin/env bash
# user-flows/ 를 실행할 계정을 로컬 v2 스택에 만든다. 시스템 관리자 계정은 스택이 만든 것을 쓴다.
# 다시 실행해도 된다: 있는 계정은 그대로 두고 비밀번호를 바꾸지 않는다.
#
# 필수 환경 변수
#   FLOW_ADMIN_EMAIL, FLOW_ADMIN_PASSWORD                     시스템 관리자
#   FLOW_USER_EMAIL, FLOW_USER_PASSWORD                       만들 일반 사용자
#   FLOW_PROJECT_ADMIN_EMAIL, FLOW_PROJECT_ADMIN_PASSWORD     만들 프로젝트 관리자
#   FLOW_DOMAIN_ADMIN_EMAIL, FLOW_DOMAIN_ADMIN_PASSWORD       만들 도메인 관리자
#   FLOW_EXPIRED_EMAIL, FLOW_EXPIRED_PASSWORD                 비밀번호를 바꿔야 하는 사용자
#   FLOW_LIMITED_EMAIL, FLOW_LIMITED_PASSWORD                 동시 로그인이 1개인 사용자
# 선택
#   FLOW_API       Manager 주소 (기본 http://127.0.0.1:18740). loopback 만 받는다
#   FLOW_PROJECT   만드는 계정이 속할 프로젝트 이름 (기본 default)
#
# 필요한 명령: curl, jq
set -euo pipefail

api=${FLOW_API:-http://127.0.0.1:18740}
api=${api%/}
project_name=${FLOW_PROJECT:-default}

die() {
	echo "$*" >&2
	exit 1
}

[[ $api =~ ^https?://(127\.0\.0\.1|localhost|\[::1\])(:[0-9]+)?/?$ ]] || die "FLOW_API must be a loopback address"

for name in FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD FLOW_USER_EMAIL FLOW_USER_PASSWORD \
	FLOW_PROJECT_ADMIN_EMAIL FLOW_PROJECT_ADMIN_PASSWORD \
	FLOW_DOMAIN_ADMIN_EMAIL FLOW_DOMAIN_ADMIN_PASSWORD FLOW_EXPIRED_EMAIL FLOW_EXPIRED_PASSWORD \
	FLOW_LIMITED_EMAIL FLOW_LIMITED_PASSWORD; do
	[ -n "${!name:-}" ] || die "$name is required"
done
command -v curl >/dev/null || die "curl is required"
command -v jq >/dev/null || die "jq is required"

umask 077
jar=$(mktemp)
limited_jar=$(mktemp)
trap 'rm -f "$jar" "$limited_jar"' EXIT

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

jq -n '{slug: "password", username: env.FLOW_ADMIN_EMAIL, password: env.FLOW_ADMIN_PASSWORD}' |
	post /api/v2/auth/login >/dev/null
me=$(gql 'query { myUser { domain { entityId } } }' '{}')
domain_id=$(jq -er '.myUser.domain.entityId' <<<"$me") || die "the system admin cannot sign in"

project_id=$(gql 'query($n: String!) { adminProjects(filter: {name: {equals: $n}}) { items { entityId } } }' \
	"$(jq -n --arg n "$project_name" '{n: $n}')" | jq -er '.adminProjects.items[0].entityId') ||
	die "no project named $project_name"

# ensure_user <email> <password> [추가 필드 JSON] 은 계정의 UUID 를 출력한다.
ensure_user() {
	local email=$1 extra=${3:-'{}'} found member
	found=$(gql 'query($e: String!) { adminUsers(filter: {email: {equals: $e}}) { items { entityId } } }' \
		"$(jq -n --arg e "$email" '{e: $e}')" | jq -r '.adminUsers.items[0].entityId // empty')
	if [ -n "$found" ]; then
		member=$(gql 'query($p: UUID!, $e: String!) { scopedUsers(scope: {projectIds: [$p]}, filter: {email: {equals: $e}}) { items { entityId } } }' \
			"$(jq -n --arg p "$project_id" --arg e "$email" '{p: $p, e: $e}')" | jq -r '.scopedUsers.items[0].entityId // empty')
		[ -n "$member" ] || die "$email exists but is not a member of $project_name"
		echo "exists: $email" >&2
		printf '%s\n' "$found"
		return
	fi
	found=$(FLOW_PASSWORD=$2 jq -n --arg d "$domain_id" --arg e "$email" --arg p "$project_id" --argjson x "$extra" \
		'{domain_id: $d, username: ($e | split("@")[0]), email: $e, password: env.FLOW_PASSWORD,
		  role: "user", project_ids: [$p]} + $x' | post /api/v2/users)
	jq -er '.id' <<<"$found" >/dev/null || die "create $email: $(jq -c '{error_code, msg, data}' <<<"$found")"
	echo "created: $email" >&2
	jq -r '.id' <<<"$found"
}

# link_role <역할 UUID> <계정 UUID>. 이미 연결된 경우만 넘긴다.
link_role() {
	local linked failed
	linked=$(gql 'mutation($i: PartialBulkLinkRoleUserInput!) { partialBulkLinkRoleUser(input: $i) { successes { userId } failed { message } } }' \
		"$(jq -n --arg r "$1" --arg u "$2" '{i: {items: [{roleId: $r, userId: $u}]}}')")
	failed=$(jq -r '[.partialBulkLinkRoleUser.failed[].message | select(test("granted to the user already") | not)] | join("; ")' <<<"$linked")
	[ -z "$failed" ] || die "role not linked: $failed"
}

# admin_role <project|domain> <범위 UUID> 는 scope_admin 권한이 있는 역할의 UUID 를 출력한다.
admin_role() {
	gql 'query($t: String!, $s: UUID!) { adminRoles(filter: {scopeType: {iEquals: $t}, scopeId: {equals: $s}, permissions: {some: {entityType: {iEquals: "scope_admin"}}}}) { items { entityId } } }' \
		"$(jq -n --arg t "$1" --arg s "$2" '{t: $t, s: $s}')" | jq -er '.adminRoles.items[0].entityId' ||
		die "the $1 has no admin role"
}

ensure_user "$FLOW_USER_EMAIL" "$FLOW_USER_PASSWORD" >/dev/null

id=$(ensure_user "$FLOW_PROJECT_ADMIN_EMAIL" "$FLOW_PROJECT_ADMIN_PASSWORD")
role=$(admin_role project "$project_id")
link_role "$role" "$id"

id=$(ensure_user "$FLOW_DOMAIN_ADMIN_EMAIL" "$FLOW_DOMAIN_ADMIN_PASSWORD")
role=$(admin_role domain "$domain_id")
link_role "$role" "$id"

ensure_user "$FLOW_EXPIRED_EMAIL" "$FLOW_EXPIRED_PASSWORD" '{"need_password_change": true}' >/dev/null

# 동시 로그인 1개인 계정. 이 흐름 전용 자원 정책을 쓰고 default 정책은 바꾸지 않는다.
policy_name=flow-one-login
policy_id=$(jq -n --arg n "$policy_name" '{filter: {name: {equals: $n}}}' |
	post /api/v2/resource-policies/search | jq -r '.items[0].id // empty')
if [ -z "$policy_id" ]; then
	policy_id=$(jq -n --arg n "$policy_name" '{name: $n, max_concurrent_logins: 1, total_resource_slots: []}' |
		post /api/v2/resource-policies | jq -er '.id') || die "cannot create the resource policy $policy_name"
fi
ensure_user "$FLOW_LIMITED_EMAIL" "$FLOW_LIMITED_PASSWORD" \
	"$(jq -n --arg r "$policy_id" '{resource_policy_id: $r}')" >/dev/null

# 동시 로그인 확인 창이 뜨도록 로그인 세션 하나를 남겨 둔다.
status=$(jq -n '{slug: "password", username: env.FLOW_LIMITED_EMAIL, password: env.FLOW_LIMITED_PASSWORD}' |
	curl -sS --max-time 30 -c "$limited_jar" -H 'Content-Type: application/json' --data-binary @- \
		"$api/api/v2/auth/login" | jq -r '.status')
case $status in
authenticated | session_limit) ;;
*) die "login of $FLOW_LIMITED_EMAIL: $status" ;;
esac
# 시스템 관리자의 화면 안내는 계정에 한 번 닫은 것으로 남으므로, 로그인 흐름이 다시 찍게 지운다.
admin_id=$(gql 'query { myUser { entityId } }' '{}' | jq -er '.myUser.entityId')
config=$(gql 'query($u: UUID!) { scopedAppConfigFragments(scope: {userId: $u}, limit: 100) { items { entityId name settings } } }' \
	"$(jq -n --arg u "$admin_id" '{u: $u}')" |
	jq -c '.scopedAppConfigFragments.items[] | select(.name == "userConfig" and .settings.settings.has_opened_tour_back_to_user_view != null)')
if [ -n "$config" ]; then
	gql 'mutation($id: UUID!, $input: UpdateAppConfigFragmentInput!) { updateAppConfigFragment(id: $id, input: $input) { entityId } }' \
		"$(jq -c '{id: .entityId, input: {set: {settings: (.settings.settings | del(.has_opened_tour_back_to_user_view))}}}' <<<"$config")" >/dev/null
fi
echo "accounts are ready in $project_name"
