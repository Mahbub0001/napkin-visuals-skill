import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const SKILL_DIR = path.resolve('skills/napkin-visuals');
const SKILL_MD = path.join(SKILL_DIR, 'SKILL.md');

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  assert.ok(match, 'SKILL.md must begin with YAML frontmatter delimited by ---');
  const raw = match[1];
  const body = match[2];
  const fields = {};
  for (const line of raw.split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.+)$/);
    if (kv) {
      fields[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
    }
  }
  return { fields, raw, body };
}

test('no duplicate root SKILL.md exists alongside skills/napkin-visuals/SKILL.md', () => {
  assert.ok(fs.existsSync(SKILL_MD), 'skills/napkin-visuals/SKILL.md must exist');
  assert.ok(!fs.existsSync(path.resolve('SKILL.md')), 'Root SKILL.md must not exist (avoids duplicate discovery)');
});

test('SKILL.md frontmatter satisfies agentskills.io specification', () => {
  const { fields, body } = parseFrontmatter(fs.readFileSync(SKILL_MD, 'utf8'));
  const folderName = path.basename(SKILL_DIR);

  assert.equal(fields.name, folderName, 'frontmatter name must match folder name');
  assert.match(fields.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.ok(fields.name.length <= 64);

  assert.ok(fields.description && fields.description.length > 40, 'description must be descriptive');
  assert.ok(fields.description.length <= 1024, 'description must be <= 1024 chars');

  for (const kw of ['diagram', 'flowchart', 'workflow', 'architecture', 'mind map', 'chart', 'slide']) {
    assert.ok(fields.description.toLowerCase().includes(kw), `description should include trigger word: ${kw}`);
  }

  assert.ok(body.length > 500, 'SKILL.md body should contain actionable instructions');
  assert.ok(body.length < 18000, 'SKILL.md should stay concise and offload tables to references/');
});

test('all relative paths referenced in SKILL.md exist inside skills/napkin-visuals/', () => {
  const content = fs.readFileSync(SKILL_MD, 'utf8');
  const refs = new Set();
  for (const m of content.matchAll(/(?<![A-Za-z0-9_.\-\/])(?:scripts|references|assets)\/[A-Za-z0-9._\-\/]+/g)) {
    refs.add(m[0].replace(/[.,:;`)'"]+$/, ''));
  }
  assert.ok(refs.size >= 4, 'SKILL.md should reference scripts/napkin.mjs and references/*.md');
  for (const rel of refs) {
    const full = path.join(SKILL_DIR, rel);
    assert.ok(fs.existsSync(full), `Referenced path does not exist inside skill folder: ${rel}`);
  }
});

test('skill directory is self-contained with zero runtime dependencies', () => {
  const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'));
  assert.equal(pkg.dependencies, undefined, 'package.json must have zero runtime dependencies');
  assert.ok(fs.existsSync(path.join(SKILL_DIR, 'scripts', 'napkin.mjs')));
  assert.ok(fs.existsSync(path.join(SKILL_DIR, 'references', 'styles.md')));
  assert.ok(fs.existsSync(path.join(SKILL_DIR, 'references', 'prompt-patterns.md')));
  assert.ok(fs.existsSync(path.join(SKILL_DIR, 'references', 'api-errors.md')));
});
