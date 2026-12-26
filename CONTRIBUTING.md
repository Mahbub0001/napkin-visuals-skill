# Contributing

Thanks for helping improve `napkin-visuals-skill`!

## Ground Rules

- Keep `skills/napkin-visuals/` **100% self-contained** — `npx skills add` only copies that directory.
- Keep **zero runtime dependencies** in `package.json` and `skills/napkin-visuals/scripts/napkin.mjs`.
- Verify any API or style changes against the live official docs at `https://api.napkin.ai/`.
- Never commit API keys, `.env` files, or private generated assets.

## Local Development

```bash
npm run lint
npm test
npx --yes skills add . --list
```

## Pull Requests

1. Fork the repo and create a feature branch.
2. Add or update automated tests in `tests/` (Node's built-in `node --test`).
3. Ensure `npm run lint` and `npm test` pass cleanly.
4. Open a PR using conventional commit style (`feat:`, `fix:`, `docs:`, `test:`).
