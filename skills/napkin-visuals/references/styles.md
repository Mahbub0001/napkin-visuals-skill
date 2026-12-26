# Napkin AI Verified Styles Catalog (API v1.2.2)

All 25 built-in style IDs verified directly against `https://api.napkin.ai/docs/styles`. You can pass a style **name** (e.g. `"Slate Brief"`), **slug** (e.g. `slate-brief`), **ID**, or **custom Brand Studio ID** to `--style`.

Fetch the live list anytime with:

```bash
node scripts/napkin.mjs styles --live --json
```

## Formal Styles (9) — Architecture, Docs, Executive Decks

| Style Name | Description | `style_id` | Best For |
| --- | --- | --- | --- |
| **Pure Outline** | Minimal black strokes for clear, polished structure. | `CSQQ4VB1DGPP4V31CDNJTVKFBXK6JV3C5NS34` | RFCs, clean technical docs |
| **Ink Study** | Black ink in solid and washed tones for crisp, confident structure. | `D5Q6PBBKEHTP8Y9DE8S0` | Editorial docs, high-contrast prints |
| **Quiet Accent** | Subtle cool tones for clean professional notes. | `CSQQ4VB1DGPPRTB7D1T2TWHJ` | Internal wikis, SOPs |
| **Plum Monochrome** | One refined hue for focused presentations. | `CSQQ4VB1DGPQ6TBECXP6ABB3DXP6YWHDE8S0` | Executive briefs, single-tone decks |
| **Boardroom Calm** | Soft neutrals and gold for business diagrams. | `CSQQ4VB1DGPPTVVEDXHPGWKFDNJJTSKCC5T2TWHJ` | Investor decks, strategy slides |
| **Gilded Stone** | Stone grays with soft gold washes for refined business stories. | `CXMPRS35CGPQ6X3FDSJJTWHJ` | Annual reports, consulting decks |
| **Slate Brief** | Cool slate-blue accents on white for clean, professional notes. | `CSQQ4VB1DGPK4BB3DXP6YWHDE8S0` | Engineering READMEs, SaaS docs |
| **Warm Ledger** | Warm coral accents on deep espresso for confident, editorial decks. | `CSQQ4VB1DGPK6BB3DXP6YWHDE8S0` | Dark-theme keynote slides |
| **Deep Teal** | Cool teal depths for polished, focused presentations. | `CSQQ4VB1DGPK8BB3DXP6YWHDE8S0` | Product strategy, enterprise decks |

## Colorful Styles (9) — Blogs, Launches, Product Visuals

| Style Name | Description | `style_id` | Best For |
| --- | --- | --- | --- |
| **Spectrum Lines** | Bright arcs and crisp strokes for bold, upbeat notes. | `CDQPRVVJCSTPRBBCD5Q6AWSDE8S0` | Launch posts, marketing diagrams |
| **Night Spectrum** | Neon linework on deep charcoal for ideas with spark. | `CDQPRVVJCSTPRBBCD5Q6AWSDCHGQ4TSDE8S0` | Dark hero visuals, dev talks |
| **Soft Spectrum** | Airy color washes for calm, cheerful planning. | `CDQPRVVJCSTPRBBKDXK78BBJ68` | Onboarding guides, educational posts |
| **Twilight Spectrum** | Gentle rainbow strokes glowing over a dark canvas. | `CDQPRVVJCSTPRBBKDXK78BB4C5S6PBBJ68` | Dark-mode articles, keynotes |
| **Electric Canvas** | High-energy color fields for lively notes. | `CDQPRVVJCSTPRBB6DHGQ8BBJ68` | Social graphics, workshops |
| **Radiant Blocks** | Bold filled shapes with warm, graphic punch. | `CDQPRVVJCSTPRBB6D5P6RSB45NS34` | Feature callouts, pitch decks |
| **Verdant Blend** | Earthy gradients for grounded, thoughtful diagrams. | `CDQPRVVJCSTPRBB7E9GP8TB5DST2TWHJ` | Sustainability, growth, ecosystems |
| **Amber Harvest** | Olive, gold and terracotta gradients for warm, inviting stories. | `C5PP4SBJ5NM62WKPCNSQ8BBJ68` | Case studies, editorial visuals |
| **Ember Glow** | Warm gradients on plum shadow for dramatic focus. | `CDQPRVVJCSTPRBB7E9GP8TB5DST2TS31E9NJTWHJ` | Dramatic dark slides, announcements |

