#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPublicClient, erc20Abi } from './monad.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const tokenInfo = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'token', 'token.json'), 'utf-8'));

function getArg(flag) {
  const i = process.argv.indexOf(flag);
  if (i === -1) return null;
  return process.argv[i + 1] ?? null;
}

const address = getArg('--address');
if (!address) {
  console.error('Usage: npm run balance -- --address 0x...');
  process.exit(2);
}

const token = tokenInfo.token.address;
const client = getPublicClient();

const [bal, decimals, sym] = await Promise.all([
  client.readContract({ address: token, abi: erc20Abi, functionName: 'balanceOf', args: [address] }),
  client.readContract({ address: token, abi: erc20Abi, functionName: 'decimals' }),
  client.readContract({ address: token, abi: erc20Abi, functionName: 'symbol' })
]);

const human = Number(bal) / (10 ** Number(decimals));
console.log(`${sym} balance for ${address}: ${human}`);
