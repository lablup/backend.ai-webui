#!/usr/bin/env bash
# users, projects, admin-data, rbac 흐름이 만드는 자원 중 남은 것을 지운다. 흐름을 실행하기 전에 돌린다.
# 이 흐름들은 고정 이름의 자원을 만들고 마지막에 지우므로, 앞 실행이 중간에 끊긴 경우에만 남는다.
# 아래에 적은 이름과 정확히 같은 것만 지운다. 다시 실행해도 된다.
#
# 필수 환경 변수
#   FLOW_ADMIN_EMAIL, FLOW_ADMIN_PASSWORD   시스템 관리자
# 선택
#   FLOW_API   Manager 주소 (기본 http://127.0.0.1:18740). loopback 만 받는다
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

gql() {
	jq -n --arg q "$1" --argjson v "$2" '{query: $q, variables: $v}' | post /api/admin/gql
}

jq -n '{slug: "password", username: env.FLOW_ADMIN_EMAIL, password: env.FLOW_ADMIN_PASSWORD}' |
	post /api/v2/auth/login >/dev/null
gql 'query { myUser { entityId } }' '{}' | jq -er '.data.myUser.entityId' >/dev/null || die "the system admin cannot sign in"

# 이메일이 정확히 같은 계정을 삭제 상태로 만든 후 완전히 지운다.
remove_user() {
	local email=$1 found ids out id
	found=$(gql 'query($e: String!) { adminUsers(filter: {email: {equals: $e}, state: {in: [READY, DELETED]}}) { items { entityId desiredState } } }' \
		"$(jq -n --arg e "$email" '{e: $e}')")
	jq -e '.errors == null' <<<"$found" >/dev/null || die "adminUsers: $(jq -c '.errors' <<<"$found")"
	# 완전 삭제를 이미 요청한 항목은 건너뛴다.
	ids=$(jq -er '.data.adminUsers.items | map(select(.desiredState != "PURGED").entityId) | join(" ")' <<<"$found") ||
		die "adminUsers: no item list"
	for id in $ids; do
		# 이미 삭제 상태면 첫 단계는 실패해도 된다.
		gql 'mutation($id: UUID!) { deleteUser(id: $id) { entityId } }' "$(jq -n --arg id "$id" '{id: $id}')" >/dev/null
		out=$(gql 'mutation($id: UUID!) { purgeUser(id: $id) { entityId } }' "$(jq -n --arg id "$id" '{id: $id}')")
		jq -e '.errors == null' <<<"$out" >/dev/null || die "purgeUser $email: $(jq -c '.errors' <<<"$out")"
		echo "removed: $email" >&2
	done
}

# remove <목록 필드> <필터 타입> <이름> <삭제 mutation> <완전 삭제 mutation> <state 목록> <항목 필드>
remove() {
	local list=$1 type=$2 value=$3 soft=$4 purge=$5 states=$6 fields=$7 found ids out id
	found=$(gql "query(\$f: $type) { $list(filter: \$f) { items { $fields } } }" \
		"$(jq -n --arg v "$value" --arg s "$states" '{f: {name: {equals: $v}, state: {in: ($s | split(" "))}}}')")
	jq -e '.errors == null' <<<"$found" >/dev/null || die "$list: $(jq -c '.errors' <<<"$found")"
	ids=$(jq -er ".data.$list.items | map(select(.desiredState != \"PURGED\").entityId) | join(\" \")" <<<"$found") ||
		die "$list: no item list"
	for id in $ids; do
		gql "mutation(\$id: UUID!) { $soft(id: \$id) { entityId } }" "$(jq -n --arg id "$id" '{id: $id}')" >/dev/null
		out=$(gql "mutation(\$id: UUID!) { $purge(id: \$id) { entityId } }" "$(jq -n --arg id "$id" '{id: $id}')")
		jq -e '.errors == null' <<<"$out" >/dev/null || die "$purge $value: $(jq -c '.errors' <<<"$out")"
		echo "removed: $value" >&2
	done
}

remove adminVFolders AdminVFolderFilter flow-admin-data-folder deleteVFolder purgeVFolder \
	"CREATING READY FAILED DELETED" "entityId desiredState"
remove adminRoles AdminRoleFilter flow-rbac-role deleteRole purgeRole "READY DELETED" "entityId"
remove_user flow-users-user@example.com
remove_user flow-rbac-user@example.com
remove adminProjects AdminProjectFilter flow-projects-project deleteProject purgeProject "READY DELETED" "entityId desiredState"
echo "no leftovers of the users, projects, admin-data and rbac flows"