## Hand-drawn Styles (3) — Architecture Sketches & Workshops

| Style Name | Description | `style_id` | Best For |
| --- | --- | --- | --- |
| **Hand-Tinted** | Loose hand-drawn lines with soft, creative color. | `D1GPWS1DCDQPRVVJCSTPRBBJ68` | Ideation notes, storytelling |
| **Blueprint Sketch** | White hand-drawn lines on deep blue for clear, architectural thinking. | `D1GPWS1DDHMPWSBK5NS34` | System design sketches, engineering blogs |
| **Architect's Plan** | Serif type and pale linework on deep blue for structured, technical stories. | `C5S66T39EHJP6X3K5NR6RRBE5NS34` | Technical specs, infrastructure diagrams |

## Casual Styles (2) — Friendly Planning & Brainstorming

| Style Name | Description | `style_id` | Best For |
| --- | --- | --- | --- |
| **Pastel Field** | Muted blocks and warm edges for playful thinking. | `CDGQ6XB1DGPQ6VV6EGPQ4CG` | Team retros, brainstorms |
| **Sunlit Layers** | Soft stacked color for friendly, easygoing visuals. | `CDGQ6XB1DGPPCTBCDHJP8BBJ68` | Tutorials, explainer posts |

## Monochrome Styles (2) — Academic Papers & Minimalist Print

| Style Name | Description | `style_id` | Best For |
| --- | --- | --- | --- |
| **Violet Focus** | A deep monochrome field for sharp, focused work. | `DNQPWVV3D1S6YVB55NK6RRBM5NS34` | Research summaries, dark slides |
| **Silver Signal** | Grayscale clarity with one vivid point of focus. | `CXS62Y9DCSQP6XBK5NS34` | Academic papers, subtle print diagrams |

## Earlier Legacy Style IDs (15)

These earlier IDs still work in API v1.2.2 and render using the refreshed style below without emitting an `invalid_style_id` warning:

| Earlier ID | Earlier Name | Renders As |
| --- | --- | --- |
| `CDQPRVVJCSTPRBBCD5Q6AWR` | Vibrant Strokes | Spectrum Lines |
| `CDQPRVVJCSTPRBBKDXK78` | Glowful Breeze | Soft Spectrum |
| `CDQPRVVJCSTPRBB6DHGQ8` | Bold Canvas | Electric Canvas |
| `CDQPRVVJCSTPRBB6D5P6RSB4` | Radiant Blocks | Radiant Blocks |
| `CDQPRVVJCSTPRBB7E9GP8TB5DST0` | Pragmatic Shades | Verdant Blend |
| `CDGQ6XB1DGPQ6VV6EG` | Carefree Mist | Pastel Field |
| `CDGQ6XB1DGPPCTBCDHJP8` | Lively Layers | Sunlit Layers |
| `D1GPWS1DCDQPRVVJCSTPR` | Artistic Flair | Hand-Tinted |
| `D1GPWS1DDHMPWSBK` | Sketch Notes | Blueprint Sketch |
| `CSQQ4VB1DGPP4V31CDNJTVKFBXK6JV3C` | Elegant Outline | Pure Outline |
| `CSQQ4VB1DGPPRTB7D1T0` | Subtle Accent | Quiet Accent |
| `CSQQ4VB1DGPQ6TBECXP6ABB3DXP6YWG` | Monochrome Pro | Plum Monochrome |
| `CSQQ4VB1DGPPTVVEDXHPGWKFDNJJTSKCC5T0` | Corporate Clean | Boardroom Calm |
| `DNQPWVV3D1S6YVB55NK6RRBM` | Minimal Contrast | Violet Focus |
| `CXS62Y9DCSQP6XBK` | Silver Beam | Silver Signal |

## Custom Brand Studio Styles

1. Open `app.napkin.ai` and create a custom style in the Brand / Style editor.
2. Copy its Brand ID (shown in the app).
3. Pass that ID directly: `--style <YOUR_BRAND_ID>`.

> Note: Custom fonts inside custom styles are **not** supported in `ppt` exports (standard web fonts are substituted). `svg` and `png` exports support custom fonts.
