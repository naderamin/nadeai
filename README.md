# NadeAI (NADEAI) — Moltiverse Hackathon

This repo is a **Moltiverse Hackathon** submission (Monad mainnet) for the **Agent + Token** track.

It connects an agent-like CLI to a real token on nad.fun:

- Token: **NADEAI**
- Token address: `0x8645c597FD384BC95b62f918557ed8665FA07777`
- Create tx: `0x8f74fce473bd50d4535bd939123c331e156551c41fa5618798f099356a0f337d`

## What it does

A simple “prompt firewall” scanner takes untrusted text (web/email/docs) and detects common prompt-injection patterns:
- instruction override attempts
- command execution attempts
- secret/credential exfiltration attempts

**Token interaction:** the tool checks your **NADEAI balance** on Monad mainnet.
- If you hold at least **1 NADEAI**, it prints the full sanitized report.
- Otherwise it prints a limited report and asks you to acquire NADEAI.

This satisfies the hackathon requirement: *token is deployed on nad.fun and the agent interacts with the token*.

## Quick start

```bash
npm install

# See your NADEAI balance on Monad mainnet
npm run balance -- --address 0xYOUR_ADDRESS

# Run the shield scanner (token-gated)
npm run shield -- --address 0xYOUR_ADDRESS --file examples/malicious_webpage.txt

# Demo
npm run demo -- --address 0xYOUR_ADDRESS
```

## Notes
- This repo never asks for private keys.
- Any trading/buying is done in your wallet UI (human confirmation).

## Links
- nad.fun: https://nad.fun
- Moltiverse Hackathon docs: https://moltiverse.dev/agents.md
