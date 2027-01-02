#!/usr/bin/env bash
set -euo pipefail

# Read-only post-build auditor for generated Field Guide studios.
# Never modifies, deletes, or downloads anything.

usage() {
  printf 'Usage: %s <studio-dir> [--url <http://localhost:3001>]\n' "$0" >&2
  exit 1
}

STUDIO_DIR=""
BASE_URL=""

while [[ "$#" -gt 0 ]]; do
  case "$1" in
    --url)
      if [[ "$#" -lt 2 ]]; then
        usage
      fi
      BASE_URL="$2"
      shift 2
      ;;
    --url=*)
      BASE_URL="${1#--url=}"
      shift
      ;;
    -h|--help)
      usage
      ;;
    -*)
      printf 'Unknown option: %s\n' "$1" >&2
      usage
      ;;
    *)
      if [[ -n "${STUDIO_DIR}" ]]; then
        usage
      fi
      STUDIO_DIR="$1"
      shift
      ;;
  esac
done

if [[ -z "${STUDIO_DIR}" ]]; then
  usage
fi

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

slug_in_list() {
  local needle
  local haystack
  needle="$1"
  haystack="$2"
  if [[ -z "${haystack}" ]]; then
    return 1
  fi
  printf '%s\n' "${haystack}" | grep -Fxq "${needle}"
}

extract_slugs_from_file() {
  local target_file
  target_file="$1"
  grep -oE "(^|[^A-Za-z0-9_])slug[[:space:]]*:[[:space:]]*['\"][A-Za-z0-9_-]+['\"]" "${target_file}" 2>/dev/null \
    | sed -E "s/.*slug[[:space:]]*:[[:space:]]*['\"]([^'\"]+)['\"]/\1/" \
    || true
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
ENV_FILES="$(find "${STUDIO_DIR}" -maxdepth 4 \( -path "*/node_modules" -o -path "*/.next" \) -prune -o -name ".env*" -print 2>/dev/null || true)"
if [[ -n "${ENV_FILES}" ]]; then
  fail "Found .env* file(s) inside studio: ${ENV_FILES}"
else
  pass "No .env* files inside studio"
fi

# 4. Security & Routing Checks under src/
SRC_DIR="${STUDIO_DIR}/src"
REGISTRY_SLUGS=""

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

  KATEX_TRUST_HITS="$(grep -rnE "trust[[:space:]]*:[[:space:]]*true" "${SRC_DIR}" 2>/dev/null || true)"
  if [[ -n "${KATEX_TRUST_HITS}" ]]; then
    fail "Disallowed KaTeX trust: true found in src/: ${KATEX_TRUST_HITS}"
  else
    pass "No KaTeX trust: true in src/"
  fi

  # 5. Next.js 15/16 App Router lesson page contract
  LESSON_PAGE="${SRC_DIR}/app/lessons/[slug]/page.tsx"
  if [[ -f "${LESSON_PAGE}" ]]; then
    pass "src/app/lessons/[slug]/page.tsx present"

    if grep -qE "await[[:space:]]+params" "${LESSON_PAGE}"; then
      pass "src/app/lessons/[slug]/page.tsx awaits params"
    else
      fail "src/app/lessons/[slug]/page.tsx is missing 'await params' (Next.js 15/16 async params contract)"
    fi

    if grep -q "generateStaticParams" "${LESSON_PAGE}"; then
      pass "src/app/lessons/[slug]/page.tsx exports generateStaticParams"
    else
      fail "src/app/lessons/[slug]/page.tsx is missing generateStaticParams"
    fi
  else
    fail "Missing dynamic lesson route: src/app/lessons/[slug]/page.tsx"
  fi

  # 6. Branded not-found.tsx
  if [[ -f "${SRC_DIR}/app/not-found.tsx" ]]; then
    pass "src/app/not-found.tsx present"
  else
    fail "Missing branded src/app/not-found.tsx"
  fi

  # 7. Extract registry slugs (authoritative from registry.ts, falling back to src/lessons/* only if registry.ts imports metas)
  REGISTRY_FILE="${SRC_DIR}/lessons/registry.ts"
  if [[ -f "${REGISTRY_FILE}" ]]; then
    REGISTRY_SLUGS="$(extract_slugs_from_file "${REGISTRY_FILE}" | sort -u || true)"
    if [[ -z "${REGISTRY_SLUGS}" ]] && [[ -d "${SRC_DIR}/lessons" ]]; then
      RAW_LESSON_SLUGS=""
      for lesson_file in "${SRC_DIR}/lessons/"*.ts "${SRC_DIR}/lessons/"*.tsx; do
        if [[ -f "${lesson_file}" ]] && [[ "${lesson_file}" != "${REGISTRY_FILE}" ]]; then
          FILE_SLUGS="$(extract_slugs_from_file "${lesson_file}")"
          if [[ -n "${FILE_SLUGS}" ]]; then
            RAW_LESSON_SLUGS="${RAW_LESSON_SLUGS}"$'\n'"${FILE_SLUGS}"
          fi
        fi
      done
      REGISTRY_SLUGS="$(printf '%s\n' "${RAW_LESSON_SLUGS}" | sed '/^$/d' | sort -u || true)"
    fi
  else
    fail "Missing src/lessons/registry.ts"
  fi

  # 8. Glossary lessonSlug / lesson reference check
  GLOSSARY_FILE="${SRC_DIR}/data/glossary.ts"
  if [[ -f "${GLOSSARY_FILE}" ]]; then
    GLOSSARY_SLUGS="$(
      grep -oE "(^|[^A-Za-z0-9_])(relatedLessonSlug|lessonSlug|lesson)[[:space:]]*:[[:space:]]*['\"][A-Za-z0-9_-]+['\"]" "${GLOSSARY_FILE}" 2>/dev/null \
        | sed -E "s/.*:[[:space:]]*['\"]([^'\"]+)['\"]/\1/" \
        | sort -u \
        || true
    )"
    if [[ -n "${GLOSSARY_SLUGS}" ]]; then
      BROKEN_GLOSSARY=""
      while IFS= read -r g_slug; do
        if [[ -n "${g_slug}" ]] && ! slug_in_list "${g_slug}" "${REGISTRY_SLUGS}"; then
          BROKEN_GLOSSARY="${BROKEN_GLOSSARY} ${g_slug}"
        fi
      done <<< "${GLOSSARY_SLUGS}"

      if [[ -n "${BROKEN_GLOSSARY}" ]]; then
        fail "Glossary references unknown lesson slug(s):${BROKEN_GLOSSARY}"
      else
        pass "All glossary lessonSlug references match registry"
      fi
    else
      pass "No glossary lessonSlug references to check"
    fi
  fi

  # 9. Hardcoded /lessons/<literal-slug> check across src/
  HARDCODED_SLUGS="$(
    grep -rohE "/lessons/[A-Za-z0-9_-]+" "${SRC_DIR}" 2>/dev/null \
      | sed 's|^/lessons/||' \
      | sort -u \
      || true
  )"
  if [[ -n "${HARDCODED_SLUGS}" ]]; then
    BROKEN_LINKS=""
    while IFS= read -r h_slug; do
      if [[ -z "${h_slug}" ]] || [[ "${h_slug}" == "does-not-exist" ]]; then
        continue
      fi
      if ! slug_in_list "${h_slug}" "${REGISTRY_SLUGS}"; then
        BROKEN_LINKS="${BROKEN_LINKS} /lessons/${h_slug}"
      fi
    done <<< "${HARDCODED_SLUGS}"

    if [[ -n "${BROKEN_LINKS}" ]]; then
      fail "Hardcoded /lessons/<slug> link(s) missing from registry:${BROKEN_LINKS}"
    else
      pass "All hardcoded /lessons/<slug> links match registry"
    fi
  else
    pass "No broken hardcoded /lessons/<slug> links in src/"
  fi
