# Napkin AI Prompt Engineering Patterns

Structure your input cleanly before calling `scripts/napkin.mjs generate`. Short, hierarchical text yields dramatically better visuals than raw paragraphs or code dumps.

## 1. Flowchart / Process (`--visual-query flowchart`)

```text
Title: Pull Request Release Pipeline
1. Open PR: run lint and unit tests
2. Automated Review: security scan and diff check
3. Approval: wait for 1 maintainer sign-off
4. Merge to main: build container and deploy staging
5. Smoke Check: pass health check -> promote to production
```

## 2. System Architecture (`--visual-query architecture`)

```text
Title: Event-Driven Order Platform
- Clients: Web App, Mobile App, Partner API
- Edge Layer: CDN, WAF, API Gateway (rate limit + JWT auth)
- Core Services: Order Service, Inventory Service, Billing Service
- Messaging: Kafka event bus for order.created and payment.settled
- Storage: PostgreSQL (orders), Redis (sessions/cache), S3 (invoices)
```

Recommended style: `Slate Brief`, `Pure Outline`, or `Blueprint Sketch`.

## 3. Sequence / Workflow (`--visual-query workflow`)

```text
Title: OAuth2 Authorization Code Flow
1. User clicks Sign In -> Browser redirects to Auth Server
2. User approves scope -> Auth Server returns short-lived code
3. Backend exchanges code + secret -> Receives access token
4. Backend calls Resource API with Bearer token -> Returns data
5. Session saved in HttpOnly cookie -> User lands on dashboard
```

## 4. Comparison Matrix (`--visual-query comparison`)

```text
Title: SQLite vs PostgreSQL for Side Projects
SQLite:
- Zero setup, single embedded file
- Ultra-fast local reads
- Best for CLI tools, prototypes, single-node apps

PostgreSQL:
- Concurrent multi-writer transactions
- Rich extensions (pgvector, JSONB, PostGIS)
- Best for multi-tenant SaaS and production scale
```

## 5. Timeline / Roadmap (`--visual-query timeline`)

```text
Title: Product Launch Roadmap
- Phase 1 (Week 1-2): API research and core CLI prototype
- Phase 2 (Week 3): Automated tests and cross-platform CI
- Phase 3 (Week 4): Security audit and beta feedback
- Phase 4 (Week 5): Public v1.0 launch and docs release
```

## 6. Mind Map (`--visual-query mindmap`)

```text
Core Topic: Zero-Latency Developer Experience
- Onboarding: single command install, guided token setup
- Reliability: retries, exponential backoff, clear errors
- Performance: local response cache, zero dependencies
- Security: global 0600 config, secret redaction, no repo leaks
```

## 7. Presentation Slide Visual (`--format ppt` or `--format svg --orientation horizontal`)

```text
Title: Why Engineering Teams Adopt Automated Visual Docs
- Faster Onboarding: new engineers grasp architecture in 2 minutes
- Always Current: regenerate diagrams from markdown specs on change
- Brand Consistent: one style ID keeps every deck visually cohesive
```

## Tips

- Put audience or domain background in `--context "..."` so it informs icons and layout without appearing as extra boxes.
- Use `--text-extraction-mode preserve` when exact wording matters (e.g., legal/compliance steps or exact service names).
- Use `--orientation horizontal` for README banners and slides; `vertical` for mobile posts and sidebars.
