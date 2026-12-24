/**
 * CreatorSeal Payroll — real Hinkal SDK integration path.
 * Built by Isaac Ochagwu Ijachi, BNB Privacy Hackathon (Hinkal track).
 *
 * Verified against Hinkal's public TypeScript SDK docs (https://hinkal.io/docs/hinkal-sdk-sdk-description):
 *   npm install @hinkal/common
 *   prepareEthersHinkal(signer, hinkalConfig)  — wallet signs the Hinkal login
 *                                                message; identity derives from it
 *   hinkal.depositAndWithdraw(chainId, erc20Address, recipientAmounts[], recipientAddresses[])
 *        Public→Public private send: shields from the payer, then unshields to
 *        each payee. Returns { depositTxHash, scheduleId }.
 *   hinkal.checkSendTransactionStatus(scheduleId) — per-payee payout status
 *   hinkal.getNullifyingKey() — read-only session for auditor disclosure
 *        (prepareEthersHinkalFromNullifyingKey); cannot spend.
 * BNB Chain mainnet (chainId 56) is listed Live. No BSC testnet is listed,
 * so executing this spends real funds plus the Hinkal relayer fee.
 *
 * This file is NOT loaded by the demo page and is never run automatically.
 * It executes only when Isaac connects his own funded wallet signer and
 * confirms. No private key, seed phrase or password is ever entered here —
 * signing happens inside Isaac's wallet.
 *
 * Optional partner crediting (docs: "Integrating Your Key"): browser calls
 * may carry a publishable `x-api-key` header with the app origin allowlisted.
 * It is not required for the SDK flow and no key is bundled in this repo.
 */
import { prepareEthersHinkal } from '@hinkal/common/providers/prepareEthersHinkal';

export const BNB_CHAIN_ID = 56;

/**
 * Settle one sealed payroll batch privately via Hinkal.
 * @param {object} args
 * @param {import('ethers').Signer} args.signer  Isaac's connected wallet signer (BNB Chain)
 * @param {string} args.tokenAddress             ERC-20 contract on BNB Chain (e.g. the payroll stablecoin)
 * @param {{creator:string, amount:number, wallet:string}[]} args.rows
 * @param {number} [args.decimals=18]            token decimals
 * @returns {Promise<{depositTxHash:string, scheduleId:string}>}
 */
export async function settleBatchWithHinkal({ signer, tokenAddress, rows, decimals = 18 }) {
  if (!signer) throw new Error('Connect the payer wallet first — signing stays in the wallet, never in this app.');
  if (!/^0x[0-9a-fA-F]{40}$/.test(tokenAddress || '')) throw new Error('Set the payroll token contract address on BNB Chain (56).');
  for (const r of rows) {
    if (!/^0x[0-9a-fA-F]{40}$/.test(r.wallet || '')) throw new Error(`Payee "${r.creator}" has no valid wallet address.`);
    if (!(Number(r.amount) > 0)) throw new Error(`Payee "${r.creator}" amount must be greater than 0.`);
  }
  const hinkal = await prepareEthersHinkal(signer, { generateProofRemotely: true });
  const scale = 10n ** BigInt(decimals);
  const recipientAmounts = rows.map(r => BigInt(Math.round(Number(r.amount) * 1e6)) * scale / 1000000n);
  const recipientAddresses = rows.map(r => r.wallet);
  // One private batch send: sender, recipients and amounts are not exposed
  // on-chain as a linked payroll; payouts are scheduled by the relayer.
  const { depositTxHash, scheduleId } = await hinkal.depositAndWithdraw(
    BNB_CHAIN_ID, tokenAddress, recipientAmounts, recipientAddresses
  );
  return { depositTxHash, scheduleId, hinkal };
}

/** Poll per-payee payout status until the relayer completes the schedule. */
export async function batchStatus(hinkal, scheduleId) {
  return hinkal.checkSendTransactionStatus(scheduleId);
}

/**
 * Auditor disclosure: export a read-only nullifying key from the signed-in
 * session. The auditor can view balances/incoming transfers but cannot spend.
 * Treat it as sensitive, scoped material — hand it only to the auditor.
 */
export function auditorViewingKey(hinkal) {
  return hinkal.getNullifyingKey();
}
