---
name: napkin-visuals
description: Generate crisp diagrams, flowcharts, workflow diagrams, system architecture diagrams, comparison charts, mind maps, timelines, infographics, and PowerPoint slide visuals using the Napkin AI API. Use when the user asks to visualize concepts, turn notes/code/docs into SVG, PNG, or PPT graphics, or embed visual diagrams into Markdown or README files.
license: MIT
compatibility: Requires Node.js 18+ and internet access to api.napkin.ai (zero npm dependencies).
metadata:
  author: Mahbub0001
  version: "1.0.0"
---

# Napkin AI Visuals

Turn structured text, code flows, architecture notes, and concepts into polished **SVG**, **PNG**, or **PPT** visuals via the bundled zero-dependency CLI `scripts/napkin.mjs`.

## When to Use

- System architecture diagrams, API/data-flow diagrams, or service maps
- Flowcharts, decision trees, CI/CD pipelines, or workflow diagrams
- Comparison matrices, feature tables, pros/cons visuals
- Timelines, roadmaps, launch phases, or mind maps
- Presentation slide graphics (`--format ppt` or widescreen SVG/PNG)
- Embedding visuals directly into `README.md`, docs, or blog posts

Do **not** use for writing code, fixing bugs, or generating photorealistic images.

## First-Time API Key Onboarding

Every generation call reads `NAPKIN_API_KEY` from the environment or global config (`~/.config/napkin-visuals/config.json`). **Never** save API keys inside a project repository or inside this skill folder.

1. Run your requested `generate` command (or `node <skill-dir>/scripts/napkin.mjs status --json`).
2. If the CLI exits with code `2` and `"code": "MISSING_API_KEY"`:
   - Ask the user for their Napkin AI API token.
   - Tell them exactly where to create one: **`app.napkin.ai` → Account Settings → Developer → Create token** (Team Space users: Team Space Settings → Developers).
3. Once the user provides the token, save it **globally via stdin** (keeps tokens out of shell history and logs):
   - **macOS / Linux:** `printf '%s' "$TOKEN" | node <skill-dir>/scripts/napkin.mjs setup --stdin --json`
   - **Windows PowerShell:** `'<TOKEN>' | node <skill-dir>/scripts/napkin.mjs setup --stdin --json`
4. Verify connectivity without spending credits: `node <skill-dir>/scripts/napkin.mjs status --verify --json`.
5. Immediately continue generating the visual the user asked for.

## Prompt Engineering Rules

Napkin produces drastically cleaner visuals when you distill raw code, docs, or prose into short, structured hierarchy:

- **One visual = one clear idea.** Keep content scannable (typically 4–8 nodes or 3–5 grouped sections).
- **Use explicit headings, arrows, or numbered steps** (`1. Ingest -> 2. Transform -> 3. Store`).
- **Keep labels short** (3–8 words per node); move background narrative into `--context "..."` so it guides layout without cluttering the graphic.
- **Add a layout hint** via `--visual-query` when requesting a single visual (e.g., `flowchart`, `mindmap`, `timeline`, `comparison`, `pyramid`, `cycle`).
- **Verify content has words:** Napkin rejects punctuation-only text and payloads above 100,000 bytes.
- See `references/prompt-patterns.md` for copy-ready templates for all 7 diagram types.

## Style Selection Matrix

Resolve styles by name, slug, ID, or custom Brand Studio ID. Full catalog of all 25 verified styles (plus 15 earlier legacy IDs) is in `references/styles.md`.

| Use Case | Recommended Styles | Category |
| --- | --- | --- |
| Software architecture, RFCs, technical docs | `Slate Brief`, `Pure Outline`, `Ink Study`, `Quiet Accent` | `formal` |
| Engineering deep-dives & dark blue specs | `Blueprint Sketch`, `Architect's Plan` | `hand-drawn` |
| Blog posts, launches, upbeat product decks | `Spectrum Lines`, `Soft Spectrum`, `Radiant Blocks` | `colorful` |
| Dark-mode slides or neon hero visuals | `Night Spectrum`, `Twilight Spectrum`, `Ember Glow` | `colorful` |
| Executive summaries & investor decks | `Boardroom Calm`, `Gilded Stone`, `Deep Teal`, `Warm Ledger` | `formal` |
| Academic papers, minimalist print | `Silver Signal`, `Violet Focus` | `monochrome` |
| Brainstorming, workshops, casual notes | `Pastel Field`, `Sunlit Layers`, `Hand-Tinted` | `casual` / `hand-drawn` |

