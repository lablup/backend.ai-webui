# shellcheck shell=bash
# setup-*.sh 가 함께 쓰는 도우미. 직접 실행하지 않고 source 한다.
# FLOW_API (기본 http://127.0.0.1:18740) 는 loopback 만 받는다. 필요한 명령: curl, jq

api=${FLOW_API:-http://127.0.0.1:18740}
api=${api%/}

die() {
	echo "$*" >&2
	exit 1
}

[[ $api =~ ^https?://(127\.0\.0\.1|localhost|\[::1\])(:[0-9]+)?/?$ ]] || die "FLOW_API must be a loopback address"
command -v curl >/dev/null || die "curl is required"
command -v jq >/dev/null || die "jq is required"

umask 077
jar=$(mktemp)
trap 'rm -f "$jar"' EXIT

# require_env <환경 변수 이름>...
require_env() {
	local name
	for name in "$@"; do
		[ -n "${!name:-}" ] || die "$name is required"
	done
}

# 비밀번호가 프로세스 목록에 남지 않게 본문은 표준 입력으로 보낸다.
post() {
	curl -sS --max-time 30 -b "$jar" -c "$jar" -H 'Content-Type: application/json' \
		--data-binary @- "$api$1"
}

# login <이메일 변수 이름> <비밀번호 변수 이름> 은 그 계정의 세션을 새로 만든다.
login() {
	local status
	: >"$jar"
	status=$(EMAIL=${!1} PASSWORD=${!2} jq -n '{slug: "password", username: env.EMAIL, password: env.PASSWORD}' |
		post /api/v2/auth/login | jq -r '.status')
	[ "$status" = authenticated ] || die "$1 cannot sign in: $status"
}

# gql_raw <문서> <변수 JSON> 은 응답 본문을 그대로 출력한다.
gql_raw() {
	jq -n --arg q "$1" --argjson v "$2" '{query: $q, variables: $v}' | post /api/admin/gql
}

# gql <문서> <변수 JSON> 은 data 를 출력하고, GraphQL 오류가 있으면 끝낸다.
gql() {
	local out
	out=$(gql_raw "$1" "$2")
	jq -e '.errors == null' <<<"$out" >/dev/null || die "GraphQL: $(jq -c '.errors' <<<"$out")"
	jq -c '.data' <<<"$out"
}
