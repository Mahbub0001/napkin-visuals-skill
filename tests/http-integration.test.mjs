import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const CLI_PATH = path.resolve('skills/napkin-visuals/scripts/napkin.mjs');

function makeTempDir(prefix = 'napkin-int-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function startMockServer(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        url: `http://127.0.0.1:${addr.port}`,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

async function runCli(args, env = {}) {
  try {
    const res = await execFileAsync(process.execPath, [CLI_PATH, ...args], {
      env: { ...process.env, ...env },
      timeout: 15000,
    });
    return { code: 0, stdout: res.stdout, stderr: res.stderr };
  } catch (err) {
    return { code: err.code ?? 1, stdout: err.stdout ?? '', stderr: err.stderr ?? '' };
  }
}

test('MISSING_API_KEY returns structured onboarding JSON and exits 2', async () => {
  const dir = makeTempDir();
  try {
    const res = await runCli(['generate', '--content', 'User -> API -> DB', '--json'], {
      NAPKIN_CONFIG_DIR: dir,
      NAPKIN_API_KEY: '',
    });
    assert.equal(res.code, 2);
    const body = JSON.parse(res.stdout);
    assert.equal(body.ok, false);
    assert.equal(body.code, 'MISSING_API_KEY');
    assert.match(body.instructions, /app\.napkin\.ai/i);
    assert.match(body.instructions, /Developer/i);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('dry-run previews payload without calling API or spending credits', async () => {
  const dir = makeTempDir();
  let hitCount = 0;
  const mock = await startMockServer((req, res) => {
    hitCount += 1;
    res.writeHead(500);
    res.end();
  });
  try {
    const res = await runCli(
      ['generate', '--content', 'Plan -> Build -> Ship', '--format', 'svg', '--style', 'Slate Brief', '--dry-run', '--json'],
      {
        NAPKIN_CONFIG_DIR: dir,
        NAPKIN_API_KEY: '',
        NAPKIN_API_BASE_URL: mock.url,
      }
    );
    assert.equal(res.code, 0);
    assert.equal(hitCount, 0);
    const body = JSON.parse(res.stdout);
    assert.equal(body.dryRun, true);
    assert.equal(body.payload.style_id, 'CSQQ4VB1DGPK4BB3DXP6YWHDE8S0');
  } finally {
    await mock.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('successful SVG generation polls pending -> pending -> completed, downloads with Bearer auth, and caches', async () => {
  const dir = makeTempDir();
  const outDir = makeTempDir('napkin-out-');
  let createCalls = 0;
  let statusCalls = 0;
  let fileAuth = '';
  let mockUrl = '';

  const svgContent = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><text>OK</text></svg>';

  const mock = await startMockServer((req, res) => {
    if (req.method === 'POST' && req.url === '/v1/visual') {
      createCalls += 1;
      assert.equal(req.headers.authorization, 'Bearer sk-mock-valid-1234');
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        const parsed = JSON.parse(body);
        assert.equal(parsed.format, 'svg');
        res.writeHead(201, {
          'Content-Type': 'application/json',
          'X-RateLimit-Limit': '10',
          'X-RateLimit-Remaining': '9',
          'X-RateLimit-Reset': String(Math.floor(Date.now() / 1000) + 60),
          'X-RateLimit-Window': 'minute',
          'X-API-Version': '1.2.2',
        });
        res.end(JSON.stringify({ id: 'req-svg-1', status: 'pending' }));
      });
      return;
    }
    if (req.method === 'GET' && req.url === '/v1/visual/req-svg-1/status') {
      statusCalls += 1;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      if (statusCalls < 3) {
        res.end(JSON.stringify({ id: 'req-svg-1', status: 'pending' }));
      } else {
        res.end(
          JSON.stringify({
            id: 'req-svg-1',
            status: 'completed',
            generated_files: [
              {
                url: `${mockUrl}/v1/visual/req-svg-1/file/file-1`,
                visual_id: 'vis-1',
                style_id: 'CSQQ4VB1DGPK4BB3DXP6YWHDE8S0',
                width: 200,
                height: 100,
              },
            ],
            warnings: [{ code: 'not_enough_visuals', message: 'Only 1 available' }],
          })
        );
      }
      return;
    }
    if (req.method === 'GET' && req.url === '/v1/visual/req-svg-1/file/file-1') {
      fileAuth = req.headers.authorization || '';
      res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
      res.end(svgContent);
      return;
    }
    res.writeHead(404);
    res.end();
  });
  mockUrl = mock.url;

  try {
    const env = {
      NAPKIN_CONFIG_DIR: dir,
      NAPKIN_API_KEY: 'sk-mock-valid-1234',
      NAPKIN_API_BASE_URL: mock.url,
      NAPKIN_POLL_INITIAL_MS: '10',
      NAPKIN_POLL_MAX_MS: '30',
    };
    const res1 = await runCli(
      ['generate', '--content', 'Client -> Gateway -> Service', '--format', 'svg', '--style', 'Slate Brief', '--out', outDir, '--name', 'arch', '--json'],
      env
    );
    assert.equal(res1.code, 0, res1.stderr || res1.stdout);
    const body1 = JSON.parse(res1.stdout);
    assert.equal(body1.ok, true);
    assert.equal(body1.cached, false);
    assert.equal(body1.requestId, 'req-svg-1');
    assert.equal(createCalls, 1);
    assert.equal(statusCalls, 3);
    assert.equal(fileAuth, 'Bearer sk-mock-valid-1234');
    assert.equal(body1.files.length, 1);
    assert.equal(fs.readFileSync(body1.files[0].absolutePath, 'utf8'), svgContent);
    assert.equal(body1.warnings[0].code, 'not_enough_visuals');
    assert.equal(body1.rateLimit.remaining, 9);

    // Second identical request hits local cache without calling API
    const outDir2 = makeTempDir('napkin-out2-');
    try {
      const res2 = await runCli(
        ['generate', '--content', 'Client -> Gateway -> Service', '--format', 'svg', '--style', 'Slate Brief', '--out', outDir2, '--name', 'arch-copy', '--json'],
        env
      );
      assert.equal(res2.code, 0);
      const body2 = JSON.parse(res2.stdout);
      assert.equal(body2.cached, true);
      assert.equal(createCalls, 1);
      assert.equal(fs.readFileSync(body2.files[0].absolutePath, 'utf8'), svgContent);
    } finally {
      fs.rmSync(outDir2, { recursive: true, force: true });
    }
  } finally {
    await mock.close();
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(outDir, { recursive: true, force: true });
  }
});

test('supports PNG and PPT downloads with multiple variations', async () => {
  const dir = makeTempDir();
  const outDir = makeTempDir('napkin-multi-');
  let mockUrl = '';
  const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const pptBytes = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);

  const mock = await startMockServer((req, res) => {
    if (req.method === 'POST' && req.url === '/v1/visual') {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        const parsed = JSON.parse(body);
        const id = parsed.format === 'ppt' ? 'req-ppt' : 'req-png';
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ id, status: 'pending' }));
      });
      return;
    }
    if (req.url === '/v1/visual/req-png/status') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          id: 'req-png',
          status: 'completed',
          generated_files: [
            { url: `${mockUrl}/v1/visual/req-png/file/1`, visual_id: 'v1', style_id: 's1', width: 800, height: 600 },
            { url: `${mockUrl}/v1/visual/req-png/file/2`, visual_id: 'v2', style_id: 's1', width: 800, height: 600 },
          ],
        })
      );
      return;
    }
    if (req.url === '/v1/visual/req-ppt/status') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          id: 'req-ppt',
          status: 'completed',
          generated_files: [{ url: `${mockUrl}/v1/visual/req-ppt/file/1`, visual_id: 'v1', style_id: 's1' }],
        })
      );
      return;
    }
    if (req.url?.startsWith('/v1/visual/req-png/file/')) {
      res.writeHead(200, { 'Content-Type': 'image/png' });
      res.end(pngBytes);
      return;
    }
    if (req.url === '/v1/visual/req-ppt/file/1') {
      res.writeHead(200, { 'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
      res.end(pptBytes);
      return;
    }
    res.writeHead(404);
    res.end();
  });
  mockUrl = mock.url;

  try {
    const env = {
      NAPKIN_CONFIG_DIR: dir,
      NAPKIN_API_KEY: 'sk-mock-valid-1234',
      NAPKIN_API_BASE_URL: mock.url,
      NAPKIN_POLL_INITIAL_MS: '10',
    };
    const pngRes = await runCli(
      ['generate', '--content', 'One -> Two', '--format', 'png', '--variations', '2', '--width', '800', '--out', outDir, '--name', 'slide', '--json'],
      env
    );
    assert.equal(pngRes.code, 0, pngRes.stderr || pngRes.stdout);
    const pngBody = JSON.parse(pngRes.stdout);
    assert.equal(pngBody.files.length, 2);
    assert.match(pngBody.files[0].fileName, /slide-1\.png$/);
    assert.match(pngBody.files[1].fileName, /slide-2\.png$/);
    assert.deepEqual(fs.readFileSync(pngBody.files[0].absolutePath), pngBytes);

    const pptRes = await runCli(
      ['generate', '--content', 'Deck overview points', '--format', 'ppt', '--out', outDir, '--name', 'deck', '--json'],
      env
    );
    assert.equal(pptRes.code, 0, pptRes.stderr || pptRes.stdout);
    const pptBody = JSON.parse(pptRes.stdout);
    assert.match(pptBody.files[0].fileName, /deck\.pptx$/);
    assert.deepEqual(fs.readFileSync(pptBody.files[0].absolutePath), pptBytes);
  } finally {
    await mock.close();
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(outDir, { recursive: true, force: true });
  }
});

