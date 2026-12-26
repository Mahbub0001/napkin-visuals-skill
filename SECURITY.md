# Security Policy

## Credential Storage & Privacy

- Your Napkin AI API token is stored **only** in:
  - The `NAPKIN_API_KEY` environment variable, **or**
  - `~/.config/napkin-visuals/config.json` (permissions `0600` on POSIX, directory `0700`).
- This skill **never** writes tokens into your project repository, git history, or skill folder.
- Pass tokens via `--stdin` or `NAPKIN_API_KEY` so they stay out of shell history and process lists.
- All CLI logs, JSON outputs, and error messages mask/redact tokens automatically.
- `scripts/napkin.mjs` enforces:
  - Zero third-party npm dependencies (minimal supply-chain attack surface).
  - Strict filename sanitization against path traversal (`..`, path separators, null bytes, Windows reserved names).
  - Download URL host verification (refuses to send `Authorization` headers to any host other than `api.napkin.ai` or an explicitly configured loopback test server).
  - HTTP request timeouts on every call.

## Reporting a Vulnerability

Please report security issues privately via GitHub Security Advisories on this repository instead of opening a public issue.
