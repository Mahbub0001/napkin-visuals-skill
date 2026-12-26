<div align="center">

# Napkin Visuals Skill

**Turn any prompt, codebase, or markdown doc into stunning diagrams, flowcharts, comparison charts, mind maps, and presentation slides — from inside any AI coding agent.**

[![CI](https://github.com/Mahbub0001/napkin-visuals-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/Mahbub0001/napkin-visuals-skill/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/Node.js-%E2%89%A518-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)
[![Agent Skills Standard](https://img.shields.io/badge/standard-agentskills.io-8A2BE2)](https://agentskills.io)
[![skills.sh](https://img.shields.io/badge/install-npx%20skills%20add-black)](https://skills.sh)

</div>

---

## Why This Skill?

- **Universal Agent Support:** Works out of the box in **Antigravity, Claude Code, Cursor, Codex, OpenCode, Gemini CLI, GitHub Copilot**, and any agent compatible with [`agentskills.io`](https://agentskills.io).
- **Zero Dependencies:** Pure Node.js 18+ built-ins (`fetch`, `fs`, `path`, `os`, `crypto`). No `npm install`, no bloat.
- **Frictionless Onboarding:** First time you ask for a diagram, your agent cleanly prompts you for your Napkin AI token, stores it globally with `0600` permissions (never inside your repo), verifies connectivity for free, and immediately generates your visual.
- **Verified Against Napkin API v1.2.2:** Ships with all **25 built-in styles**, all **15 earlier legacy ID mappings**, custom Brand Studio support, `X-RateLimit-*` / `Retry-After` handling, and structured error recovery.
- **Credit-Safe by Design:** Includes a local SHA-256 request cache (`--no-cache` to bypass), `--dry-run` preview mode, and `fetch --request-id` resume so timed-out jobs are never double-charged.

---

## 30-Second Quick Start

### Option A — One Command (Recommended)

```bash
npx skills add Mahbub0001/napkin-visuals-skill -g --all
```

### Option B — Paste Into Any AI Agent

Copy this prompt into **Claude Code, Antigravity, Cursor, Codex, OpenCode, Gemini CLI, or Copilot**:

> Install this skill globally from https://github.com/Mahbub0001/napkin-visuals-skill following its `INSTALL.md`.

### Option C — Direct Installer Script

```bash
# macOS / Linux
git clone --depth 1 https://github.com/Mahbub0001/napkin-visuals-skill.git && bash napkin-visuals-skill/install.sh

# Windows PowerShell
git clone --depth 1 https://github.com/Mahbub0001/napkin-visuals-skill.git; .\napkin-visuals-skill\install.ps1
```

---

## First-Time Token Setup

The first time you ask your agent for a diagram, flowchart, chart, mind map, or slide visual, it detects if your token is missing and guides you automatically:

1. Visit **`app.napkin.ai` → Account Settings → Developer → Create token**.
2. Paste it when your agent asks — it stores it globally via `--stdin` at `~/.config/napkin-visuals/config.json` (never inside your project).
3. You can also set the `NAPKIN_API_KEY` environment variable directly.

---

## Supported Agents

| Agent | Global Install Path | `npx skills add` | Bundled Installer |
| --- | --- | :---: | :---: |
| **Antigravity** | `~/.gemini/config/skills/` | ✅ | ✅ |
| **Claude Code** | `~/.claude/skills/` | ✅ | ✅ |
| **Cursor** | `~/.agents/skills/` (or `~/.cursor/skills/`) | ✅ | ✅ |
| **Codex** | `~/.agents/skills/` (or `~/.codex/skills/`) | ✅ | ✅ |
| **OpenCode** | `~/.agents/skills/` (or `~/.config/opencode/skills/`) | ✅ | ✅ |
| **Gemini CLI** | `~/.agents/skills/` (or `~/.gemini/skills/`) | ✅ | ✅ |
| **GitHub Copilot** | `~/.agents/skills/` (or `~/.copilot/skills/`) | ✅ | ✅ |

---

## Visual Showcase

> *Note: The SVGs below are illustrative layout mockups showing how prompts map to Napkin styles. Live visuals are rendered directly by `api.napkin.ai` using your token.*

### Architecture Diagram — *"Slate Brief"*
> **Prompt:** "Create a clean horizontal architecture diagram of our event-driven order platform (Clients → API Gateway → Core Services → Kafka → Storage) and embed it in our README."

![Architecture diagram example](./assets/examples/architecture-example.svg)

### CI/CD Workflow Flowchart — *"Blueprint Sketch"*
> **Prompt:** "Visualize our pull request release pipeline from Open PR to Production using Blueprint Sketch style as an SVG."

![CI/CD workflow flowchart example](./assets/examples/workflow-example.svg)

### Comparison Chart — *"Spectrum Lines"*
> **Prompt:** "Generate a comparison visual of SQLite vs PostgreSQL for side projects."

![Comparison chart example](./assets/examples/comparison-example.svg)

### Presentation Slide Visual — *"Boardroom Calm"*
> **Prompt:** "Create a slide visual explaining why engineering teams automate visual documentation, formatted for PowerPoint."

![Presentation slide visual example](./assets/examples/slide-visual-example.svg)

---

## CLI Usage (Standalone)

You can also invoke the zero-dependency CLI directly:

```bash
# Check token status (--verify tests live connectivity without spending credits)
node skills/napkin-visuals/scripts/napkin.mjs status --verify --json

# Browse all 25 verified styles (offline or --live)
node skills/napkin-visuals/scripts/napkin.mjs styles --category formal

# Dry-run preview without spending credits
node skills/napkin-visuals/scripts/napkin.mjs generate \
  --content "1. Ingest -> 2. Transform -> 3. Serve" \
  --style "Slate Brief" --format svg --dry-run

# Generate SVG / PNG / PPT
node skills/napkin-visuals/scripts/napkin.mjs generate \
  --content "1. Ingest -> 2. Transform -> 3. Serve" \
  --style "Slate Brief" --format svg --lang en-US \
  --visual-query flowchart --orientation horizontal \
  --out ./docs/assets --name pipeline --json

# Resume a timed-out request without double-charging
node skills/napkin-visuals/scripts/napkin.mjs fetch --request-id <id> --format svg --out ./docs/assets
```

---

## Repository Structure

```text
skills/napkin-visuals/          # 100% self-contained Agent Skill (copied by npx skills add)
├── SKILL.md                    # Concise instructions & trigger-rich frontmatter
├── scripts/napkin.mjs          # Zero-dependency Node.js 18+ CLI
└── references/
    ├── styles.md               # All 25 verified styles + 15 legacy IDs + Brand Studio
    ├── prompt-patterns.md      # 7 battle-tested text templates for crisp visuals
    └── api-errors.md           # Verified Napkin API v1.2.2 error & rate-limit matrix
install.sh / install.ps1        # Cross-platform global installers
INSTALL.md                      # Step-by-step instructions read directly by AI agents
tests/                          # Unit, mocked HTTP integration & skill structure tests
.github/workflows/ci.yml        # Linux / Windows / macOS × Node 20 & 22 CI
```

---

## Security & Privacy

- **Zero repo leakage:** API tokens live only in `NAPKIN_API_KEY` or `~/.config/napkin-visuals/config.json` (`0600` POSIX permissions).
- **Zero history leakage:** `setup --stdin` reads tokens from stdin; tokens are masked/redacted from all outputs and errors.
- **Zero third-party deps:** Pure Node.js standard library — tiny auditable surface area.
- **Hardened I/O:** Filename sanitization blocks path traversal and Windows reserved names; file downloads refuse to send bearer tokens to untrusted hosts; every request enforces timeouts.

See [SECURITY.md](SECURITY.md) for details.

---

## Development

```bash
npm run lint
npm test
npx --yes skills add . --list
```

## License

MIT © [Mahbub0001](LICENSE)
