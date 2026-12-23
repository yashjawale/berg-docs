#!/usr/bin/env bash
#
# Builds a static site with this theme through the Staticberg plugin's `ci-build`, for checking how it renders.
#
# It uses the plugin checkout's own wp-env site, so it needs Docker, that site running (`npm run env:start` in
# the plugin checkout), and it WIPES that site, exactly as the plugin's own integration tests do. Nothing it
# generates is committed: the source is assembled in a scratch directory and the output goes where you say.
#
# Usage: scripts/build-site.sh [--plugin DIR] [--source DIR] [--destination URL] --output DIR
#
#   --plugin       Staticberg checkout with a running wp-env site. Default: ../staticberg
#   --source       Source to build (a directory with .staticberg/site.json). Default: the plugin's fixtures/docs-source
#   --destination  Absolute URL the site will be published at. Default: http://127.0.0.1:8765/
#   --mixed        Also add the posts, pages and blog of fixtures/mixed-overlay, to check a site with a blog.
#   --output       Directory that receives the built site. It must not exist.

set -euo pipefail

theme_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
plugin_dir="${theme_dir}/../staticberg"
source_dir=""
destination="http://127.0.0.1:8765/"
output=""
mixed=0

while [[ $# -gt 0 ]]; do
	case "$1" in
		--plugin) plugin_dir="$2"; shift 2 ;;
		--source) source_dir="$2"; shift 2 ;;
		--destination) destination="$2"; shift 2 ;;
		--mixed) mixed=1; shift ;;
		--output) output="$2"; shift 2 ;;
		*) echo "Unknown option: $1" >&2; exit 2 ;;
	esac
done

if [[ -z "${output}" ]]; then
	echo "--output is required." >&2
	exit 2
fi
if [[ -e "${output}" ]]; then
	echo "${output} already exists; choose a new directory." >&2
	exit 2
fi
plugin_dir="$(cd "${plugin_dir}" && pwd)"
source_dir="${source_dir:-${plugin_dir}/fixtures/docs-source}"

# wp-env names its containers after the checkout; the CLI one runs WordPress and the plugin.
container="${WP_ENV_CLI_CONTAINER:-$(docker ps --format '{{.Names}}' | grep -E '^wp-env-staticberg-.*-cli-1$' | head -n1 || true)}"
if [[ -z "${container}" ]]; then
	echo "No running wp-env CLI container for the plugin. Run 'npm run env:start' in ${plugin_dir}." >&2
	exit 1
fi

scratch="$(mktemp -d)"
remote="/tmp/berg-docs-$$"

# ci-build needs an empty site, with no uploads and no earlier copy of this theme. The plugin's own tests expect
# a freshly reset site with Twenty Twenty-Five active, so this resets before and after, leaving the site as found.
reset_site() {
	(cd "${plugin_dir}" && npx wp-env run cli wp theme activate twentytwentyfive >/dev/null 2>&1 \
		&& npx wp-env run cli wp theme delete berg-docs >/dev/null 2>&1; npm run --silent env:reset >/dev/null 2>&1) || true
}
cleanup() {
	rm -rf "${scratch}"
	docker exec "${container}" rm -rf "${remote}" >/dev/null 2>&1 || true
	reset_site
}
trap cleanup EXIT
reset_site

# Assemble a source that declares this theme as a local one, the way a site would commit it.
mkdir -p "${scratch}/source"
cp -a "${source_dir}/." "${scratch}/source/"
mkdir -p "${scratch}/source/themes/berg-docs"
(cd "${theme_dir}" && git ls-files --cached --others --exclude-standard -z -- style.css theme.json templates parts patterns | xargs -0 cp --parents -t "${scratch}/source/themes/berg-docs")
if [[ "${mixed}" == 1 ]]; then
	cp -a "${theme_dir}/fixtures/mixed-overlay/content" "${theme_dir}/fixtures/mixed-overlay/.staticberg" "${scratch}/source/"
fi
python3 -I - "${scratch}/source/.staticberg/site.json" "${theme_dir}/fixtures/mixed-overlay/site.overlay.json" "${mixed}" <<'PY'
import json, sys

path = sys.argv[1]
with open(path, encoding="utf-8") as handle:
    settings = json.load(handle)
settings["theme"] = {"source": "local", "slug": "berg-docs"}
if sys.argv[3] == "1":
    with open(sys.argv[2], encoding="utf-8") as overlay:
        for key, value in json.load(overlay)["site"].items():
            settings["site"][key] = value
with open(path, "w", encoding="utf-8") as handle:
    json.dump(settings, handle, indent=4)
PY

docker exec "${container}" mkdir -p "${remote}"
docker cp "${scratch}/source" "${container}:${remote}/source"

# The wp-env site is disposable: ci-build wipes it and installs the theme.
(cd "${plugin_dir}" && npx wp-env run cli wp --user=admin staticberg ci-build \
	--source="${remote}/source" --destination="${destination}" --output="${remote}/site" --yes)

docker cp "${container}:${remote}/site" "${output}"
echo "Built ${output}"