## CLI Command Reference

All commands run with pure Node.js 18+ (`<skill-dir>` is this skill's installed directory):

```bash
# Check config (add --verify to test token live via free GET /v1/styles)
node <skill-dir>/scripts/napkin.mjs status --json

# List styles offline (filter by category, include legacy IDs, or query live)
node <skill-dir>/scripts/napkin.mjs styles --category formal --json

# Preview validated payload without spending credits
node <skill-dir>/scripts/napkin.mjs generate --content "..." --style "Slate Brief" --dry-run --json

# Generate SVG (best for READMEs/docs/scalable web)
node <skill-dir>/scripts/napkin.mjs generate \
  --content "1. Client -> 2. API Gateway -> 3. Worker -> 4. Postgres" \
  --format svg --style "Slate Brief" --lang en-US \
  --visual-query flowchart --orientation horizontal \
  --out ./docs/assets --name system-flow --json

# Generate PNG with transparent background and custom width
node <skill-dir>/scripts/napkin.mjs generate \
  --content-file ./notes.md --format png --width 1600 --transparent \
  --style "Boardroom Calm" --out ./assets --name overview --json

# Resume a timed-out job without double-charging credits
node <skill-dir>/scripts/napkin.mjs fetch --request-id <id> --format svg --out ./assets --json
```

Useful flags: `--variations <1-4>`, `--color-mode light|dark|both`, `--text-extraction-mode auto|rewrite|preserve`, `--sort-strategy relevance|random|variation`, `--no-cache`, `--context "..."`.

Identical requests hit the local SHA-256 cache under `~/.config/napkin-visuals/cache/` to avoid wasting credits. Pass `--no-cache` to force a fresh generation.

## Multi-Slide Deck Workflow

1. Outline 1 key message per slide (title + 3–5 concise bullets).
2. Pick **one consistent `--style`** across the deck so visuals feel cohesive.
3. Generate each slide with `--format ppt` (editable PowerPoint) or `--format svg` / `--format png --width 1920 --orientation horizontal` for slide embedding.
4. Keep names ordered (`slide-01-problem`, `slide-02-architecture`, `slide-03-roadmap`).
5. Inspect any `warnings` array in the JSON output before reporting success (e.g., `invalid_style_id` means Napkin fell back to default style).

## Post-Generation Markdown Embedding

Always use the relative path returned in JSON (`files[].relativePath`):

```markdown
![System architecture flow](./docs/assets/system-flow.svg)
```

- Prefer `svg` for GitHub READMEs and documentation (crisp at every zoom level).
- Prefer `png` when targeting dark/light transparency or platforms that block SVG.
- Generated download URLs expire **30 minutes** after completion; the CLI always downloads files locally right away.

## Error Recovery

Full verified table of all Napkin API v1.2 error codes and rate-limit behavior: `references/api-errors.md`.

- **`MISSING_API_KEY` (exit 2):** Follow First-Time Onboarding above.
- **`no_credits` / `generation_limit_exceeded` (402):** Do **not** retry. Inform the user to top up or contact `api@napkin.ai`.
- **`invalid_token` / `token_revoked` / `token_expired` (401/403):** Do **not** retry. Ask user for a fresh token from `app.napkin.ai`.
- **`rate_limit_exceeded` (429):** CLI automatically waits `Retry-After` and retries.
- **`too_many_failed_attempts` (429):** Do **not** retry; fix the invalid token first.
- **`request_expired` (410):** Files purged after 30 minutes; generate a fresh visual.
- **`POLL_TIMEOUT`:** Do **not** blindly re-run `generate` (may double-charge). Run `fetch --request-id <id>` first.