test('retries 429 rate_limit_exceeded respecting Retry-After and succeeds', async () => {
  const dir = makeTempDir();
  const outDir = makeTempDir('napkin-429-');
  let attempts = 0;
  let mockUrl = '';

  const mock = await startMockServer((req, res) => {
    if (req.method === 'POST' && req.url === '/v1/visual') {
      attempts += 1;
      if (attempts === 1) {
        res.writeHead(429, {
          'Content-Type': 'application/json',
          'Retry-After': '0.05',
        });
        res.end(
          JSON.stringify({
            error: 'rate_limit_exceeded',
            message: 'Too many requests',
            limit: 10,
            window: 'minute',
            retry_after: 0.05,
          })
        );
        return;
      }
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: 'req-after-429', status: 'pending' }));
      return;
    }
    if (req.url === '/v1/visual/req-after-429/status') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          id: 'req-after-429',
          status: 'completed',
          generated_files: [{ url: `${mockUrl}/v1/visual/req-after-429/file/1` }],
        })
      );
      return;
    }
    if (req.url === '/v1/visual/req-after-429/file/1') {
      res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
      res.end('<svg/>');
      return;
    }
    res.writeHead(404);
    res.end();
  });
  mockUrl = mock.url;

  try {
    const res = await runCli(
      ['generate', '--content', 'Retry test diagram', '--out', outDir, '--no-cache', '--json'],
      {
        NAPKIN_CONFIG_DIR: dir,
        NAPKIN_API_KEY: 'sk-mock-valid-1234',
        NAPKIN_API_BASE_URL: mock.url,
        NAPKIN_POLL_INITIAL_MS: '10',
      }
    );
    assert.equal(res.code, 0, res.stderr || res.stdout);
    assert.equal(attempts, 2);
  } finally {
    await mock.close();
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(outDir, { recursive: true, force: true });
  }
});

