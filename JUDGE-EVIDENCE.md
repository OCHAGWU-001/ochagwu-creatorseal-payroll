# Judge evidence — CreatorSeal Payroll (Hinkal track)
Built by Isaac Ochagwu Ijachi · Live: https://ochagwu-001.github.io/ochagwu-creatorseal-payroll/ · Repo: https://github.com/OCHAGWU-001/ochagwu-creatorseal-payroll

## 60-second demo
1. Open live demo — seeded batch: 5 payees (creators + AI agents), 350 USDT.
2. Public view: count + total + SHA-256 receipt-chain head; rows sealed (••••).
3. Auditor view, code AUDITOR-DEMO: full detail, chainValid true.
4. Creator view, "Video editor" / EDIT-4821: only that line (120 USDT) opens. Wrong code = nothing disclosed.
5. Add a payee: public proof updates, their amount never appears in it.
6. "Show exact settlement plan": real depositAndWithdraw(56, …) args + blockers.

## Evidence, not claims
- Tests: `npm test` — 24 assertions: SHA-256 known vectors; public JSON contains no names/amounts/wallets; tampered amount breaks chain head; per-creator code scoping (another creator's code rejected); auditor gating; Hinkal plan blockers + smallest-unit amounts.
- Sponsor depth: @hinkal/common prepareEthersHinkal → depositAndWithdraw batch private send → checkSendTransactionStatus per payee → getNullifyingKey read-only auditor. Docs verified 24 Dec 2026 (hinkal.io): BNB 56 Live, no BSC testnet.
- Leak benchmark: public payroll leaks payer, payees, amounts forever; CreatorSeal publishes only count/total/proof head (table in README + live page).
- Video: demo.mp4, 1280x720, ~2:44, narrated (Isaac + Ada voices).
- Honest limit: live settlement not executed — real mainnet funds + relayer fee + Isaac's funded-wallet signature required. No faked tx hash anywhere.

## Submission checklist
- [x] Codebase (public GitHub, author Isaac Ochagwu Ijachi)
- [x] Live website (GitHub Pages, HTTP 200 verified)
- [x] Demo video (demo.mp4)
- [ ] X intro thread (final text in X-POST.md — parent posts from @OCHAGWU001, attach demo.mp4)
- [ ] HackQuest submit (fields in SUBMISSION-FIELDS.md — parent submits draft 0267cd34-45a0-43c1-95b6-604a8711f938)
