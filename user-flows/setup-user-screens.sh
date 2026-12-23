#!/usr/bin/env bash
# dashboard.md, header.md, ai-agent.md 가 쓰는 계정을 로컬 v2 스택에 만든다. 대시보드 배치와 실험 기능은
# 계정에 저장되므로 다른 흐름의 계정과 나눈다. 다시 실행해도 된다: 있는 계정은 그대로 둔다.
#
# 필수 환경 변수
#   FLOW_ADMIN_EMAIL, FLOW_ADMIN_PASSWORD         시스템 관리자
#   FLOW_SCREENS_EMAIL, FLOW_SCREENS_PASSWORD     만들 일반 사용자
# 선택
#   FLOW_API       Manager 주소 (기본 http://127.0.0.1:18740). loopback 만 받는다
#   FLOW_PROJECT   만드는 계정이 속할 프로젝트 이름 (기본 default)
#
# 필요한 명령: curl, jq
set -euo pipefail

# shellcheck source=setup-common.sh
source "$(dirname "${BASH_SOURCE[0]}")/setup-common.sh"
project_name=${FLOW_PROJECT:-default}

require_env FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD FLOW_SCREENS_EMAIL FLOW_SCREENS_PASSWORD

login FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD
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

id=$(ensure_user "$FLOW_SCREENS_EMAIL" "$FLOW_SCREENS_PASSWORD")

# 프로젝트 전환 단계에는 프로젝트가 둘 있어야 한다. 사용자는 프로젝트를 만들 수 없다.
second=flow-screens-project
second_id=$(gql 'query($n: String!) { adminProjects(filter: {name: {equals: $n}}) { items { entityId } } }' \
	"$(jq -n --arg n "$second" '{n: $n}')" | jq -r '.adminProjects.items[0].entityId // empty')
if [ -z "$second_id" ]; then
	second_id=$(gql 'mutation($i: CreateProjectInput!) { createProject(input: $i) { entityId } }' \
		"$(jq -n --arg d "$domain_id" --arg n "$second" '{i: {domainId: $d, name: $n}}')" |
		jq -er '.createProject.entityId')
	echo "created: $second" >&2
fi
gql 'mutation($id: UUID!, $i: JoinProjectUsersInput!) { joinProjectUsers(id: $id, input: $i) { changedUserIds } }' \
	"$(jq -n --arg p "$second_id" --arg u "$id" '{id: $p, i: {userIds: [$u]}}')" >/dev/null
echo "account is ready in $project_name and $second"
