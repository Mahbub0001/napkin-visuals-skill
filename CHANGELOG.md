# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-12-26

### Added
- Self-contained `napkin-visuals` Agent Skill (`skills/napkin-visuals/SKILL.md`) compliant with `agentskills.io` and `npx skills add`.
- Zero-dependency pure Node.js 18+ CLI (`skills/napkin-visuals/scripts/napkin.mjs`) supporting `setup`, `status`, `styles`, `generate`, and `fetch`.
- Verified catalog of all 25 built-in Napkin AI styles plus all 15 earlier legacy style ID mappings (API v1.2.2) and custom Brand Studio `style_id` passthrough.
- Full async visual pipeline: `POST /v1/visual` → exponential backoff polling → authenticated download before 30-minute expiry → local save with structured JSON output.
- Rate-limit and error handling honoring `X-RateLimit-*`, `Retry-After`, and Napkin v1.2 error codes (`no_credits`, `token_revoked`, `too_many_failed_attempts`, `request_expired`, etc.).
- Local SHA-256 response cache (`--no-cache` to bypass) and `--dry-run` preview mode.
- Secret protection (`0600` POSIX config permissions, stdin setup, automatic token redaction) and filename path traversal defense.
- Cross-platform global installers (`install.sh`, `install.ps1`) and agent-readable `INSTALL.md`.
- Unit, mocked HTTP integration, and skill structure validation test suite (`node --test`).
- GitHub Actions CI matrix across Linux, Windows, and macOS (Node 20 & 22).
