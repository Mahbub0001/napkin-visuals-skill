import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const CLI_PATH = path.resolve('skills/napkin-visuals/scripts/napkin.mjs');

import {
  BUILT_IN_STYLES,
  LEGACY_STYLE_MAP,
  parseArgs,
  resolveStyleId,
  maskToken,
  redactSecrets,
  sanitizeFilename,
  validateOutputUrl,
  computeCacheKey,
  getConfigPaths,
  writeConfig,
  readConfig,
  resolveApiKey,
  buildVisualPayload,
  mapApiError,
} from '../skills/napkin-visuals/scripts/napkin.mjs';

function makeTempDir(prefix = 'napkin-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test('BUILT_IN_STYLES contains exactly 25 verified Napkin styles across 5 categories', () => {
  assert.equal(BUILT_IN_STYLES.length, 25);
  const counts = {};
  const ids = new Set();
  for (const s of BUILT_IN_STYLES) {
    assert.ok(s.id && /^[A-Z0-9]+$/.test(s.id), `Invalid style id: ${s.id}`);
    assert.ok(s.name && s.category && s.description);
    assert.ok(!ids.has(s.id), `Duplicate style id: ${s.id}`);
    ids.add(s.id);
    counts[s.category] = (counts[s.category] || 0) + 1;
  }
  assert.deepEqual(counts, {
    colorful: 9,
    casual: 2,
    'hand-drawn': 3,
    formal: 9,
    monochrome: 2,
  });
  assert.equal(Object.keys(LEGACY_STYLE_MAP).length, 15);
});

test('resolveStyleId resolves names, slugs, refreshed IDs, legacy IDs, and custom IDs', () => {
  assert.equal(resolveStyleId('Spectrum Lines').id, 'CDQPRVVJCSTPRBBCD5Q6AWSDE8S0');
  assert.equal(resolveStyleId('blueprint-sketch').id, 'D1GPWS1DDHMPWSBK5NS34');
  assert.equal(resolveStyleId('Architects Plan').id, 'C5S66T39EHJP6X3K5NR6RRBE5NS34');
  assert.equal(resolveStyleId("Architect's Plan").id, 'C5S66T39EHJP6X3K5NR6RRBE5NS34');
  assert.equal(resolveStyleId('CDQPRVVJCSTPRBBCD5Q6AWR').id, 'CDQPRVVJCSTPRBBCD5Q6AWR');
  assert.equal(resolveStyleId('CDQPRVVJCSTPRBBCD5Q6AWR').legacy, true);
  assert.equal(resolveStyleId('vibrant strokes').id, 'CDQPRVVJCSTPRBBCD5Q6AWSDE8S0');
  const custom = resolveStyleId('MY_CUSTOM_BRAND_ID_123');
  assert.equal(custom.id, 'MY_CUSTOM_BRAND_ID_123');
  assert.equal(custom.custom, true);
});

test('maskToken never exposes full token', () => {
  assert.equal(maskToken('sk-1234567890abcdef'), 'sk-...cdef');
  assert.equal(maskToken('abcdefghij'), 'abc...ghij');
  assert.equal(maskToken('short'), '*****');
  assert.equal(maskToken(''), '');
});

test('redactSecrets strips secret token from error messages', () => {
  const secret = 'sk-super-secret-token-9876';
  const cleaned = redactSecrets(`Auth failed for Bearer ${secret} (token=${secret})`, secret);
  assert.ok(!cleaned.includes(secret));
  assert.match(cleaned, /\[REDACTED\]/);
});

test('sanitizeFilename blocks path traversal and Windows reserved names', () => {
  assert.equal(sanitizeFilename('arch-diagram'), 'arch-diagram');
  assert.throws(() => sanitizeFilename('../evil'), /Invalid filename/i);
  assert.throws(() => sanitizeFilename('a/b/c'), /Invalid filename/i);
  assert.throws(() => sanitizeFilename('a\\b'), /Invalid filename/i);
  assert.throws(() => sanitizeFilename('CON'), /Invalid filename/i);
  assert.throws(() => sanitizeFilename('nul.svg'), /Invalid filename/i);
  assert.throws(() => sanitizeFilename('bad\0name'), /Invalid filename/i);
  assert.equal(sanitizeFilename('my diagram: v1?'), 'my-diagram-v1');
});

