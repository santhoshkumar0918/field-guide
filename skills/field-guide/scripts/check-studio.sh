#!/usr/bin/env bash
set -euo pipefail

# Read-only post-build auditor for generated Field Guide studios.
# Never modifies, deletes, or downloads anything.

usage() {
  printf 'Usage: %s <studio-dir>\n' "$0" >&2
  exit 1
}

if [[ "$#" -ne 1 ]]; then
  usage
fi

STUDIO_DIR="$1"

if [[ ! -d "${STUDIO_DIR}" ]]; then
  printf 'FAIL: Directory does not exist: %s\n' "${STUDIO_DIR}" >&2
  exit 1
fi

PASS_COUNT=0
FAIL_COUNT=0

pass() {
  PASS_COUNT=$((PASS_COUNT + 1))
  printf 'PASS: %s\n' "$1"
}

fail() {
  FAIL_COUNT=$((FAIL_COUNT + 1))
  printf 'FAIL: %s\n' "$1" >&2
}

# 1. Verify package.json exists
if [[ -f "${STUDIO_DIR}/package.json" ]]; then
  pass "package.json present"
else
  fail "package.json missing in ${STUDIO_DIR}"
fi

# 2. Verify no .git directory inside generated studio
if [[ -e "${STUDIO_DIR}/.git" ]]; then
  fail "Unexpected .git directory found inside ${STUDIO_DIR}"
else
  pass "No nested .git directory inside studio"
fi

# 3. Verify no .env* files inside generated studio
ENV_FILES="$(find "${STUDIO_DIR}" -maxdepth 4 -path "*/node_modules" -prune -o -name ".env*" -print 2>/dev/null || true)"
if [[ -n "${ENV_FILES}" ]]; then
  fail "Found .env* file(s) inside studio: ${ENV_FILES}"
else
  pass "No .env* files inside studio"
fi

# 4 & 5. Check src/ if present
SRC_DIR="${STUDIO_DIR}/src"
if [[ -d "${SRC_DIR}" ]]; then
  LOOSE_HITS="$(grep -rnE "securityLevel[[:space:]]*:[[:space:]]*['\"]loose['\"]" "${SRC_DIR}" 2>/dev/null || true)"
  if [[ -n "${LOOSE_HITS}" ]]; then
    fail "Disallowed Mermaid securityLevel loose found in src/: ${LOOSE_HITS}"
  else
    pass "No Mermaid securityLevel loose in src/"
  fi

  UNSAFE_HITS="$(grep -rnE "(eval\(|new Function\(|child_process)" "${SRC_DIR}" 2>/dev/null || true)"
  if [[ -n "${UNSAFE_HITS}" ]]; then
    fail "Disallowed dynamic execution or child_process reference in src/: ${UNSAFE_HITS}"
  else
    pass "No eval(, new Function(, or child_process in src/"
  fi
else
  fail "src/ directory missing in ${STUDIO_DIR}"
fi

printf '\nSummary: %d passed, %d failed\n' "${PASS_COUNT}" "${FAIL_COUNT}"

if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
fi

exit 0
