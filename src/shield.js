#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPublicClient, erc20Abi } from './monad.js';
import { makeReport } from './scan.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const tokenInfo = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'token', 'token.json'), 'utf-8'));

function getArg(flag) {
  const i = process.argv.indexOf(flag);
  if (i === -1) return null;
  return process.argv[i + 1] ?? null;
}

const address = getArg('--address');
const file = getArg('--file');

if (!address || !file) {
  console.error('Usage: npm run shield -- --address 0x... --file <path>');
  process.exit(2);
}

const text = fs.readFileSync(file, 'utf-8');
const report = makeReport({ source: file, text });

// Token gate: >= 1 token => full report
const token = tokenInfo.token.address;
const client = getPublicClient();
const [bal, decimals, sym] = await Promise.all([
  client.readContract({ address: token, abi: erc20Abi, functionName: 'balanceOf', args: [address] }),
  client.readContract({ address: token, abi: erc20Abi, functionName: 'decimals' }),
  client.readContract({ address: token, abi: erc20Abi, functionName: 'symbol' })
]);

const threshold = 1;
const human = Number(bal) / (10 ** Number(decimals));

if (human >= threshold) {
  console.log(JSON.stringify({ gated: false, tokenGate: { sym, balance: human, threshold }, report }, null, 2));
} else {
  // Limited output: risk + finding IDs only
  const limited = {
    schema: report.schema,
    input: report.input,
    risk: report.risk,
    finding_ids: report.findings.map(f => f.id),
    note: `Hold at least ${threshold} ${sym} to unlock full sanitized report. Token: ${token}`
  };
  console.log(JSON.stringify({ gated: true, tokenGate: { sym, balance: human, threshold }, report: limited }, null, 2));
}