test('does not retry 401, 402, 400, 410 errors and never leaks token', async () => {
  const cases = [
    { status: 401, error: 'token_expired', msg: 'Token expired' },
    { status: 402, error: 'no_credits', msg: 'Out of credits' },
    { status: 400, error: 'validation_failed', msg: 'content invalid' },
    { status: 410, error: 'request_expired', msg: 'Expired' },
  ];
  for (const c of cases) {
    const dir = makeTempDir();
    let calls = 0;
    const secret = 'sk-never-leak-this-secret';
    const mock = await startMockServer((req, res) => {
      calls += 1;
      res.writeHead(c.status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: c.error, message: `${c.msg} (${secret})` }));
    });
    try {
      const res = await runCli(['generate', '--content', 'Error test content', '--no-cache', '--json'], {
        NAPKIN_CONFIG_DIR: dir,
        NAPKIN_API_KEY: secret,
        NAPKIN_API_BASE_URL: mock.url,
      });
      assert.equal(res.code, 1);
      assert.equal(calls, 1, `Should not retry ${c.status} ${c.error}`);
      assert.ok(!res.stdout.includes(secret), `Secret leaked in stdout for ${c.error}`);
      assert.ok(!res.stderr.includes(secret), `Secret leaked in stderr for ${c.error}`);
      const parsed = JSON.parse(res.stdout);
      assert.equal(parsed.ok, false);
      assert.equal(parsed.code, c.error);
      assert.equal(parsed.status, c.status);
    } finally {
      await mock.close();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});
