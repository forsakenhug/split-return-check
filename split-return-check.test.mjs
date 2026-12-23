import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { check } from './split-return-check.mjs';

function trace() {
  return [
    { layout: 'split', sourceAnchor: 'middle', previewAnchor: 'middle' },
    { layout: 'preview' },
    { layout: 'split', sourceAnchor: 'middle', previewAnchor: 'middle' },
  ];
}

test('aligned after returning', () => assert.deepEqual(check(trace()), []));
test('preview can move before returning', () => {
  const t = trace();
  t[1].previewAnchor = 'bottom';
  assert.deepEqual(check(t), []);
});
test('rejects a preview reset to the top', () => {
  const t = trace();
  t[2].previewAnchor = 'top';
  assert.match(check(t)[0], /expected middle, got top/);
});
test('rejects a synchronized reset of both panes', () => {
  const t = trace();
  t[2].previewAnchor = t[2].sourceAnchor = 'top';
  assert.match(check(t)[0], /source anchor changed/);
});
test('rejects misaligned baseline', () => {
  const t = trace();
  t[0].previewAnchor = 'bottom';
  assert.match(check(t)[0], /initial split is not aligned/);
});
test('missing observation is not a pass', () => {
  const t = trace();
  delete t[2].previewAnchor;
  assert.throws(() => check(t), /final split needs/);
});
test('wrong sequence is not a pass', () => assert.throws(() => check(trace().slice(1)), /three/));
test('CLI return codes distinguish pass, regression and bad input', () => {
  const run = name => spawnSync(process.execPath, [
    fileURLToPath(new URL('./split-return-check.mjs', import.meta.url)),
    fileURLToPath(new URL(name, import.meta.url)),
  ], { encoding: 'utf8' });
  assert.equal(run('./aligned.json').status, 0);
  const reset = run('./reset.json');
  assert.equal(reset.status, 1);
  assert.match(reset.stderr, /preview lost source anchor/);
  assert.equal(run('./not-here.json').status, 2);
});
