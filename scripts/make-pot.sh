#!/usr/bin/env bash
#
# Regenerates languages/berg-docs.pot with WP-CLI from the Staticberg plugin's wp-env site.
#
# The theme is copied into the site's CLI container, so nothing in the site changes. Usage:
#   scripts/make-pot.sh [path-to-staticberg-checkout]

set -euo pipefail

theme_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
plugin_dir="$(cd "${1:-${theme_dir}/../staticberg}" && pwd)"
container="${WP_ENV_CLI_CONTAINER:-$(docker ps --format '{{.Names}}' | grep -E '^wp-env-staticberg-.*-cli-1$' | head -n1 || true)}"
if [[ -z "${container}" ]]; then
	echo "No running wp-env CLI container. Run 'npm run env:start' in ${plugin_dir}." >&2
	exit 1
fi

remote="/tmp/berg-docs-pot-$$"
trap 'docker exec "${container}" rm -rf "${remote}" >/dev/null 2>&1 || true' EXIT
docker exec "${container}" mkdir -p "${remote}/berg-docs"
(cd "${theme_dir}" && git ls-files -z -- style.css theme.json templates parts patterns | xargs -0 tar -c) | docker exec -i "${container}" tar -x -C "${remote}/berg-docs"
(cd "${plugin_dir}" && npx wp-env run cli wp i18n make-pot "${remote}/berg-docs" "${remote}/berg-docs.pot" \
	--domain=berg-docs --package-name="Berg Docs" --file-comment="Copyright (C) 2026 Berg Docs contributors" --skip-audit)
mkdir -p "${theme_dir}/languages"
docker cp "${container}:${remote}/berg-docs.pot" "${theme_dir}/languages/berg-docs.pot"
echo "Wrote languages/berg-docs.pot"
