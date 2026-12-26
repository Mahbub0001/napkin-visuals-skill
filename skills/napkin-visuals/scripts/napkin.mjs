#!/usr/bin/env node
/**
 * napkin-visuals CLI — Zero-dependency client for the Napkin AI REST API (v1.2.x).
 * Pure Node.js 18+ built-ins only.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const DEFAULT_BASE_URL = 'https://api.napkin.ai';
export const MAX_CONTENT_BYTES = 100_000;
export const DEFAULT_TIMEOUT_MS = 30_000;
export const DEFAULT_POLL_TIMEOUT_MS = 180_000;
export const DEFAULT_POLL_INITIAL_MS = 2_000;
export const DEFAULT_POLL_MAX_MS = 10_000;
export const DEFAULT_MAX_RETRIES = 3;

export const VALID_FORMATS = new Set(['svg', 'png', 'ppt']);
export const VALID_COLOR_MODES = new Set(['light', 'dark', 'both']);
export const VALID_ORIENTATIONS = new Set(['auto', 'horizontal', 'vertical', 'square']);
export const VALID_EXTRACTION_MODES = new Set(['auto', 'rewrite', 'preserve']);
export const VALID_SORT_STRATEGIES = new Set(['relevance', 'random', 'variation']);

// Verified verbatim against https://api.napkin.ai/docs/styles (API v1.2.2).
export const BUILT_IN_STYLES = [
  // Colorful (9)
  { id: 'CDQPRVVJCSTPRBBCD5Q6AWSDE8S0', name: 'Spectrum Lines', category: 'colorful', description: 'Bright arcs and crisp strokes for bold, upbeat notes.' },
  { id: 'CDQPRVVJCSTPRBBCD5Q6AWSDCHGQ4TSDE8S0', name: 'Night Spectrum', category: 'colorful', description: 'Neon linework on deep charcoal for ideas with spark.' },
  { id: 'CDQPRVVJCSTPRBBKDXK78BBJ68', name: 'Soft Spectrum', category: 'colorful', description: 'Airy color washes for calm, cheerful planning.' },
  { id: 'CDQPRVVJCSTPRBBKDXK78BB4C5S6PBBJ68', name: 'Twilight Spectrum', category: 'colorful', description: 'Gentle rainbow strokes glowing over a dark canvas.' },
  { id: 'CDQPRVVJCSTPRBB6DHGQ8BBJ68', name: 'Electric Canvas', category: 'colorful', description: 'High-energy color fields for lively notes.' },
  { id: 'CDQPRVVJCSTPRBB6D5P6RSB45NS34', name: 'Radiant Blocks', category: 'colorful', description: 'Bold filled shapes with warm, graphic punch.' },
  { id: 'CDQPRVVJCSTPRBB7E9GP8TB5DST2TWHJ', name: 'Verdant Blend', category: 'colorful', description: 'Earthy gradients for grounded, thoughtful diagrams.' },
  { id: 'C5PP4SBJ5NM62WKPCNSQ8BBJ68', name: 'Amber Harvest', category: 'colorful', description: 'Olive, gold and terracotta gradients for warm, inviting stories.' },
  { id: 'CDQPRVVJCSTPRBB7E9GP8TB5DST2TS31E9NJTWHJ', name: 'Ember Glow', category: 'colorful', description: 'Warm gradients on plum shadow for dramatic focus.' },
  // Casual (2)
  { id: 'CDGQ6XB1DGPQ6VV6EGPQ4CG', name: 'Pastel Field', category: 'casual', description: 'Muted blocks and warm edges for playful thinking.' },
  { id: 'CDGQ6XB1DGPPCTBCDHJP8BBJ68', name: 'Sunlit Layers', category: 'casual', description: 'Soft stacked color for friendly, easygoing visuals.' },
  // Hand-drawn (3)
  { id: 'D1GPWS1DCDQPRVVJCSTPRBBJ68', name: 'Hand-Tinted', category: 'hand-drawn', description: 'Loose hand-drawn lines with soft, creative color.' },
  { id: 'D1GPWS1DDHMPWSBK5NS34', name: 'Blueprint Sketch', category: 'hand-drawn', description: 'White hand-drawn lines on deep blue for clear, architectural thinking.' },
  { id: 'C5S66T39EHJP6X3K5NR6RRBE5NS34', name: "Architect's Plan", category: 'hand-drawn', description: 'Serif type and pale linework on deep blue for structured, technical stories.' },
  // Formal (9)
  { id: 'CSQQ4VB1DGPP4V31CDNJTVKFBXK6JV3C5NS34', name: 'Pure Outline', category: 'formal', description: 'Minimal black strokes for clear, polished structure.' },
  { id: 'D5Q6PBBKEHTP8Y9DE8S0', name: 'Ink Study', category: 'formal', description: 'Black ink in solid and washed tones for crisp, confident structure.' },
  { id: 'CSQQ4VB1DGPPRTB7D1T2TWHJ', name: 'Quiet Accent', category: 'formal', description: 'Subtle cool tones for clean professional notes.' },
  { id: 'CSQQ4VB1DGPQ6TBECXP6ABB3DXP6YWHDE8S0', name: 'Plum Monochrome', category: 'formal', description: 'One refined hue for focused presentations.' },
  { id: 'CSQQ4VB1DGPPTVVEDXHPGWKFDNJJTSKCC5T2TWHJ', name: 'Boardroom Calm', category: 'formal', description: 'Soft neutrals and gold for business diagrams.' },
  { id: 'CXMPRS35CGPQ6X3FDSJJTWHJ', name: 'Gilded Stone', category: 'formal', description: 'Stone grays with soft gold washes for refined business stories.' },
  { id: 'CSQQ4VB1DGPK4BB3DXP6YWHDE8S0', name: 'Slate Brief', category: 'formal', description: 'Cool slate-blue accents on white for clean, professional notes.' },
  { id: 'CSQQ4VB1DGPK6BB3DXP6YWHDE8S0', name: 'Warm Ledger', category: 'formal', description: 'Warm coral accents on deep espresso for confident, editorial decks.' },
  { id: 'CSQQ4VB1DGPK8BB3DXP6YWHDE8S0', name: 'Deep Teal', category: 'formal', description: 'Cool teal depths for polished, focused presentations.' },
  // Monochrome (2)
  { id: 'DNQPWVV3D1S6YVB55NK6RRBM5NS34', name: 'Violet Focus', category: 'monochrome', description: 'A deep monochrome field for sharp, focused work.' },
  { id: 'CXS62Y9DCSQP6XBK5NS34', name: 'Silver Signal', category: 'monochrome', description: 'Grayscale clarity with one vivid point of focus.' },
];

export const LEGACY_STYLE_MAP = {
  CDQPRVVJCSTPRBBCD5Q6AWR: { legacyName: 'Vibrant Strokes', rendersAs: 'Spectrum Lines' },
  CDQPRVVJCSTPRBBKDXK78: { legacyName: 'Glowful Breeze', rendersAs: 'Soft Spectrum' },
  CDQPRVVJCSTPRBB6DHGQ8: { legacyName: 'Bold Canvas', rendersAs: 'Electric Canvas' },
  CDQPRVVJCSTPRBB6D5P6RSB4: { legacyName: 'Radiant Blocks', rendersAs: 'Radiant Blocks' },
  CDQPRVVJCSTPRBB7E9GP8TB5DST0: { legacyName: 'Pragmatic Shades', rendersAs: 'Verdant Blend' },
  CDGQ6XB1DGPQ6VV6EG: { legacyName: 'Carefree Mist', rendersAs: 'Pastel Field' },
  CDGQ6XB1DGPPCTBCDHJP8: { legacyName: 'Lively Layers', rendersAs: 'Sunlit Layers' },
  D1GPWS1DCDQPRVVJCSTPR: { legacyName: 'Artistic Flair', rendersAs: 'Hand-Tinted' },
  D1GPWS1DDHMPWSBK: { legacyName: 'Sketch Notes', rendersAs: 'Blueprint Sketch' },
  CSQQ4VB1DGPP4V31CDNJTVKFBXK6JV3C: { legacyName: 'Elegant Outline', rendersAs: 'Pure Outline' },
  CSQQ4VB1DGPPRTB7D1T0: { legacyName: 'Subtle Accent', rendersAs: 'Quiet Accent' },
  CSQQ4VB1DGPQ6TBECXP6ABB3DXP6YWG: { legacyName: 'Monochrome Pro', rendersAs: 'Plum Monochrome' },
  CSQQ4VB1DGPPTVVEDXHPGWKFDNJJTSKCC5T0: { legacyName: 'Corporate Clean', rendersAs: 'Boardroom Calm' },
  DNQPWVV3D1S6YVB55NK6RRBM: { legacyName: 'Minimal Contrast', rendersAs: 'Violet Focus' },
  CXS62Y9DCSQP6XBK: { legacyName: 'Silver Beam', rendersAs: 'Silver Signal' },
};

const API_ERROR_GUIDE = {
  invalid_request: { retryable: false, hint: 'Request body is not readable JSON.' },
  validation_failed: { retryable: false, hint: 'One or more request parameters are missing or out of range.' },
  invalid_request_id: { retryable: false, hint: 'Verify the request ID returned by POST /v1/visual.' },
  request_too_large: { retryable: false, hint: 'Split content into smaller chunks (max 100,000 bytes).' },
  method_not_allowed: { retryable: false, hint: 'HTTP method not supported on this endpoint.' },
  origin_not_allowed: { retryable: false, hint: 'Call the Napkin API from CLI/server, not a browser origin.' },
  missing_authorization: { retryable: false, hint: 'No API token sent. Run setup or set NAPKIN_API_KEY.' },
  invalid_token: { retryable: false, hint: 'Token rejected. Create a fresh token at app.napkin.ai -> Account Settings -> Developer.' },
  token_expired: { retryable: false, hint: 'Token expired. Refresh your OAuth token or generate a new API token at app.napkin.ai.' },
  token_revoked: { retryable: false, hint: 'Token was revoked. Mint a new token at app.napkin.ai -> Account Settings -> Developer.' },
  insufficient_scope: { retryable: false, hint: 'Token lacks the required generation scope.' },
  forbidden: { retryable: false, hint: 'This resource belongs to another account or workspace.' },
  not_found: { retryable: false, hint: 'Request or file ID not found (or already expired).' },
  request_expired: { retryable: false, hint: 'Visual completed more than 30 minutes ago and files were purged. Generate a new visual.' },
  no_credits: { retryable: false, hint: 'Account has run out of credits. Top up or upgrade at app.napkin.ai.' },
  credit_access_denied: { retryable: false, hint: 'This account cannot spend credits in that workspace.' },
  generation_limit_exceeded: { retryable: false, hint: 'Lifetime generation allowance spent. Contact api@napkin.ai.' },
  rate_limit_exceeded: { retryable: true, hint: 'Rate limit reached. Wait Retry-After seconds before retrying.' },
  too_many_failed_attempts: { retryable: false, hint: 'Repeated invalid credentials throttled. Fix the token before retrying.' },
  internal_error: { retryable: true, hint: 'Temporary Napkin server error. Retry with exponential backoff.' },
  service_unavailable: { retryable: true, hint: 'Napkin dependency temporarily unavailable. Retry with exponential backoff.' },
  no_visuals: { retryable: false, hint: 'Napkin could not generate visuals from this content. Simplify the text or drop visual_id/visual_query.' },
  no_content: { retryable: false, hint: 'No visual content could be extracted. Rewrite the prompt into clearer bullet points.' },
  upstream_unavailable: { retryable: true, hint: 'Generation service temporarily unavailable. Safe to retry the same request.' },
  generation_failed: { retryable: true, hint: 'Internal generation failure. Retry the same request before rewriting content.' },
};

const RESERVED_WIN_NAMES = /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\..*)?$/i;

function normalizeKey(value) {
  return String(value).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

export function resolveStyleId(input) {
  const raw = String(input || '').trim();
  if (!raw) throw new Error('Style value cannot be empty.');

  const exactId = BUILT_IN_STYLES.find((s) => s.id === raw || s.id.toLowerCase() === raw.toLowerCase());
  if (exactId) return { id: exactId.id, name: exactId.name, category: exactId.category, custom: false, legacy: false };

  const legacyKey = raw.toUpperCase();
  if (LEGACY_STYLE_MAP[legacyKey]) {
    const target = BUILT_IN_STYLES.find((s) => s.name === LEGACY_STYLE_MAP[legacyKey].rendersAs);
    return {
      id: legacyKey,
      name: target ? target.name : LEGACY_STYLE_MAP[legacyKey].rendersAs,
      legacyName: LEGACY_STYLE_MAP[legacyKey].legacyName,
      category: target?.category,
      custom: false,
      legacy: true,
    };
  }

  const norm = normalizeKey(raw);
  const byName = BUILT_IN_STYLES.find((s) => normalizeKey(s.name) === norm);
  if (byName) return { id: byName.id, name: byName.name, category: byName.category, custom: false, legacy: false };

  const byLegacyName = Object.values(LEGACY_STYLE_MAP).find((m) => normalizeKey(m.legacyName) === norm);
  if (byLegacyName) {
    const target = BUILT_IN_STYLES.find((s) => s.name === byLegacyName.rendersAs);
    if (target) {
      return { id: target.id, name: target.name, legacyName: byLegacyName.legacyName, category: target.category, custom: false, legacy: false };
    }
  }

  // Pass through custom Brand Studio style_id verbatim
  return { id: raw, name: raw, custom: true, legacy: false };
}

export function maskToken(token) {
  const t = String(token || '');
  if (!t) return '';
  if (t.length <= 6) return '*'.repeat(t.length);
  const prefix = t.slice(0, 3);
  const suffix = t.slice(-4);
  return `${prefix}...${suffix}`;
}

export function redactSecrets(text, secret) {
  let out = String(text ?? '');
  if (secret && secret.length >= 4) {
    out = out.split(secret).join('[REDACTED]');
  }
  out = out.replace(/Bearer\s+[A-Za-z0-9._\-~+/=]{8,}/gi, 'Bearer [REDACTED]');
  return out;
}

export function sanitizeFilename(rawName) {
  const raw = String(rawName ?? '');
  if (!raw.trim()) throw new Error('Invalid filename: cannot be empty.');
  if (raw.includes('\0') || raw.includes('/') || raw.includes('\\') || raw.includes('..')) {
    throw new Error(`Invalid filename: "${raw}" must not contain path separators, "..", or null bytes.`);
  }
  const base = path.basename(raw.trim());
  if (RESERVED_WIN_NAMES.test(base)) {
    throw new Error(`Invalid filename: "${base}" is a reserved operating system name.`);
  }
  const cleaned = base
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
  if (!cleaned || cleaned === '.' || cleaned === '..' || RESERVED_WIN_NAMES.test(cleaned)) {
    throw new Error(`Invalid filename: "${raw}" produces an unsafe name.`);
  }
  return cleaned;
}

export function validateOutputUrl(urlString, baseUrl = DEFAULT_BASE_URL) {
  let target;
  let base;
  try {
    target = new URL(urlString);
    base = new URL(baseUrl);
  } catch {
    return false;
  }
  if (target.origin === base.origin) {
    // Allow plain http only when caller explicitly configured a loopback baseUrl (e.g., local tests).
    if (target.protocol === 'https:') return true;
    if (target.protocol === 'http:' && (base.hostname === '127.0.0.1' || base.hostname === 'localhost')) return true;
    return false;
  }
  return target.protocol === 'https:' && target.hostname === 'api.napkin.ai';
}

export function getConfigPaths(env = process.env) {
  const configDir = env.NAPKIN_CONFIG_DIR
    ? path.resolve(env.NAPKIN_CONFIG_DIR)
    : path.join(os.homedir(), '.config', 'napkin-visuals');
  return {
    configDir,
    configFile: path.join(configDir, 'config.json'),
    cacheDir: path.join(configDir, 'cache'),
  };
}

export function readConfig(paths = getConfigPaths()) {
  try {
    if (!fs.existsSync(paths.configFile)) return null;
    const raw = fs.readFileSync(paths.configFile, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function writeConfig(data, paths = getConfigPaths()) {
  fs.mkdirSync(paths.configDir, { recursive: true, mode: 0o700 });
  if (process.platform !== 'win32') {
    fs.chmodSync(paths.configDir, 0o700);
  }
  const body = JSON.stringify({ ...data, updatedAt: new Date().toISOString() }, null, 2) + '\n';
  fs.writeFileSync(paths.configFile, body, { encoding: 'utf8', mode: 0o600 });
  if (process.platform !== 'win32') {
    fs.chmodSync(paths.configFile, 0o600);
  }
  return paths.configFile;
}

export function resolveApiKey(env = process.env) {
  const paths = getConfigPaths(env);
  const fromEnv = typeof env.NAPKIN_API_KEY === 'string' ? env.NAPKIN_API_KEY.trim() : '';
  if (fromEnv) return { apiKey: fromEnv, source: 'env', configFile: paths.configFile };
  const cfg = readConfig(paths);
  const fromFile = typeof cfg?.apiKey === 'string' ? cfg.apiKey.trim() : '';
  if (fromFile) return { apiKey: fromFile, source: 'config', configFile: paths.configFile };
  return { apiKey: '', source: 'none', configFile: paths.configFile };
}

export function parseArgs(argv) {
  const positional = [];
  const flags = {};
  const booleanFlags = new Set([
    'transparent', 'no-cache', 'json', 'dry-run', 'stdin', 'verify', 'legacy', 'live', 'help', 'h',
  ]);
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--') {
      positional.push(...argv.slice(i + 1));
      break;
    }
    if (arg.startsWith('--')) {
      const eq = arg.indexOf('=');
      if (eq !== -1) {
        const k = arg.slice(2, eq);
        flags[k] = arg.slice(eq + 1);
      } else {
        const k = arg.slice(2);
        const next = argv[i + 1];
        if (booleanFlags.has(k) || next === undefined || next.startsWith('--')) {
          flags[k] = true;
        } else {
          flags[k] = next;
          i += 1;
        }
      }
    } else if (arg === '-h') {
      flags.help = true;
    } else {
      positional.push(arg);
    }
  }
  return {
    command: positional[0] || 'help',
    args: positional.slice(1),
    flags,
  };
}

function parsePositiveInt(value, label) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new Error(`${label} must be a positive integer (got "${value}").`);
  }
  return num;
}

export function buildVisualPayload(flags) {
  const content = String(flags.content ?? '').trim();
  if (!content) {
    throw new Error('Content is required. Pass --content, --content-file, or pipe via stdin.');
  }
  const byteLen = Buffer.byteLength(content, 'utf8');
  if (byteLen > MAX_CONTENT_BYTES) {
    throw new Error(`Content exceeds maximum allowed length of 100,000 bytes (got ${byteLen}).`);
  }
  if (!/[\p{L}\p{N}]/u.test(content)) {
    throw new Error('Content must contain at least one word (letters or numbers).');
  }

  const format = String(flags.format || 'svg').toLowerCase();
  if (!VALID_FORMATS.has(format)) {
    throw new Error(`Invalid format "${format}". Supported: svg, png, ppt.`);
  }

  const payload = { content, format };

  if (flags.style !== undefined && flags.style !== true) {
    payload.style_id = resolveStyleId(flags.style).id;
  }
  if (flags.lang !== undefined && flags.lang !== true) {
    payload.language = String(flags.lang).trim();
  }
  if (flags.variations !== undefined && flags.variations !== true) {
    const n = Number(flags.variations);
    if (!Number.isInteger(n) || n < 1 || n > 4) {
      throw new Error('variations (number_of_visuals) must be an integer between 1 and 4.');
    }
    payload.number_of_visuals = n;
  }
  if (flags.width !== undefined && flags.width !== true) {
    if (format !== 'png') throw new Error('width is supported for PNG only.');
    payload.width = parsePositiveInt(flags.width, 'width');
  }
  if (flags.height !== undefined && flags.height !== true) {
    if (format !== 'png') throw new Error('height is supported for PNG only.');
    payload.height = parsePositiveInt(flags.height, 'height');
  }
  if (flags.transparent === true || flags.transparent === 'true') {
    payload.transparent_background = true;
  } else if (flags.transparent === 'false') {
    payload.transparent_background = false;
  }
  if (flags['color-mode'] !== undefined && flags['color-mode'] !== true) {
    const cm = String(flags['color-mode']).toLowerCase();
    if (!VALID_COLOR_MODES.has(cm)) throw new Error(`Invalid color-mode "${cm}". Supported: light, dark, both.`);
    payload.color_mode = cm;
  }
  if (flags.orientation !== undefined && flags.orientation !== true) {
    const orient = String(flags.orientation).toLowerCase();
    if (!VALID_ORIENTATIONS.has(orient)) {
      throw new Error(`Invalid orientation "${orient}". Supported: auto, horizontal, vertical, square.`);
    }
    payload.orientation = orient;
  }
  if (flags.context !== undefined && flags.context !== true) {
    payload.context = String(flags.context);
  }
  if (flags['context-before'] !== undefined && flags['context-before'] !== true) {
    payload.context_before = String(flags['context-before']);
  }
  if (flags['context-after'] !== undefined && flags['context-after'] !== true) {
    payload.context_after = String(flags['context-after']);
  }
  if (flags['text-extraction-mode'] !== undefined && flags['text-extraction-mode'] !== true) {
    const mode = String(flags['text-extraction-mode']).toLowerCase();
    if (!VALID_EXTRACTION_MODES.has(mode)) {
      throw new Error(`Invalid text-extraction-mode "${mode}". Supported: auto, rewrite, preserve.`);
    }
    payload.text_extraction_mode = mode;
  }
  if (flags['sort-strategy'] !== undefined && flags['sort-strategy'] !== true) {
    const strat = String(flags['sort-strategy']).toLowerCase();
    if (!VALID_SORT_STRATEGIES.has(strat)) {
      throw new Error(`Invalid sort-strategy "${strat}". Supported: relevance, random, variation.`);
    }
    payload.sort_strategy = strat;
  }

  const hasVisualQuery = flags['visual-query'] !== undefined && flags['visual-query'] !== true;
  const hasVisualId = flags['visual-id'] !== undefined && flags['visual-id'] !== true;
  if (hasVisualQuery && hasVisualId) {
    throw new Error('visual_query and visual_id cannot be combined.');
  }
  if (hasVisualQuery) {
    if ((payload.number_of_visuals ?? 1) > 1) {
      throw new Error('visual_query requires a single visual (number_of_visuals = 1).');
    }
    payload.visual_query = String(flags['visual-query']).trim();
  }
  if (hasVisualId) {
    if ((payload.number_of_visuals ?? 1) > 1) {
      throw new Error('visual_id requires a single visual (number_of_visuals = 1).');
    }
    payload.visual_id = String(flags['visual-id']).trim();
  }

  return payload;
}

export function computeCacheKey(payload) {
  const sorted = Object.keys(payload)
    .sort()
    .reduce((acc, k) => {
      acc[k] = payload[k];
      return acc;
    }, {});
  return crypto.createHash('sha256').update(JSON.stringify(sorted)).digest('hex');
}

export function mapApiError(status, code, message = '') {
  const guide = API_ERROR_GUIDE[code];
  if (guide) {
    return { status, code, retryable: guide.retryable, hint: guide.hint, message };
  }
  return {
    status,
    code: code || `http_${status}`,
    retryable: status >= 500 && status <= 599,
    hint: status >= 500 ? 'Server error; retry with exponential backoff.' : 'Check request parameters and API credentials.',
    message,
  };
}

function parseRateLimitHeaders(headers) {
  const windowName = headers.get('x-ratelimit-window');
  if (!windowName || windowName === 'fallback') return null;
  const limit = Number(headers.get('x-ratelimit-limit'));
  const remaining = Number(headers.get('x-ratelimit-remaining'));
  const reset = Number(headers.get('x-ratelimit-reset'));
  return {
    window: windowName,
    limit: Number.isFinite(limit) ? limit : null,
    remaining: Number.isFinite(remaining) ? remaining : null,
    reset: Number.isFinite(reset) ? reset : null,
  };
}

function parseRetryAfterMs(headers, body) {
  const hdr = headers.get('retry-after');
  if (hdr !== null) {
    const secs = Number(hdr);
    if (Number.isFinite(secs) && secs >= 0) return Math.round(secs * 1000);
    const dateMs = Date.parse(hdr);
    if (Number.isFinite(dateMs)) return Math.max(0, dateMs - Date.now());
  }
  if (body && Number.isFinite(Number(body.retry_after))) {
    return Math.max(0, Math.round(Number(body.retry_after) * 1000));
  }
  return null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function extForFormat(format, contentType = '') {
  const ct = String(contentType).toLowerCase();
  if (ct.includes('svg') || format === 'svg') return 'svg';
  if (ct.includes('png') || format === 'png') return 'png';
  if (ct.includes('presentation') || ct.includes('powerpoint') || format === 'ppt') return 'pptx';
  return format === 'ppt' ? 'pptx' : format;
}

async function readStdin() {
  if (process.stdin.isTTY) return '';
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function outputJson(data, stream = process.stdout) {
  stream.write(JSON.stringify(data, null, 2) + '\n');
}

function emitMissingKey(asJson) {
  const payload = {
    ok: false,
    code: 'MISSING_API_KEY',
    message: 'Napkin AI API token is not configured.',
    instructions:
      'Get your token at app.napkin.ai -> Account Settings -> Developer -> Create token. Then save it globally (never inside a project repo) by piping it into: node skills/napkin-visuals/scripts/napkin.mjs setup --stdin',
  };
  if (asJson) {
    outputJson(payload, process.stdout);
  } else {
    process.stderr.write(`MISSING_API_KEY: ${payload.message}\n${payload.instructions}\n`);
  }
  process.exitCode = 2;
}

async function fetchWithRetry(url, init, { apiKey, maxRetries = DEFAULT_MAX_RETRIES, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    let res;
    try {
      res = await fetch(url, {
        ...init,
        headers: {
          ...(init.headers || {}),
          Authorization: `Bearer ${apiKey}`,
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      lastError = new Error(redactSecrets(err?.message || String(err), apiKey));
      if (attempt < maxRetries) {
        await sleep(Math.min(500 * 2 ** attempt, 4000));
        continue;
      }
      throw lastError;
    }

    if (res.ok) return res;

    let errBody = null;
    try {
      const text = await res.text();
      if (text) errBody = JSON.parse(text);
    } catch {
      errBody = null;
    }

    const code = typeof errBody?.error === 'string' ? errBody.error : '';
    const msg = redactSecrets(typeof errBody?.message === 'string' ? errBody.message : res.statusText, apiKey);
    const mapped = mapApiError(res.status, code, msg);

    // Napkin docs: retry only internal_error, service_unavailable, and rate_limit_exceeded (NOT too_many_failed_attempts).
    if (mapped.retryable && attempt < maxRetries) {
      const retryMs = parseRetryAfterMs(res.headers, errBody) ?? Math.min(500 * 2 ** attempt, 8000);
      await sleep(retryMs);
      continue;
    }

    const err = new Error(mapped.hint || mapped.message || `HTTP ${res.status}`);
    err.apiError = { ...mapped, apiVersion: res.headers.get('x-api-version') || null };
    throw err;
  }
  throw lastError || new Error('Request failed after retries.');
}

async function pollAndDownload({
  requestId,
  baseUrl,
  apiKey,
  format,
  outDir,
  baseName,
  initialDelayMs,
  maxDelayMs,
  pollTimeoutMs,
}) {
  const started = Date.now();
  let delay = initialDelayMs;
  let statusData = null;

  while (true) {
    const res = await fetchWithRetry(`${baseUrl}/v1/visual/${encodeURIComponent(requestId)}/status`, { method: 'GET' }, { apiKey });
    statusData = await res.json();
    const state = statusData.status;

    if (state === 'completed') break;
    if (state === 'failed') {
      const errCode = statusData.error?.code || 'generation_failed';
      const errMsg = redactSecrets(statusData.error?.message || 'Visual generation failed.', apiKey);
      const mapped = mapApiError(500, errCode, errMsg);
      const err = new Error(mapped.hint || errMsg);
      err.apiError = { ...mapped, requestId };
      throw err;
    }

    if (Date.now() - started >= pollTimeoutMs) {
      const err = new Error('Timed out waiting for visual generation. Do NOT re-submit immediately (may already be charged).');
      err.apiError = {
        code: 'POLL_TIMEOUT',
        status: 504,
        retryable: false,
        requestId,
        hint: `Resume downloading with: node skills/napkin-visuals/scripts/napkin.mjs fetch --request-id ${requestId}`,
      };
      throw err;
    }

    await sleep(delay);
    delay = Math.min(Math.round(delay * 1.5), maxDelayMs);
  }

  const generatedFiles = Array.isArray(statusData.generated_files) ? statusData.generated_files : [];
  if (generatedFiles.length === 0) {
    const err = new Error('Request completed with no generated files.');
    err.apiError = { code: 'no_visuals', status: 500, retryable: false, requestId, hint: API_ERROR_GUIDE.no_visuals.hint };
    throw err;
  }

  fs.mkdirSync(outDir, { recursive: true });
  const savedFiles = [];
  for (let i = 0; i < generatedFiles.length; i += 1) {
    const fileMeta = generatedFiles[i];
    const fileUrl = fileMeta.url;
    if (!fileUrl || !validateOutputUrl(fileUrl, baseUrl)) {
      throw new Error(`Refusing to download from untrusted URL host for file #${i + 1}.`);
    }
    const dlRes = await fetchWithRetry(fileUrl, { method: 'GET' }, { apiKey });
    const ext = extForFormat(format, dlRes.headers.get('content-type') || '');
    const fileName = generatedFiles.length === 1 ? `${baseName}.${ext}` : `${baseName}-${i + 1}.${ext}`;
    const absolutePath = path.resolve(outDir, fileName);
    const buffer = Buffer.from(await dlRes.arrayBuffer());
    fs.writeFileSync(absolutePath, buffer);
    savedFiles.push({
      fileName,
      absolutePath,
      relativePath: path.relative(process.cwd(), absolutePath).replace(/\\/g, '/'),
      bytes: buffer.length,
      ext,
      visualId: fileMeta.visual_id || null,
      styleId: fileMeta.style_id || null,
      width: fileMeta.width || null,
      height: fileMeta.height || null,
    });
  }

  return {
    requestId,
    files: savedFiles,
    warnings: Array.isArray(statusData.warnings) ? statusData.warnings : [],
  };
}

function readCache(cacheDir, key) {
  const metaFile = path.join(cacheDir, `${key}.json`);
  if (!fs.existsSync(metaFile)) return null;
  try {
    const meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
    if (!meta || !Array.isArray(meta.files) || meta.files.length === 0) return null;
    for (const f of meta.files) {
      if (!fs.existsSync(path.join(cacheDir, f.cacheFile))) return null;
    }
    return meta;
  } catch {
    return null;
  }
}

function writeCache(cacheDir, key, result) {
  fs.mkdirSync(cacheDir, { recursive: true, mode: 0o700 });
  const files = result.files.map((f, idx) => {
    const cacheFile = `${key}-${idx}.${f.ext}`;
    fs.copyFileSync(f.absolutePath, path.join(cacheDir, cacheFile));
    return { cacheFile, ext: f.ext, visualId: f.visualId, styleId: f.styleId, width: f.width, height: f.height };
  });
  const meta = { key, requestId: result.requestId, warnings: result.warnings, files, cachedAt: new Date().toISOString() };
  fs.writeFileSync(path.join(cacheDir, `${key}.json`), JSON.stringify(meta, null, 2) + '\n', 'utf8');
}

function materializeCache(cacheDir, meta, outDir, baseName) {
  fs.mkdirSync(outDir, { recursive: true });
  return meta.files.map((f, idx) => {
    const fileName = meta.files.length === 1 ? `${baseName}.${f.ext}` : `${baseName}-${idx + 1}.${f.ext}`;
    const src = path.join(cacheDir, f.cacheFile);
    const absolutePath = path.resolve(outDir, fileName);
    fs.copyFileSync(src, absolutePath);
    const bytes = fs.statSync(absolutePath).size;
    return {
      fileName,
      absolutePath,
      relativePath: path.relative(process.cwd(), absolutePath).replace(/\\/g, '/'),
      bytes,
      ext: f.ext,
      visualId: f.visualId,
      styleId: f.styleId,
      width: f.width,
      height: f.height,
    };
  });
}

function printHelp() {
  process.stdout.write(`napkin-visuals — Zero-dependency Napkin AI Visuals CLI

Usage:
  node napkin.mjs setup [--key <token> | --stdin] [--json]
  node napkin.mjs status [--verify] [--json]
  node napkin.mjs styles [--category colorful|formal|casual|hand-drawn|monochrome] [--legacy] [--live] [--json]
  node napkin.mjs generate --content <text> [options]
  node napkin.mjs fetch --request-id <id> [--format svg|png|ppt] [--out <dir>] [--name <name>] [--json]

Generate options:
  --content <text>             Text to turn into a visual (or use --content-file or stdin)
  --content-file <path>        Read content from a UTF-8 file
  --format <svg|png|ppt>       Output format (default: svg)
  --style <name-or-id>         Built-in style name/slug, legacy ID, or custom Brand Studio ID
  --lang <bcp47>               BCP 47 language tag (e.g., en-US, bn-BD, ja-JP)
  --variations <1-4>           Number of visual variations (default: 1)
  --width <px> / --height <px> Pixel dimensions (PNG only)
  --transparent                Transparent background
  --color-mode <light|dark|both>
  --orientation <auto|horizontal|vertical|square>
  --context <text>             Surrounding context (not rendered)
  --visual-query <query>       Layout hint (e.g., flowchart, mindmap, timeline; 1 visual only)
  --visual-id <id>             Reuse an existing layout ID (1 visual only)
  --text-extraction-mode <auto|rewrite|preserve>
  --sort-strategy <relevance|random|variation>
  --out <dir>                  Output directory (default: ./napkin-output)
  --name <filename>            Base filename without extension (default: visual-<timestamp>)
  --dry-run                    Preview validated JSON payload without spending credits
  --no-cache                   Bypass local SHA-256 response cache
  --json                       Emit machine-readable JSON output
`);
}

function isInsideGitRepoOrSkillDir(targetDir) {
  const resolved = path.resolve(targetDir);
  const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  if (resolved === skillDir || resolved.startsWith(skillDir + path.sep)) return 'skill directory';
  let cur = resolved;
  while (true) {
    if (fs.existsSync(path.join(cur, '.git'))) return 'git repository';
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  return null;
}

async function cmdSetup(flags) {
  const asJson = Boolean(flags.json);
  let token = '';
  if (flags.stdin) {
    token = (await readStdin()).trim();
  } else if (typeof flags.key === 'string') {
    token = flags.key.trim();
  } else if (!process.stdin.isTTY) {
    token = (await readStdin()).trim();
  }

  if (!token || /\s|[\x00-\x1f\x7f]/.test(token)) {
    const err = { ok: false, code: 'INVALID_TOKEN_INPUT', message: 'Provide a valid non-empty API token without spaces or control characters.' };
    if (asJson) outputJson(err);
    else process.stderr.write(`${err.message}\n`);
    process.exitCode = 1;
    return;
  }

  const paths = getConfigPaths();
  // Refuse to write config inside a git working tree or inside the skill directory itself.
  const unsafeLocation = isInsideGitRepoOrSkillDir(paths.configDir);
  if (unsafeLocation) {
    throw new Error(`Refusing to write API token inside a ${unsafeLocation}.`);
  }

  writeConfig({ apiKey: token }, paths);
  const result = {
    ok: true,
    configFile: paths.configFile,
    maskedToken: maskToken(token),
    permissions: process.platform === 'win32' ? 'user-profile' : '0600',
  };
  if (asJson) outputJson(result);
  else process.stdout.write(`Saved Napkin API token (${result.maskedToken}) to ${result.configFile}\n`);
}

async function cmdStatus(flags) {
  const asJson = Boolean(flags.json);
  const info = resolveApiKey();
  const baseUrl = (process.env.NAPKIN_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
  const result = {
    ok: true,
    configured: Boolean(info.apiKey),
    source: info.source,
    configFile: info.configFile,
    maskedToken: info.apiKey ? maskToken(info.apiKey) : null,
  };

  if (flags.verify && info.apiKey) {
    try {
      const res = await fetchWithRetry(`${baseUrl}/v1/styles`, { method: 'GET' }, { apiKey: info.apiKey, maxRetries: 1 });
      const data = await res.json();
      result.verified = true;
      result.remoteStyleCount = Array.isArray(data?.styles) ? data.styles.length : null;
    } catch (err) {
      result.verified = false;
      result.ok = false;
      result.error = err.apiError || { message: redactSecrets(err.message, info.apiKey) };
      process.exitCode = 1;
    }
  }

  if (asJson) outputJson(result);
  else {
    process.stdout.write(
      result.configured
        ? `Configured (${result.source}): ${result.maskedToken}\nConfig file: ${result.configFile}\n`
        : `Not configured. Set NAPKIN_API_KEY or run: setup --stdin\nExpected config: ${result.configFile}\n`
    );
  }
}

async function cmdStyles(flags) {
  const asJson = Boolean(flags.json);
  const category = typeof flags.category === 'string' ? flags.category.toLowerCase() : null;
  const baseUrl = (process.env.NAPKIN_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');

  let styles = BUILT_IN_STYLES;
  let source = 'built-in';

  if (flags.live) {
    const { apiKey } = resolveApiKey();
    if (!apiKey) {
      emitMissingKey(asJson);
      return;
    }
    const res = await fetchWithRetry(`${baseUrl}/v1/styles`, { method: 'GET' }, { apiKey, maxRetries: 1 });
    const data = await res.json();
    if (Array.isArray(data?.styles)) {
      styles = data.styles;
      source = 'live';
    }
  }

  if (category) {
    styles = styles.filter((s) => String(s.category || '').toLowerCase().includes(category));
  }

  const out = { ok: true, source, count: styles.length, styles };
  if (flags.legacy) out.legacyStyles = LEGACY_STYLE_MAP;

  if (asJson) {
    outputJson(out);
  } else {
    for (const s of styles) {
      process.stdout.write(`[${s.category}] ${s.name} — ${s.id}\n`);
      if (s.description) process.stdout.write(`  ${s.description}\n`);
    }
    if (flags.legacy) {
      process.stdout.write('\nEarlier Legacy Style IDs:\n');
      for (const [id, info] of Object.entries(LEGACY_STYLE_MAP)) {
        process.stdout.write(`  ${id} (${info.legacyName} -> ${info.rendersAs})\n`);
      }
    }
  }
}

async function cmdGenerate(flags) {
  const asJson = Boolean(flags.json);
  let content = typeof flags.content === 'string' ? flags.content : '';
  if (!content && typeof flags['content-file'] === 'string') {
    content = fs.readFileSync(path.resolve(flags['content-file']), 'utf8');
  } else if (!content && !process.stdin.isTTY) {
    content = await readStdin();
  }

  const payload = buildVisualPayload({ ...flags, content });
  const baseUrl = (process.env.NAPKIN_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
  const outDir = path.resolve(typeof flags.out === 'string' ? flags.out : 'napkin-output');
  const rawName = typeof flags.name === 'string' ? flags.name : `visual-${Date.now()}`;
  const baseName = sanitizeFilename(rawName).replace(/\.(svg|png|pptx?)$/i, '') || `visual-${Date.now()}`;

  if (flags['dry-run']) {
    const out = { ok: true, dryRun: true, endpoint: `${baseUrl}/v1/visual`, payload, outDir, baseName };
    if (asJson) outputJson(out);
    else process.stdout.write(JSON.stringify(out, null, 2) + '\n');
    return;
  }

  const { apiKey } = resolveApiKey();
  if (!apiKey) {
    emitMissingKey(asJson);
    return;
  }

  const paths = getConfigPaths();
  const cacheKey = computeCacheKey(payload);
  if (!flags['no-cache']) {
    const cached = readCache(paths.cacheDir, cacheKey);
    if (cached) {
      const files = materializeCache(paths.cacheDir, cached, outDir, baseName);
      const out = {
        ok: true,
        cached: true,
        requestId: cached.requestId,
        format: payload.format,
        warnings: cached.warnings || [],
        files,
      };
      if (asJson) outputJson(out);
      else process.stdout.write(files.map((f) => `Cached: ${f.relativePath}`).join('\n') + '\n');
      return;
    }
  }

  const createRes = await fetchWithRetry(
    `${baseUrl}/v1/visual`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    { apiKey }
  );
  const rateLimit = parseRateLimitHeaders(createRes.headers);
  const created = await createRes.json();
  const requestId = created.id || created.request_id;
  if (!requestId) {
    throw new Error('Napkin API did not return a request ID.');
  }

  const initialDelayMs = Number(process.env.NAPKIN_POLL_INITIAL_MS || DEFAULT_POLL_INITIAL_MS);
  const maxDelayMs = Number(process.env.NAPKIN_POLL_MAX_MS || DEFAULT_POLL_MAX_MS);
  const pollTimeoutMs = Number(process.env.NAPKIN_POLL_TIMEOUT_MS || DEFAULT_POLL_TIMEOUT_MS);

  const result = await pollAndDownload({
    requestId,
    baseUrl,
    apiKey,
    format: payload.format,
    outDir,
    baseName,
    initialDelayMs,
    maxDelayMs,
    pollTimeoutMs,
  });

  if (!flags['no-cache']) {
    writeCache(paths.cacheDir, cacheKey, result);
  }

  const out = {
    ok: true,
    cached: false,
    requestId: result.requestId,
    format: payload.format,
    rateLimit,
    warnings: result.warnings,
    files: result.files,
  };
  if (asJson) outputJson(out);
  else {
    for (const f of out.files) {
      process.stdout.write(`Saved: ${f.relativePath} (${f.bytes} bytes)\n`);
    }
    if (out.warnings.length > 0) {
      for (const w of out.warnings) {
        process.stderr.write(`Warning [${w.code}]: ${w.message}\n`);
      }
    }
  }
}

async function cmdFetch(flags) {
  const asJson = Boolean(flags.json);
  const requestId = typeof flags['request-id'] === 'string' ? flags['request-id'].trim() : '';
  if (!requestId) throw new Error('Pass --request-id <id> to fetch an existing visual request.');

  const { apiKey } = resolveApiKey();
  if (!apiKey) {
    emitMissingKey(asJson);
    return;
  }

  const baseUrl = (process.env.NAPKIN_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
  const format = String(flags.format || 'svg').toLowerCase();
  if (!VALID_FORMATS.has(format)) throw new Error(`Invalid format "${format}". Supported: svg, png, ppt.`);
  const outDir = path.resolve(typeof flags.out === 'string' ? flags.out : 'napkin-output');
  const rawName = typeof flags.name === 'string' ? flags.name : `visual-${requestId.slice(0, 12)}`;
  const baseName = sanitizeFilename(rawName).replace(/\.(svg|png|pptx?)$/i, '') || 'visual';

  const result = await pollAndDownload({
    requestId,
    baseUrl,
    apiKey,
    format,
    outDir,
    baseName,
    initialDelayMs: Number(process.env.NAPKIN_POLL_INITIAL_MS || DEFAULT_POLL_INITIAL_MS),
    maxDelayMs: Number(process.env.NAPKIN_POLL_MAX_MS || DEFAULT_POLL_MAX_MS),
    pollTimeoutMs: Number(process.env.NAPKIN_POLL_TIMEOUT_MS || DEFAULT_POLL_TIMEOUT_MS),
  });

  const out = { ok: true, requestId: result.requestId, warnings: result.warnings, files: result.files };
  if (asJson) outputJson(out);
  else process.stdout.write(out.files.map((f) => `Saved: ${f.relativePath}`).join('\n') + '\n');
}

export async function main(argv = process.argv.slice(2)) {
  const { command, flags } = parseArgs(argv);
  const asJson = Boolean(flags.json);

  try {
    if (flags.help || command === 'help') {
      printHelp();
      return;
    }
    switch (command) {
      case 'setup':
        await cmdSetup(flags);
        break;
      case 'status':
        await cmdStatus(flags);
        break;
      case 'styles':
        await cmdStyles(flags);
        break;
      case 'generate':
        await cmdGenerate(flags);
        break;
      case 'fetch':
        await cmdFetch(flags);
        break;
      default:
        throw new Error(`Unknown command "${command}". Run with --help for usage.`);
    }
  } catch (err) {
    const activeKey = resolveApiKey().apiKey;
    const apiErr = err?.apiError;
    const message = redactSecrets(err?.message || String(err), activeKey);
    if (asJson) {
      outputJson({
        ok: false,
        code: apiErr?.code || 'CLI_ERROR',
        status: apiErr?.status ?? null,
        retryable: Boolean(apiErr?.retryable),
        hint: apiErr?.hint || null,
        requestId: apiErr?.requestId || null,
        message,
      });
    } else {
      process.stderr.write(`Error${apiErr?.code ? ` [${apiErr.code}]` : ''}: ${message}\n`);
      if (apiErr?.hint) process.stderr.write(`Hint: ${apiErr.hint}\n`);
    }
    process.exitCode = 1;
  }
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
  await main();
}
