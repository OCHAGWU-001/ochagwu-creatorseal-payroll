const assert = require('assert');
const m = require('../core.js');
let n = 0; const ok = (cond, msg) => { assert(cond, msg); n++; console.log('  ok -', msg); };

console.log('CreatorSeal core tests');
// SHA-256 known vectors
ok(m.sha256('') === 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 'sha256("") vector');
ok(m.sha256('abc') === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'sha256("abc") vector');

const rows = [
  { creator: 'Video editor', role: 'creator', amount: 120, wallet: '0x1111111111111111111111111111111111111111' },
  { creator: 'AI agent ops', role: 'ai-agent', amount: 75, wallet: '0x2222222222222222222222222222222222222222' },
  { creator: 'Thumbnail designer', role: 'creator', amount: 40 }
];
const meta = { label: 'December creator payroll', currency: 'USDT' };

// Backwards-compatible API
ok(m.batch(rows).total === 235 && m.batch(rows).count === 3, 'batch() total/count');
ok(m.disclose(rows, 'Video editor', 'CREATOR-DEMO').amount === 120, 'legacy disclose()');

// Public view leaks nothing individual
const pub = m.publicView(rows, meta);
const pubJson = JSON.stringify(pub);
ok(pub.ok && pub.payeeCount === 3 && pub.batchTotal === 235, 'public view count/total');
ok(!pubJson.includes('Video editor') && !pubJson.includes('120') && !pubJson.includes('0x1111'),
   'public view hides names, amounts, wallets');
ok(/^[0-9a-f]{64}$/.test(pub.proofHead) && pub.batchId.startsWith('CS-'), 'public proof head + batch id');
ok(pub.mode.includes('DEMO'), 'demo mode labelled, no fake settlement');

// Hash chain: valid, then tamper-evident
ok(m.verifyChain(rows, meta, pub.proofHead).ok, 'receipt chain verifies');
const tampered = rows.map(r => ({ ...r })); tampered[1].amount = 7500;
ok(!m.verifyChain(tampered, meta, pub.proofHead).ok, 'tampered amount breaks chain head');

// Per-creator selective disclosure
const codes = { 'Video editor': 'EDIT-4821', 'AI agent ops': 'AGENT-9054', 'Thumbnail designer': 'THUMB-3317' };
const mine = m.disclose(rows, 'AI agent ops', 'AGENT-9054', codes);
ok(mine.ok && mine.amount === 75 && !JSON.stringify(mine).includes('Video editor'),
   'creator code reveals only own line');
ok(!m.disclose(rows, 'AI agent ops', 'EDIT-4821', codes).ok, "another creator's code is rejected");
ok(!m.disclose(rows, 'AI agent ops', 'wrong', codes).ok, 'wrong code discloses nothing');

// Auditor view
ok(!m.auditorView(rows, meta, 'nope').ok, 'auditor wrong code rejected');
const aud = m.auditorView(rows, meta, 'AUDITOR-DEMO');
ok(aud.ok && aud.chainValid && aud.rows[0].amount === 120, 'auditor view full detail + valid chain');

// Validation
ok(m.validateRows([{ creator: '', amount: 5 }]).length > 0, 'empty name rejected');
ok(m.validateRows([{ creator: 'A', amount: 0 }]).length > 0, 'zero amount rejected');
ok(m.validateRows([{ creator: 'A', amount: 5, wallet: 'not-an-address' }]).length > 0, 'bad wallet rejected');
ok(!m.publicView([], meta).ok, 'empty batch rejected');

// Hinkal plan: honest blockers, exact SDK args when complete
const plan = m.hinkalPlan(rows, {});
ok(plan.chainId === 56 && plan.method === 'depositAndWithdraw' && !plan.readyToSign,
   'hinkal plan targets BNB 56 depositAndWithdraw, not ready without signer/token/wallets');
ok(plan.blockers.some(b => b.includes('signer')) && plan.blockers.some(b => b.includes('mainnet')),
   'blockers name signer + mainnet spend honestly');
const full = rows.map((r, i) => ({ ...r, wallet: r.wallet || '0x3333333333333333333333333333333333333333' }));
const ready = m.hinkalPlan(full, { tokenAddress: '0x4444444444444444444444444444444444444444', signerConnected: true });
ok(ready.readyToSign && ready.args.recipientAmounts[0] === '120000000000000000000',
   'complete plan ready to sign, amounts in smallest unit (18dp)');
ok(ready.args.recipientAddresses.length === 3, 'plan carries every payee address');

ok(m.leakBenchmark().length === 6, 'leak benchmark rows');
console.log(`\ncreatorseal assertions PASS (${n} checks)`);
