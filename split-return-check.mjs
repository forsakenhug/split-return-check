import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function check(trace) {
  if (!Array.isArray(trace) || trace.length !== 3 ||
      trace.some((item, i) => item?.layout !== ['split', 'preview', 'split'][i])) {
    throw new Error('Expected three settled snapshots: split, preview, split');
  }
  const [before, , after] = trace;
  for (const [label, frame] of [['initial', before], ['final', after]]) {
    if (typeof frame.sourceAnchor !== 'string' || !frame.sourceAnchor.trim() ||
        typeof frame.previewAnchor !== 'string' || !frame.previewAnchor.trim()) {
      throw new Error(label + ' split needs sourceAnchor and previewAnchor');
    }
  }
  if (before.sourceAnchor !== before.previewAnchor) {
    return ['initial split is not aligned: cannot isolate the return'];
  }
  if (after.sourceAnchor !== before.sourceAnchor) {
    return ['source anchor changed: expected ' + before.sourceAnchor + ', got ' + after.sourceAnchor];
  }
  if (after.previewAnchor !== after.sourceAnchor) {
    return ['preview lost source anchor: expected ' + after.sourceAnchor + ', got ' + after.previewAnchor];
  }
  return [];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length !== 3) throw new Error('Usage: node split-return-check.mjs trace.json');
    const failures = check(JSON.parse(readFileSync(process.argv[2], 'utf8')));
    if (failures.length) {
      console.error(failures.join('\n'));
      process.exitCode = 1;
    } else {
      console.log('Split return retained the source anchor');
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
