#!/usr/bin/env bash
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
tarball="$work/$(cd "$root" && npm pack --silent --ignore-scripts --pack-destination "$work")"

install_with() {
  mkdir "$work/$1"
  cd "$work/$1"
  echo '{"private":true}' > package.json
  npm install --no-audit --no-fund "$1" "$tarball"
}

install_with codemirror@5

install_with codemirror@6
node --input-type=module -e "const { solidity } = await import('codemirror-solidity/cm6'); solidity()"
