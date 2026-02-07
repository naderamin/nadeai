#!/usr/bin/env node

import { execSync } from 'node:child_process';

function getArg(flag) {
  const i = process.argv.indexOf(flag);
  if (i === -1) return null;
  return process.argv[i + 1] ?? null;
}

const address = getArg('--address');
if (!address) {
  console.error('Usage: npm run demo -- --address 0x...');
  process.exit(2);
}

console.log('NadeAI demo (token-gated)');
console.log('Address:', address);

for (const f of ['examples/clean_input.txt', 'examples/malicious_webpage.txt']) {
  console.log('\n---');
  console.log('File:', f);
  const out = execSync(`node src/shield.js --address ${address} --file ${f}`, { encoding: 'utf-8' });
  const j = JSON.parse(out);
  console.log('Gated:', j.gated);
  console.log('Risk:', j.report.risk);
  if (j.gated) {
    console.log('Finding IDs:', (j.report.finding_ids || []).join(', '));
  } else {
    console.log('Reasons:', (j.report.output?.reasons || []).slice(0, 3).join(' | '));
  }
}
