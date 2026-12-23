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

# shellcheck source=setup-common.sh
source "$(dirname "${BASH_SOURCE[0]}")/setup-common.sh"
require_env FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD FLOW_PROJECT_ADMIN_EMAIL FLOW_PROJECT_ADMIN_PASSWORD

for who in FLOW_ADMIN FLOW_PROJECT_ADMIN; do
	login "${who}_EMAIL" "${who}_PASSWORD"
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
