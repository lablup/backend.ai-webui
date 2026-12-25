#!/usr/bin/env bash
# 모델 서빙 흐름(deployment, admin-deployments, project-deployments, deployment-presets,
# runtime-presets)이 고르는 기본 런타임 변형이 로컬 v2 스택에 있고, 포트가 있고 모델 폴더의
# 설정 파일을 읽지 않는지 확인한다.
# 변형은 `manager seed apply` 가 적재하고, 이 스크립트는 만들지 않는다.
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
variant=huggingface-tgi
require_env FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD

login FLOW_ADMIN_EMAIL FLOW_ADMIN_PASSWORD
found=$(gql 'query($n: String!) { adminRuntimeVariants(filter: {name: {equals: $n}}) { items { defaultModelDefinition readsVfolderConfigFiles } } }' \
	"$(jq -n --arg n "$variant" '{n: $n}')")
jq -e '.adminRuntimeVariants.items[0] | .defaultModelDefinition.models[0].service.port and .readsVfolderConfigFiles == false' <<<"$found" >/dev/null ||
	die "runtime variant $variant with a port and readsVfolderConfigFiles false is missing: run \"manager seed apply seeds/manager\" in the backend.ai v2 checkout of the stack"
echo "exists: $variant"
