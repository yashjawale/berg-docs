#!/usr/bin/env bash
#
# Runs WordPress's Theme Check plugin against this theme in the Staticberg plugin's wp-env site.
#
# Theme Check is installed temporarily, together with a copy of the theme, and both are removed afterwards,
# so the site is left as found. Usage:
#   scripts/theme-check.sh [path-to-staticberg-checkout]

set -euo pipefail

theme_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
plugin_dir="$(cd "${1:-${theme_dir}/../staticberg}" && pwd)"
container="${WP_ENV_CLI_CONTAINER:-$(docker ps --format '{{.Names}}' | grep -E '^wp-env-staticberg-.*-cli-1$' | head -n1 || true)}"
if [[ -z "${container}" ]]; then
	echo "No running wp-env CLI container. Run 'npm run env:start' in ${plugin_dir}." >&2
	exit 1
fi

wp() { (cd "${plugin_dir}" && npx wp-env run cli wp "$@"); }

cleanup() {
	wp plugin deactivate theme-check >/dev/null 2>&1 || true
	wp plugin delete theme-check >/dev/null 2>&1 || true
	wp theme delete berg-docs >/dev/null 2>&1 || true
}
trap cleanup EXIT
cleanup

wp plugin install theme-check --activate >/dev/null
# The folder must be named after the theme's slug, or Theme Check reports it. A theme of that name that
# build-site.sh installed is removed first and is not restored.
remote="/var/www/html/wp-content/themes/berg-docs"
docker exec "${container}" mkdir -p "${remote}"
(cd "${theme_dir}" && git ls-files -z -- style.css theme.json readme.txt screenshot.png LICENSE templates parts patterns languages | xargs -0 tar -c) | docker exec -i "${container}" tar -x -C "${remote}"
wp theme-check run berg-docs
