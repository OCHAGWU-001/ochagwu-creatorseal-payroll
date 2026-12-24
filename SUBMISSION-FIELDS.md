# CreatorSeal Payroll — HackQuest submission fields (exact values)

HackQuest draft setup ID: 0267cd34-45a0-43c1-95b6-604a8711f938 (30%, NOT submitted — parent submits)
Hackathon: BNB Privacy Hackathon · Deadline: 15 Jan 2027 23:59 UTC
Track: Hinkal Private Transactions ($2,500)

| Field | Value |
|---|---|
| Project name | CreatorSeal Payroll |
| Tagline / one-liner | Private creator & AI-agent payroll on BNB Chain: public batch proof, sealed individual amounts, per-creator selective disclosure via Hinkal. |
| Team / builder | Isaac Ochagwu Ijachi (solo) |
| GitHub repo | https://github.com/OCHAGWU-001/ochagwu-creatorseal-payroll |
| Live demo / website | https://ochagwu-001.github.io/ochagwu-creatorseal-payroll/ |
| Demo video | demo.mp4 in repo root: https://github.com/OCHAGWU-001/ochagwu-creatorseal-payroll/blob/main/demo.mp4 (attach/upload the same file if HackQuest asks for a video file/link; 1280x720, ~2:44, narrated Isaac + Ada) |
| X intro post | Post the thread in X-POST.md from @OCHAGWU001 with demo.mp4 attached to post 1, then paste that post URL here: https://x.com/OCHAGWU001/status/2136038988872052888 (live Thu 24 Dec 2026, without video attached — X upload failed) |
| Public wallet address (only if asked) | 0xbfbb669fE893Ba9AcB4F35a292831cA984A74269 |
| Chain | BNB Chain mainnet (chainId 56) for live settlement; demo runs fully client-side |
| Stack | Vanilla JS/HTML/CSS (static GitHub Pages), Node test suite (24 assertions, zero dependencies), SHA-256 hash-chained receipts, @hinkal/common TypeScript SDK (prepareEthersHinkal, depositAndWithdraw, checkSendTransactionStatus, getNullifyingKey), ethers signer |
| Contract address | None deployed by this project — settlement uses Hinkal's privacy contracts via the SDK; no custom contract, no fake address |
| Transaction hash | None yet — honestly not executed (see blocker). Do not invent one. |

## Description (paste-ready)

CreatorSeal Payroll pays a whole creator team — editors, designers, freelancers and AI agents — in one private batch on BNB Chain. Paying people on a public chain makes every salary a permanent, searchable record: competitors poach with exact numbers and AI-agent budgets leak strategy. CreatorSeal keeps the accountability and seals the people. The public sees a batch proof — payee count, batch total and a tamper-evident SHA-256 receipt-chain head — while names, wallets and individual amounts stay sealed. Each creator can selectively disclose only their own line (to a bank, landlord or tax officer), and an auditor gets a full chain-verified view via a code today and Hinkal's read-only nullifying-key session in production. Settlement is one real Hinkal SDK call: depositAndWithdraw (Public-to-Public private send) on BNB Chain 56, shielding from the payer and unshielding to each payee with no on-chain link, tracked per payee with checkSendTransactionStatus. The live demo, codebase, 24 passing tests and narrated video are linked above. Honest status: the demo is labelled demo mode and fakes no transaction; live settlement spends real funds plus the Hinkal relayer fee on mainnet (Hinkal docs list no BSC testnet) and will be signed by Isaac's own funded wallet as the next step. No private key, seed phrase or password is ever entered in the app.

## How Hinkal is used (paste-ready)

Hinkal is the settlement layer, not decoration. @hinkal/common: prepareEthersHinkal(signer, config) derives the payer's private identity from a wallet signature; depositAndWithdraw(56, tokenAddress, recipientAmounts[], recipientAddresses[]) executes the whole payroll as one Public-to-Public private send; checkSendTransactionStatus(scheduleId) tracks each payee payout; getNullifyingKey() gives the auditor a read-only session that can view balances/incoming transfers but cannot spend. CreatorSeal.hinkalPlan() builds the exact call arguments from a sealed batch and lists blockers before signing; hinkal-adapter.mjs is the guarded production implementation. Verified against Hinkal's public SDK docs (hinkal.io) on 24 Dec 2026: BNB Chain 56 listed Live, no BSC testnet listed.

## Blocker / honest limit (paste-ready if asked)

Live mainnet settlement has not been executed yet: it requires Isaac's funded wallet signature, the payroll token address, payee wallet addresses, and real funds + relayer fee on BNB Chain mainnet. Everything else — live demo, public proof, receipts, disclosure views, settlement plan, adapter code, tests, video — is complete and verifiable now.

## Judge 60-second path

1. Open the live demo. 2. Public view: 5 payees, 350 USDT total, sealed rows, proof head. 3. Auditor view (AUDITOR-DEMO): full chain-verified detail. 4. Creator view (Video editor / EDIT-4821): only that line opens. 5. "Show exact settlement plan": real depositAndWithdraw arguments + honest blockers. 6. Repo: npm test = 24 checks.

## Track fit (official brief)
BNB Chain blog Hinkal brief: "Build a BNB Chain app with a private transaction flow at the core of what it does. Examples include payroll, merchant checkout, treasury and settlement, selective disclosure, and payments for AI agents or creators." CreatorSeal is payroll + selective disclosure + creator/AI-agent payments — three named examples in one product. Every HackQuest submission needs: codebase, app website, X intro post, video pitch (HackQuest page) — all four are ready above except the X post URL, which exists after parent posts the thread.
Fee note (Hinkal docs, Dec 2026): relayer fee = flat fee (gas, per chain) + amount x variableRate/10000; Hinkal App sends/withdrawals 25 bps, API 10 bps + flat. Exact fee is quoted by the SDK/relayer at signing time — budget for it on top of payroll total + BNB gas.


Video note Thu 24 Dec 2026: use https://github.com/OCHAGWU-001/ochagwu-creatorseal-payroll/blob/main/demo.mp4 (demo.mp4 in GitHub repo). YouTube upload failed file attach, held.