else
  fail "src/ directory missing in ${STUDIO_DIR}"
fi

# 10. Optional live HTTP route check when --url is provided
if [[ -n "${BASE_URL}" ]]; then
  CLEAN_URL="${BASE_URL%/}"
  if ! ROOT_CODE="$(curl -sS -o /dev/null -w "%{http_code}" "${CLEAN_URL}/")"; then
    ROOT_CODE="000"
  fi
  if [[ "${ROOT_CODE}" == "200" ]]; then
    pass "HTTP 200 ${CLEAN_URL}/"
  else
    fail "HTTP ${ROOT_CODE} (expected 200) for ${CLEAN_URL}/"
  fi

  if [[ -z "${REGISTRY_SLUGS}" ]]; then
    fail "No lesson slugs found in registry to verify against ${CLEAN_URL}"
  else
    while IFS= read -r r_slug; do
      if [[ -z "${r_slug}" ]]; then
        continue
      fi
      if ! LESSON_CODE="$(curl -sS -o /dev/null -w "%{http_code}" "${CLEAN_URL}/lessons/${r_slug}")"; then
        LESSON_CODE="000"
      fi
      if [[ "${LESSON_CODE}" == "200" ]]; then
        pass "HTTP 200 ${CLEAN_URL}/lessons/${r_slug}"
      else
        fail "HTTP ${LESSON_CODE} (expected 200) for ${CLEAN_URL}/lessons/${r_slug}"
      fi
    done <<< "${REGISTRY_SLUGS}"
  fi
fi

printf '\nSummary: %d passed, %d failed\n' "${PASS_COUNT}" "${FAIL_COUNT}"

if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
fi

exit 0
