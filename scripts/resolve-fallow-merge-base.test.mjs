import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const helper = fileURLToPath(new URL('./resolve-fallow-merge-base.sh', import.meta.url));
const sha = /^[0-9a-f]{40}$/;

test('merge-base resolver accepts one full base and rejects invalid or ambiguous refs', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fallow-merge-base-'));
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const run = ref => spawnSync('bash', [helper, ref], { cwd: dir, encoding: 'utf8' });
  const commit = (name, value) => {
    writeFileSync(join(dir, 'history.txt'), value);
    git('add', 'history.txt');
    git('commit', '-m', name);
    return git('rev-parse', 'HEAD');
  };

  try {
    git('init', '-q');
    git('config', 'user.email', 'fixture@example.test');
    git('config', 'user.name', 'Merge-base fixture');
    const root = commit('root', 'root\n');
    const base = commit('base', 'base\n');
    const child = commit('child', 'child\n');

    const valid = run(base);
    assert.equal(valid.status, 0, valid.stderr);
    assert.equal(valid.stdout.trim(), base);
    assert.match(valid.stdout.trim(), sha);

    const short = run(base.slice(0, 7));
    assert.equal(short.status, 2);
    assert.match(short.stderr, /full 40-character PR base SHA/);
    const missing = run('c'.repeat(40));
    assert.equal(missing.status, 2);
    assert.match(missing.stderr, /could not resolve a merge base/);

    git('checkout', '--detach', root);
    const right = commit('right', 'right\n');
    const rightTree = git('rev-parse', 'HEAD^{tree}');
    git('checkout', '--detach', base);
    const leftTree = git('rev-parse', 'HEAD^{tree}');
    const leftMerge = git('commit-tree', leftTree, '-p', base, '-p', right);
    const rightMerge = git('commit-tree', rightTree, '-p', right, '-p', base);
    git('checkout', '--detach', leftMerge);
    const ambiguous = run(rightMerge);
    assert.equal(ambiguous.status, 2);
    assert.match(ambiguous.stderr, /exactly one unique merge base; found 2/);
    assert.deepEqual(git('merge-base', '--all', leftMerge, rightMerge).split('\n').sort(), [base, right].sort());

    git('checkout', '--detach', child);
    const single = run(base);
    assert.equal(single.status, 0, single.stderr);
    assert.equal(single.stdout.trim(), base);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
