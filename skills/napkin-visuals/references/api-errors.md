# Napkin AI API Error Codes & Rate Limits (v1.2.2)

Reference derived directly from `https://api.napkin.ai/docs/errors-and-limits`.

Every failed call to a visual endpoint returns JSON:

```json
{
  "error": "validation_failed",
  "message": "validation failed: format is required; content is required"
}
```

Always branch on the machine-readable `error` code (stable across releases), never on `message` text.

## HTTP Error Codes

| Code | HTTP | Retryable? | Meaning & Action |
| --- | --- | --- | --- |
| `invalid_request` | 400 | No | Body is not readable JSON. Fix request payload. |
| `validation_failed` | 400 | No | Missing or out-of-range field. Check `message` for offending fields. |
| `invalid_request_id` | 400 | No | Path parameter is not a valid request/file ID. |
| `request_too_large` | 413 | No | Body exceeds size limit (content max: 100,000 bytes). Split input. |
| `method_not_allowed` | 405 | No | Wrong HTTP method for endpoint. |
| `origin_not_allowed` | 403 | No | Browser origin rejected; call from CLI or server. |
| `missing_authorization` | 403 | No | Missing `Authorization: Bearer <token>` header. Run `setup --stdin`. |
| `invalid_token` | 403 | No | Token rejected by API. Verify or create a fresh token at `app.napkin.ai`. |
| `token_expired` | 401 | Refresh once | OAuth access token expired. Mint/refresh token. |
| `token_revoked` | 401 | No | Token revoked. Create a new token at `app.napkin.ai`. |
| `insufficient_scope` | 403 | No | OAuth grant lacks `generation` scope. |
| `forbidden` | 403 | No | Resource belongs to another caller/workspace. |
| `not_found` | 404 | No | Request or file ID does not exist (or expired). |
| `request_expired` | 410 | No | Completed more than **30 minutes ago**; status and files purged. Re-generate. |
| `no_credits` | 402 | No | Out of credits. Top up or upgrade at `app.napkin.ai`. |
| `generation_limit_exceeded` | 402 | No | Lifetime generation allowance spent. Contact `api@napkin.ai`. |
| `rate_limit_exceeded` | 429 | **Yes** | Window full (or `reason: "studio_admission_busy"`). Wait `Retry-After` seconds. |
| `too_many_failed_attempts` | 429 | **No** | Credential retry throttle (no `Retry-After`). Fix invalid token first! |
| `internal_error` | 500 | **Yes** | Server failure. Retry with exponential backoff. |
| `service_unavailable` | 503 | **Yes** | Dependency down/slow. Retry with exponential backoff (files are not lost). |

## Errors & Warnings Inside Status Responses

`POST /v1/visual` can return `201` and later report `status: "failed"` with `error`, or `status: "completed"` with `warnings`.

| Code | Kind | Meaning |
| --- | --- | --- |
| `no_credits` | error | Ran out of credits during generation. |
| `credit_access_denied` | error | Account cannot spend credits in this workspace. |
| `no_visuals` | error | Nothing generated from content. Simplify text or omit `visual_id`/`visual_query`. |
| `no_content` | error | No content extracted. Rephrase into clearer points. |
| `upstream_unavailable` | error | Temporarily unavailable; safe to retry same request. |
| `generation_failed` | error | Generic server failure; retry same request before rewriting content. |
| `not_enough_visuals` | warning | Fewer variations produced than requested. Valid files are still returned. |
| `missing_visual_ids` | warning | Some requested layout IDs did not fit content. |
| `some_visuals_failed_orientation_control` | warning | Some visuals missed the orientation constraint (returned last). |
| `invalid_style_id` | warning | Style not found; default style was applied. |
| `visual_id_with_random_sort` | warning | `sort_strategy: random` ignored because specific `visual_id(s)` were set. |

## Rate-Limit Headers (`POST /v1/visual` only)

| Header | Description |
| --- | --- |
| `X-RateLimit-Limit` | Requests allowed in the reported window |
| `X-RateLimit-Remaining` | Requests remaining in that window |
| `X-RateLimit-Reset` | Unix timestamp when that window resets |
| `X-RateLimit-Window` | `second`, `minute`, `hour`, `day`, or `fallback` (treat `fallback` with `0` as no reading, NOT zero quota) |
| `Retry-After` | Seconds to wait — sent only on `rate_limit_exceeded` |

Status (`GET /v1/visual/:id/status`) and download (`GET /v1/visual/:id/file/:fileId`) endpoints are **not** rate limited.