test('validateOutputUrl allows only https matching api host or configured baseUrl origin', () => {
  assert.equal(
    validateOutputUrl('https://api.napkin.ai/v1/visual/req1/file/f1', 'https://api.napkin.ai'),
    true
  );
  assert.equal(
    validateOutputUrl('http://api.napkin.ai/v1/visual/req1/file/f1', 'https://api.napkin.ai'),
    false
  );
  assert.equal(
    validateOutputUrl('https://evil.example.com/v1/visual/req1/file/f1', 'https://api.napkin.ai'),
    false
  );
  assert.equal(
    validateOutputUrl('http://127.0.0.1:4567/v1/visual/req1/file/f1', 'http://127.0.0.1:4567'),
    true
  );
});

test('config read/write saves securely and honors env override precedence', () => {
  const dir = makeTempDir();
  try {
    const paths = getConfigPaths({ NAPKIN_CONFIG_DIR: dir });
    writeConfig({ apiKey: 'sk-file-token-1234' }, paths);
    assert.ok(fs.existsSync(paths.configFile));
    if (process.platform !== 'win32') {
      const mode = fs.statSync(paths.configFile).mode & 0o777;
      assert.equal(mode, 0o600);
    }
    const read = readConfig(paths);
    assert.equal(read.apiKey, 'sk-file-token-1234');

    assert.deepEqual(resolveApiKey({ NAPKIN_CONFIG_DIR: dir }), {
      apiKey: 'sk-file-token-1234',
      source: 'config',
      configFile: paths.configFile,
    });
    assert.deepEqual(resolveApiKey({ NAPKIN_CONFIG_DIR: dir, NAPKIN_API_KEY: 'sk-env-token-5678' }), {
      apiKey: 'sk-env-token-5678',
      source: 'env',
      configFile: paths.configFile,
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('parseArgs handles flags, equals syntax, booleans, and positionals', () => {
  const parsed = parseArgs([
    'generate',
    '--content', 'Step 1 -> Step 2',
    '--format=png',
    '--variations', '2',
    '--transparent',
    '--no-cache',
    '--json',
  ]);
  assert.equal(parsed.command, 'generate');
  assert.equal(parsed.flags.content, 'Step 1 -> Step 2');
  assert.equal(parsed.flags.format, 'png');
  assert.equal(parsed.flags.variations, '2');
  assert.equal(parsed.flags.transparent, true);
  assert.equal(parsed.flags['no-cache'], true);
  assert.equal(parsed.flags.json, true);
});

test('buildVisualPayload validates fields and rejects invalid options', () => {
  const payload = buildVisualPayload({
    content: '1. Ingest\n2. Transform\n3. Serve',
    format: 'png',
    style: 'Blueprint Sketch',
    lang: 'en-US',
    variations: '2',
    width: '1200',
    height: '800',
    transparent: true,
    'color-mode': 'dark',
    orientation: 'horizontal',
    context: 'Data pipeline docs',
    'text-extraction-mode': 'preserve',
    'sort-strategy': 'relevance',
  });
  assert.deepEqual(payload, {
    content: '1. Ingest\n2. Transform\n3. Serve',
    format: 'png',
    style_id: 'D1GPWS1DDHMPWSBK5NS34',
    language: 'en-US',
    number_of_visuals: 2,
    width: 1200,
    height: 800,
    transparent_background: true,
    color_mode: 'dark',
    orientation: 'horizontal',
    context: 'Data pipeline docs',
    text_extraction_mode: 'preserve',
    sort_strategy: 'relevance',
  });

  // Deprecated context-before / context-after still forwarded cleanly
  const dep = buildVisualPayload({
    content: 'Alpha beta gamma',
    format: 'svg',
    'context-before': 'Intro',
    'context-after': 'Summary',
  });
  assert.equal(dep.context_before, 'Intro');
  assert.equal(dep.context_after, 'Summary');

  assert.throws(() => buildVisualPayload({ content: '!!! ---', format: 'svg' }), /at least one word/i);
  assert.throws(() => buildVisualPayload({ content: 'a'.repeat(100_001), format: 'svg' }), /100,000 bytes/i);
  assert.throws(() => buildVisualPayload({ content: 'Hello', format: 'gif' }), /format/i);
  assert.throws(() => buildVisualPayload({ content: 'Hello', format: 'svg', variations: '5' }), /1 and 4/i);
  assert.throws(() => buildVisualPayload({ content: 'Hello', format: 'svg', width: '800' }), /PNG only/i);
  assert.throws(
    () => buildVisualPayload({ content: 'Hello', format: 'svg', variations: '2', 'visual-query': 'timeline' }),
    /visual_query/i
  );
  assert.throws(
    () => buildVisualPayload({ content: 'Hello', format: 'svg', 'visual-id': 'v1', 'visual-query': 'timeline' }),
    /cannot be combined/i
  );
});

test('computeCacheKey is deterministic and sensitive to payload changes', () => {
  const a = computeCacheKey({ format: 'svg', content: 'Hello world' });
  const b = computeCacheKey({ content: 'Hello world', format: 'svg' });
  const c = computeCacheKey({ content: 'Hello world', format: 'png' });
  assert.equal(a, b);
  assert.notEqual(a, c);
});

test('mapApiError returns retryability and actionable hint for Napkin v1.2 error codes', () => {
  assert.equal(mapApiError(429, 'rate_limit_exceeded').retryable, true);
  assert.equal(mapApiError(429, 'too_many_failed_attempts').retryable, false);
  assert.equal(mapApiError(500, 'internal_error').retryable, true);
  assert.equal(mapApiError(503, 'service_unavailable').retryable, true);
  assert.equal(mapApiError(402, 'no_credits').retryable, false);
  assert.match(mapApiError(402, 'no_credits').hint, /credits/i);
  assert.equal(mapApiError(402, 'generation_limit_exceeded').retryable, false);
  assert.equal(mapApiError(401, 'token_revoked').retryable, false);
  assert.equal(mapApiError(401, 'token_expired').retryable, false);
  assert.equal(mapApiError(410, 'request_expired').retryable, false);
  assert.match(mapApiError(410, 'request_expired').hint, /30 minutes/i);
});

test('CLI styles filters by category offline and setup reads stdin cleanly', async () => {
  const dir = makeTempDir();
  try {
    const stylesRes = await execFileAsync(process.execPath, [CLI_PATH, 'styles', '--category', 'hand-drawn', '--json'], {
      env: { ...process.env, NAPKIN_CONFIG_DIR: dir, NAPKIN_API_KEY: '' },
    });
    const parsedStyles = JSON.parse(stylesRes.stdout);
    assert.equal(parsedStyles.styles.length, 3);
    assert.ok(parsedStyles.styles.every((s) => s.category === 'hand-drawn'));

    const statusBefore = await execFileAsync(process.execPath, [CLI_PATH, 'status', '--json'], {
      env: { ...process.env, NAPKIN_CONFIG_DIR: dir, NAPKIN_API_KEY: '' },
    });
    assert.equal(JSON.parse(statusBefore.stdout).configured, false);

    // Pipe token via stdin (never in argv)
    const child = execFile(process.execPath, [CLI_PATH, 'setup', '--stdin', '--json'], {
      env: { ...process.env, NAPKIN_CONFIG_DIR: dir, NAPKIN_API_KEY: '' },
    });
    let out = '';
    child.stdout.on('data', (chunk) => { out += chunk; });
    await new Promise((resolve, reject) => {
      child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`exit ${code}`))));
      child.stdin.write('sk-stdin-secret-9999\n');
      child.stdin.end();
    });
    assert.ok(!out.includes('sk-stdin-secret-9999'));
    const setupParsed = JSON.parse(out);
    assert.equal(setupParsed.ok, true);
    assert.equal(setupParsed.maskedToken, 'sk-...9999');

    const statusAfter = await execFileAsync(process.execPath, [CLI_PATH, 'status', '--json'], {
      env: { ...process.env, NAPKIN_CONFIG_DIR: dir, NAPKIN_API_KEY: '' },
    });
    const afterParsed = JSON.parse(statusAfter.stdout);
    assert.equal(afterParsed.configured, true);
    assert.equal(afterParsed.maskedToken, 'sk-...9999');

    // Refuse to save API token inside a git repository or nested subdirectory
    const fakeRepo = makeTempDir('napkin-repo-');
    try {
      fs.mkdirSync(path.join(fakeRepo, '.git'));
      const nested = path.join(fakeRepo, 'sub', 'dir');
      await new Promise((resolve) => {
        const c = execFile(process.execPath, [CLI_PATH, 'setup', '--stdin', '--json'], {
          env: { ...process.env, NAPKIN_CONFIG_DIR: nested, NAPKIN_API_KEY: '' },
        });
        let sOut = '';
        c.stdout.on('data', (d) => { sOut += d; });
        c.on('exit', (code) => {
          assert.equal(code, 1);
          assert.match(sOut, /git repository/i);
          resolve();
        });
        c.stdin.write('sk-blocked-token-1234\n');
        c.stdin.end();
      });
      assert.equal(fs.existsSync(path.join(nested, 'config.json')), false);
    } finally {
      fs.rmSync(fakeRepo, { recursive: true, force: true });
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
