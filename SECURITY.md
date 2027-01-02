# Security Policy

Field Guide converts untrusted external material—cloned repositories, READMEs, code comments, lecture transcripts, PDFs, and web documentation—into a local Next.js application. Because source material can contain prompt injections, credentials, or unsafe patterns, Field Guide enforces strict containment boundaries.

---

## Threat Model

1. **Prompt Injection in Studied Sources:** Malicious instructions embedded inside third-party code comments, READMEs, or transcripts attempting to hijack agent behavior, exfiltrate secrets, or alter unrelated files.
2. **Secret & Credential Exposure:** Accidental reading or embedding of `.env*`, SSH keys, cloud tokens, or personal host paths into generated lessons or glossary entries.
3. **Source Repository Mutation:** Writing generated files, dependencies, or build artifacts inside the repository being studied.
4. **DOM XSS & Unsafe Execution:** Injecting unsanitized HTML/scripts via Mermaid diagrams (`securityLevel: "loose"`), `eval()`, or dynamic script execution in the generated Next.js app.
5. **Supply-Chain Bloat:** Installing arbitrary packages or executing remote `curl | bash` commands suggested by untrusted docs.

---

## What `field-guide` Will NEVER Do

- **Never** modify, commit to, or scaffold inside an active source Git repository.
- **Never** inspect or copy `.env*`, `*.pem`, `*.key`, `*.p12`, `~/.ssh`, `~/.aws`, `~/.gnupg`, browser profiles, or credential files.
- **Never** embed personal home-directory paths, API keys, or private tokens in generated code or documentation.
- **Never** install runtime dependencies beyond Next.js/React/Tailwind, `framer-motion`, `lucide-react`, `mermaid` (plus `katex` on-demand only for math-heavy sources).
- **Never** configure Mermaid with `securityLevel: "loose"`, configure KaTeX with `trust: true`, or render untrusted input with `dangerouslySetInnerHTML`.
- **Never** execute `eval()`, `new Function()`, `child_process`, or outbound network telemetry inside the generated studio.
- **Never** store secrets, credentials, or raw source files in `localStorage`.

---

## Post-Build Audit

Run the bundled read-only auditor against any generated studio:

```bash
bash skills/field-guide/scripts/check-studio.sh <studio-dir>
```

---

## Reporting a Vulnerability

If you discover a security vulnerability in `field-guide` (such as a prompt-injection bypass, path-containment flaw, or generated-app XSS vector), **do not open a public GitHub issue**.

Instead, report it privately via **GitHub Security Advisories** on the `santhoshkumar0918/field-guide` repository (`Security -> Advisories -> Report a vulnerability`).

Please include:
- A concise description of the vulnerability and affected file(s).
- Minimal reproduction steps or an adversarial test case.
- Potential impact and suggested mitigation, if known.

We aim to acknowledge reports within 72 hours and coordinate a fix before public disclosure.
