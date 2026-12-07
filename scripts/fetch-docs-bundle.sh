#!/bin/bash
# Download the offline user-manual bundle of a WebUI release and extract it.
#
# Usage: scripts/fetch-docs-bundle.sh <version> [target-dir]
#   <version>     release version, with or without the leading v (26.9.2, v26.9.2)
#   [target-dir]  where to extract (default: ./manual). The bundle holds
#                 <label>/<lang>/... and an index.html that lands on it, where
#                 <label> is MAJOR.MINOR for a stable version and `next` for a
#                 prerelease. Serve the directory with any static web server.
#
# Set GITHUB_REPOSITORY=owner/name to fetch from a fork, or RELEASE_BASE_URL to
# fetch from a mirror laid out as <base>/v<version>/<file>.

set -euo pipefail

if [ $# -lt 1 ] || [ $# -gt 2 ]; then
    echo "Usage: $0 <version> [target-dir]"
    echo "Example: $0 26.9.2 /var/www/webui/manual"
    exit 1
fi

VERSION="${1#v}"
TARGET="${2:-./manual}"
REPOSITORY="${GITHUB_REPOSITORY:-lablup/backend.ai-webui}"
FILENAME="backend.ai-webui-docs-${VERSION}.zip"
RELEASE_BASE_URL="${RELEASE_BASE_URL:-https://github.com/${REPOSITORY}/releases/download}"
URL="${RELEASE_BASE_URL}/v${VERSION}/${FILENAME}"

if [ -e "${TARGET}" ] && [ -n "$(ls -A "${TARGET}" 2>/dev/null)" ]; then
    echo "Error: ${TARGET} exists and is not empty; pass an empty or new directory."
    exit 1
fi

TMP="$(mktemp -d)"
trap 'rm -rf "${TMP}"' EXIT

echo "Downloading ${URL} ..."
curl -fL --retry 3 -o "${TMP}/${FILENAME}" "${URL}"

mkdir -p "${TARGET}"
unzip -q "${TMP}/${FILENAME}" -d "${TARGET}"

echo "Extracted the ${VERSION} manual into ${TARGET}:"
ls "${TARGET}"
