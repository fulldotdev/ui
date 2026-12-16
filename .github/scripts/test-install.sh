#!/bin/bash
set -euo pipefail

# The shared job checks out only the merge commit. If the public base
# is unavailable, keep the full test.
base=$1
if ! git cat-file -e "$base^{commit}" 2>/dev/null && ! git fetch --no-tags --depth=1 origin "$base"; then
  exec vp run test:install
fi

# registry:check already verifies that public/r/styles matches the sources.
# This test installs those Astro files, never the React or Liquid registries.
if git diff --quiet "$base" HEAD -- \
  src/components/ui src/components/blocks src/components/examples \
  registry registry.json public/r/styles components.json \
  'scripts/registry-*.mjs' ':!scripts/registry-liquid.mjs' scripts/styles.mjs scripts/format-registry.mjs \
  scripts/test-install.mjs .github/scripts/test-install.sh .github/workflows/check.yml \
  .node-version pnpm-lock.yaml pnpm-workspace.yaml; then
  # Changesets bumps the version even when all dependencies are identical.
  before=$(git show "$base:package.json" | jq -S 'del(.version)')
  if [[ "$before" == "$(jq -S 'del(.version)' package.json)" ]]; then
    echo "Skipping install test: Astro registry and dependencies unchanged."
    exit 0
  fi
fi

exec vp run test:install
