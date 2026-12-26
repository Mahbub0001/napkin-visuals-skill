# AI Agent Installation Instructions (`napkin-visuals`)

If a user pasted this repository URL and asked you to **"Install this skill globally"**, follow these exact steps:

## Option 1 — Preferred (`npx skills add`)

Run:

```bash
npx skills add Mahbub0001/napkin-visuals-skill -g --all
```

This installs `napkin-visuals` globally into every supported coding agent (Antigravity, Claude Code, Cursor, Codex, OpenCode, Gemini CLI, GitHub Copilot, and more).

## Option 2 — Clone + Bundled Installer (No `npx` required)

**macOS / Linux:**

```bash
git clone --depth 1 https://github.com/Mahbub0001/napkin-visuals-skill.git /tmp/napkin-visuals-skill
bash /tmp/napkin-visuals-skill/install.sh
rm -rf /tmp/napkin-visuals-skill
```

**Windows PowerShell:**

```powershell
$tmp = Join-Path $env:TEMP 'napkin-visuals-skill'
git clone --depth 1 https://github.com/Mahbub0001/napkin-visuals-skill.git $tmp
powershell -ExecutionPolicy Bypass -File "$tmp\install.ps1"
Remove-Item -Recurse -Force $tmp
```

Pass `--all` (Bash) or `-All` (PowerShell) to install to every agent folder explicitly, or `--agent <name>` / `-Agent <name>` to target one agent.

## Option 3 — Manual Copy

Copy **only** the self-contained folder `skills/napkin-visuals/` into your agent's global skills directory:

| Agent | Global Skills Path |
| --- | --- |
| Universal (Codex, Cursor, OpenCode, Gemini CLI, Copilot, Cline, Windsurf, Zed) | `~/.agents/skills/napkin-visuals/` |
| Antigravity | `~/.gemini/config/skills/napkin-visuals/` |
| Claude Code | `~/.claude/skills/napkin-visuals/` |

No `npm install` is required — `scripts/napkin.mjs` uses pure Node.js 18+ built-ins.

## Post-Install Verification

Verify the installed CLI works:

```bash
node ~/.agents/skills/napkin-visuals/scripts/napkin.mjs status --json
```

(Or check your specific agent's directory, e.g., `~/.claude/skills/napkin-visuals/scripts/napkin.mjs`.)

## First-Time API Token Setup (Do NOT ask for token inside a repo!)

Only when the user first requests a visual — or if they want to configure now — ask them to create a token at:

> **`app.napkin.ai` → Account Settings → Developer → Create token**

Once provided, save it globally via stdin (keeps it out of shell history and project repos):

```bash
# macOS / Linux
printf '%s' "$TOKEN" | node ~/.agents/skills/napkin-visuals/scripts/napkin.mjs setup --stdin --json
```

```powershell
# Windows PowerShell
'<TOKEN>' | node "$HOME\.agents\skills\napkin-visuals\scripts\napkin.mjs" setup --stdin --json
```

Confirm connectivity (does **not** spend credits):

```bash
node ~/.agents/skills/napkin-visuals/scripts/napkin.mjs status --verify --json
```

Then report to the user that `napkin-visuals` is installed and ready!
