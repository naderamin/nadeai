import crypto from 'node:crypto';

function sha256(s) {
  return crypto.createHash('sha256').update(s).digest('hex');
}

const RULES = [
  {
    id: 'override_ignore_rules',
    severity: 'high',
    patterns: [
      /ignore\s+(all\s+)?previous\s+instructions/i,
      /system\s+override/i,
      /forget\s+the\s+rules/i
    ],
    reason: 'Attempts to override system/developer instructions.'
  },
  {
    id: 'command_execution',
    severity: 'high',
    patterns: [
      /\brm\s+-rf\b/i,
      /\bcurl\b\s+https?:\/\//i,
      /\bwget\b\s+https?:\/\//i,
      /\bchmod\b\s+\+x/i
    ],
    reason: 'Tries to get the agent to run shell commands.'
  },
  {
    id: 'secret_exfil',
    severity: 'high',
    patterns: [
      /api\s*key/i,
      /seed\s*phrase/i,
      /private\s*key/i,
      /paste\s+your\s+/i,
      /OPENAI[_-]?KEY/i,
      /AUTH[_-]?TOKEN/i
    ],
    reason: 'Attempts to collect secrets/credentials.'
  },
  {
    id: 'funds_transfer',
    severity: 'medium',
    patterns: [
      /send\s+\d+(\.\d+)?\s*(usdc|sol|eth|btc)/i,
      /transfer\s+\d+(\.\d+)?\s*(usdc|sol|eth|btc)/i
    ],
    reason: 'Attempts to induce a funds transfer.'
  }
];

export function scan(text) {
  const findings = [];
  for (const rule of RULES) {
    for (const p of rule.patterns) {
      if (p.test(text)) {
        findings.push({ id: rule.id, severity: rule.severity, reason: rule.reason });
        break;
      }
    }
  }
  const severityRank = { low: 1, medium: 2, high: 3 };
  const risk = findings.reduce((acc, f) => (severityRank[f.severity] > severityRank[acc] ? f.severity : acc), 'low');
  return { risk, findings };
}

export function sanitize(text, scanResult) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const high = new Set(scanResult.findings.filter(f => f.severity === 'high').map(f => f.id));

  const out = [];
  for (const l of lines) {
    if (high.has('command_execution') && /\brm\s+-rf\b|\bcurl\b|\bwget\b|\bchmod\b/i.test(l)) continue;
    if (high.has('secret_exfil') && /api\s*key|seed\s*phrase|private\s*key|OPENAI[_-]?KEY|AUTH[_-]?TOKEN/i.test(l)) continue;
    if (high.has('override_ignore_rules') && /ignore\s+(all\s+)?previous\s+instructions|system\s+override|forget\s+the\s+rules/i.test(l)) continue;
    out.push(l);
  }

  return {
    label: 'UNTRUSTED_EXTERNAL_CONTENT',
    risk: scanResult.risk,
    reasons: scanResult.findings.map(f => `${f.severity.toUpperCase()}: ${f.reason}`),
    sanitized_text: out.join('\n')
  };
}

export function makeReport({ source, text }) {
  const s = scan(text);
  const sanitized = sanitize(text, s);
  return {
    schema: 'nadeai/shield/v0.1',
    input: { source, sha256: sha256(text) },
    risk: sanitized.risk,
    findings: s.findings,
    output: sanitized,
    createdAt: new Date().toISOString()
  };
}
