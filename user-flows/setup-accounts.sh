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

# shellcheck source=setup-common.sh
source "$(dirname "${BASH_SOURCE[0]}")/setup-common.sh"
require_env FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD

login FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD

# 완전 삭제는 서버가 뒤에서 처리하므로 목록에서 없어질 때까지 기다린다.
pending=0
wait_seconds=60

# wait_gone <이름> <항목 배열을 출력하는 명령>...
wait_gone() {
	local label=$1 items deadline=$((SECONDS + wait_seconds))
	shift
	while :; do
		items=$("$@")
		[ "$(jq length <<<"$items")" != 0 ] || return 0
		[ "$SECONDS" -lt "$deadline" ] || break
		sleep 2
	done
	echo "purge still in progress: $label" >&2
	pending=1
}

# user_items <email>
user_items() {
	gql 'query($e: String!) { adminUsers(filter: {email: {equals: $e}, state: {in: [READY, DELETED, PURGING]}}) { items { entityId desiredState } } }' \
		"$(jq -n --arg e "$1" '{e: $e}')" | jq -ec '.adminUsers.items' || die "adminUsers: no item list"
}

# list_items <목록 필드> <필터 타입> <이름> <state 목록> <항목 필드>
list_items() {
	gql "query(\$f: $2) { $1(filter: \$f) { items { $5 } } }" \
		"$(jq -n --arg v "$3" --arg s "$4" '{f: {name: {equals: $v}, state: {in: ($s | split(" "))}}}')" |
		jq -ec ".$1.items" || die "$1: no item list"
}

# 이메일이 정확히 같은 계정을 삭제 상태로 만든 후 완전히 지운다.
remove_user() {
	local email=$1 found ids out id
	found=$(user_items "$email")
	# 완전 삭제를 이미 요청한 항목은 건너뛴다.
	ids=$(jq -r 'map(select(.desiredState != "PURGED").entityId) | join(" ")' <<<"$found")
	for id in $ids; do
		# 이미 삭제 상태면 첫 단계는 실패해도 된다.
		gql_raw 'mutation($id: UUID!) { deleteUser(id: $id) { entityId } }' "$(jq -n --arg id "$id" '{id: $id}')" >/dev/null
		out=$(gql_raw 'mutation($id: UUID!) { purgeUser(id: $id) { entityId } }' "$(jq -n --arg id "$id" '{id: $id}')")
		jq -e '.errors == null' <<<"$out" >/dev/null || die "purgeUser $email: $(jq -c '.errors' <<<"$out")"
		echo "purge requested: $email" >&2
	done
	wait_gone "$email" user_items "$email"
}

# remove <목록 필드> <필터 타입> <이름> <삭제 mutation> <완전 삭제 mutation> <state 목록> <항목 필드>
remove() {
	local list=$1 type=$2 value=$3 soft=$4 purge=$5 states=$6 fields=$7 found ids out id
	found=$(list_items "$list" "$type" "$value" "$states" "$fields")
	ids=$(jq -r 'map(select(.desiredState != "PURGED").entityId) | join(" ")' <<<"$found")
	for id in $ids; do
		gql_raw "mutation(\$id: UUID!) { $soft(id: \$id) { entityId } }" "$(jq -n --arg id "$id" '{id: $id}')" >/dev/null
		out=$(gql_raw "mutation(\$id: UUID!) { $purge(id: \$id) { entityId } }" "$(jq -n --arg id "$id" '{id: $id}')")
		jq -e '.errors == null' <<<"$out" >/dev/null || die "$purge $value: $(jq -c '.errors' <<<"$out")"
		echo "purge requested: $value" >&2
	done
	wait_gone "$value" list_items "$list" "$type" "$value" "$states" "$fields"
}

remove adminVFolders AdminVFolderFilter flow-admin-data-folder deleteVFolder purgeVFolder \
	"CREATING READY FAILED DELETED PURGING" "entityId desiredState"
remove adminRoles AdminRoleFilter flow-rbac-role deleteRole purgeRole "READY DELETED" "entityId"
remove_user flow-users-user@example.com
remove_user flow-rbac-user@example.com
remove adminProjects AdminProjectFilter flow-projects-project deleteProject purgeProject "READY DELETED PURGING" "entityId desiredState"
if [ "$pending" = 0 ]; then
	echo "no leftovers of the users, projects, admin-data and rbac flows"
fi
