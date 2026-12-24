# CreatorSeal Payroll — Private Creator & AI-Agent Payroll on BNB Chain

**Built by Isaac Ochagwu Ijachi** for the **BNB Privacy Hackathon — Hinkal Private Transactions track ($2,500)**.

- 🌐 **Live demo:** https://ochagwu-001.github.io/ochagwu-creatorseal-payroll/
- 💻 **Repo:** https://github.com/OCHAGWU-001/ochagwu-creatorseal-payroll
- 🎬 **Demo video:** [`demo.mp4`](demo.mp4) in this repo (~2–3 min, narrated)

## The problem

Pay a creator team on a public chain and every salary becomes a permanent, searchable record. Competitors poach your editor with the exact number. Your AI-agent budget leaks your strategy. Your thumbnail designer's income is visible to anyone with a block explorer — forever.

## The product

CreatorSeal seals a whole payroll batch — creators, freelancers and AI agents — into **one private Hinkal batch send on BNB Chain**:

- **Public batch proof:** anyone can verify the batch exists, how many payees it has, the batch total, and a tamper-evident SHA-256 receipt-chain head. Accountability without exposure.
- **Sealed individuals:** names, wallets and amounts never appear in the public view (the test suite asserts the public JSON contains none of them).
- **Per-creator selective disclosure:** each creator's own code/viewing key opens **only their line** — the proof they show a bank, landlord or tax officer without exposing the whole payroll.
- **Auditor view:** full, chain-verified detail behind an auditor code; in production this is Hinkal's read-only nullifying-key session (`getNullifyingKey()`), which can view but cannot spend.
- **Hash-chained receipts:** change any amount after sealing and the chain head breaks — verified in tests.

## Hinkal integration (real SDK path)

Verified against Hinkal's public TypeScript SDK docs (hinkal.io, Dec 2026). BNB Chain mainnet (**chainId 56**) is listed Live; no BSC testnet is listed.

```bash
npm install @hinkal/common
```

```js
import { prepareEthersHinkal } from '@hinkal/common/providers/prepareEthersHinkal';

const hinkal = await prepareEthersHinkal(signer, { generateProofRemotely: true });
const { depositTxHash, scheduleId } = await hinkal.depositAndWithdraw(
  56,                 // BNB Chain mainnet
  tokenAddress,       // payroll stablecoin contract
  recipientAmounts,   // bigint[] — one per payee, smallest unit
  recipientAddresses  // payee wallets
);
await hinkal.checkSendTransactionStatus(scheduleId); // per-payee payout status
const auditorKey = hinkal.getNullifyingKey();        // read-only disclosure
```

`depositAndWithdraw` is Hinkal's Public→Public private send: funds shield from the payer, then unshield to each payee with no on-chain link between them. The full guarded implementation is in [`hinkal-adapter.mjs`](hinkal-adapter.mjs); `CreatorSeal.hinkalPlan()` in [`core.js`](core.js) builds the exact call arguments for a batch and lists every blocker before signing.

## Honest status — read this

- ✅ Working live demo (batch sealing, public proof, receipts, Public/Auditor/Creator views, settlement plan).
- ✅ 24 automated tests pass (`npm test`): SHA-256 vectors, public-view leak checks, tamper-evident chain, disclosure scoping, Hinkal plan blockers/arguments.
- ⚠️ **Live settlement has not been executed.** It spends real funds plus the Hinkal relayer fee on BNB Chain mainnet (no BSC testnet in Hinkal docs) and must be signed by Isaac's own funded wallet. The demo is labelled demo mode everywhere and **never fakes a transaction hash**. No private key, seed phrase or password is ever entered in this app — signing stays in the wallet.
- Next step after judging/approval: connect Isaac's wallet, set the payroll token address + payee wallets, run one small live batch, publish `depositTxHash` + `scheduleId` status here.

## Run it

```bash
npm test     # 24 checks, no dependencies
npm start    # http://localhost:8080
```

## Files

| File | What |
|---|---|
| `index.html` | Judge-facing live demo (static, GitHub Pages) |
| `core.js` | Batch sealing, public proof, receipts, disclosure, Hinkal plan (browser + Node) |
| `hinkal-adapter.mjs` | Real `@hinkal/common` settlement implementation (not auto-run) |
| `tests/test.js` | 24 assertions |
| `demo.mp4` | Narrated demo video |
| `JUDGE-EVIDENCE.md` | 60-second judge path + leak benchmark |
| `SUBMISSION-FIELDS.md` | Exact HackQuest field values |
| `X-POST.md` | X intro thread (final text) |

## What leaks today vs what stays sealed

| Field | Public-chain payroll | CreatorSeal + Hinkal |
|---|---|---|
| Payer wallet | Visible forever | Batch proof only |
| Each payee wallet | Visible forever | Sealed (Hinkal private send) |
| Each amount / salary | Visible forever | Sealed; own-line disclosure only |
| Payee count + batch total | Visible | Public on purpose (accountability) |
| Receipt integrity | Tx hash per payment | Hash-chained batch head, tamper-evident |
| Auditor access | Everyone sees everything | Viewing-key / code-scoped disclosure |
