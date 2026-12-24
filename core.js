/*
 * CreatorSeal Payroll — core logic (browser + Node, no dependencies).
 * Built by Isaac Ochagwu Ijachi for the BNB Privacy Hackathon (Hinkal track).
 * DEMO MODE, honestly labelled: builds the payroll batch, public proof,
 * hash-chained receipts and selective-disclosure views locally. Never moves
 * money, never fakes a transaction. Live settlement is the Hinkal SDK call
 * planned by hinkalPlan() and implemented in hinkal-adapter.mjs; it needs
 * Isaac's own funded wallet signer on BNB Chain.
 */
(function (g) {
  'use strict';
  /* SHA-256 (pure JS, deterministic in browser and Node) */
  function sha256(ascii) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var mathPow = Math.pow, maxWord = mathPow(2, 32), result = '';
    var words = [], asciiBitLength = ascii.length * 8;
    var hash = sha256.h = sha256.h || [], k = sha256.k = sha256.k || [];
    var primeCounter = k.length, isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (var i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (var j = 0; j < ascii.length; j++) {
      var code = ascii.charCodeAt(j);
      if (code >> 8) throw new Error('sha256: non-ASCII input — hash() utf8-encodes first');
      words[j >> 2] |= code << ((3 - j) % 4) * 8;
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (var block = 0; block < words.length;) {
      var w = words.slice(block, block += 16), oldHash = hash;
      hash = hash.slice(0, 8);
      for (var t = 0; t < 64; t++) {
        var w15 = w[t - 15], w2 = w[t - 2];
        var a = hash[0], e = hash[4];
        var temp1 = hash[7]
          + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25))
          + ((e & hash[5]) ^ ((~e) & hash[6]))
          + k[t]
          + (w[t] = t < 16 ? w[t] : (
              w[t - 16]
              + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3))
              + w[t - 7]
              + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))
            ) | 0);
        var temp2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22))
          + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (var u = 0; u < 8; u++) hash[u] = (hash[u] + oldHash[u]) | 0;
    }
    for (var v = 0; v < 8; v++) {
      for (var b = 3; b + 1; b--) {
        var byte = (hash[v] >> (b * 8)) & 255;
        result += (byte < 16 ? '0' : '') + byte.toString(16);
      }
    }
    return result;
  }
  function hash(str) { return sha256(unescape(encodeURIComponent(String(str)))); }

  var ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;
  function validateRows(rows) {
    var errors = [];
    if (!Array.isArray(rows) || rows.length === 0) errors.push('Batch needs at least one payee.');
    (rows || []).forEach(function (r, i) {
      if (!r || !String(r.creator || '').trim()) errors.push('Row ' + (i + 1) + ': payee name is required.');
      if (!(Number(r && r.amount) > 0)) errors.push('Row ' + (i + 1) + ': amount must be greater than 0.');
      if (r && r.wallet && !ADDRESS_RE.test(r.wallet)) errors.push('Row ' + (i + 1) + ': wallet must be a 0x 40-hex address.');
    });
    return errors;
  }

  function batchIdFor(rows, meta) {
    meta = meta || {};
    return 'CS-' + hash([meta.label || 'payroll', meta.currency || 'USDT',
      rows.map(function (r) { return r.creator + ':' + r.amount; }).join('|')].join('::')).slice(0, 12).toUpperCase();
  }
  function receipts(rows, meta) {
    var id = batchIdFor(rows, meta), prev = hash('GENESIS::' + id), out = [];
    rows.forEach(function (r, i) {
      var receipt = hash([prev, id, i + 1, r.creator, r.role || 'creator', r.amount,
        r.wallet || 'no-wallet-yet', r.status || 'queued'].join('::'));
      out.push({ index: i + 1, receipt: receipt, prev: prev });
      prev = receipt;
    });
    return { batchId: id, head: prev, receipts: out };
  }
  function verifyChain(rows, meta, expectedHead) {
    if (validateRows(rows).length) return { ok: false, error: 'Invalid rows' };
    var r = receipts(rows, meta);
    return { ok: r.head === expectedHead, head: r.head, batchId: r.batchId,
      error: r.head === expectedHead ? null : 'Receipt chain head mismatch — a row was changed after sealing.' };
  }

  /* Public view: proof the batch exists and its size — no names, amounts or
     wallets. This is all a stranger (or competitor) ever sees. */
  function publicView(rows, meta) {
    meta = meta || {};
    var errors = validateRows(rows);
    if (errors.length) return { ok: false, errors: errors };
    var chain = receipts(rows, meta);
    var total = rows.reduce(function (a, r) { return a + Number(r.amount); }, 0);
    return {
      ok: true, mode: 'DEMO — no funds moved, no transaction faked',
      batchId: chain.batchId, label: meta.label || 'Creator payroll',
      currency: meta.currency || 'USDT', payeeCount: rows.length,
      batchTotal: total, status: meta.status || 'sealed-demo',
      proofHead: chain.head,
      publicProof: 'Batch count + total + receipt-chain head only. Individual names, wallets and amounts stay sealed.',
      rows: rows.map(function (r, i) {
        return { payee: 'Payee #' + (i + 1), role: r.role || 'creator',
          amount: '••••', wallet: '••••', receipt: chain.receipts[i].receipt.slice(0, 16) + '…',
          status: r.status || 'queued' };
      })
    };
  }

  /* Auditor view: full detail only with the auditor code. In production this
     maps to Hinkal viewing keys / a read-only nullifying-key session. */
  function auditorView(rows, meta, code, auditorCode) {
    if (code !== (auditorCode || 'AUDITOR-DEMO')) return { ok: false, error: 'Wrong auditor code — nothing disclosed.' };
    var errors = validateRows(rows);
    if (errors.length) return { ok: false, errors: errors };
    var chain = receipts(rows, meta);
    return { ok: true, batchId: chain.batchId, proofHead: chain.head,
      chainValid: verifyChain(rows, meta, chain.head).ok,
      rows: rows.map(function (r, i) {
        return { creator: r.creator, role: r.role || 'creator', amount: Number(r.amount),
          wallet: r.wallet || null, receipt: chain.receipts[i].receipt, status: r.status || 'queued' };
      }) };
  }

  /* Per-creator selective disclosure: own code reveals ONLY own line — the
     proof a creator shows a bank/landlord/tax officer without exposing the
     whole payroll. codes = { creatorName: code }. */
  function disclose(rows, creator, code, codes, meta) {
    var expected = codes ? codes[creator] : 'CREATOR-DEMO';
    if (!expected || code !== expected) return { ok: false, error: 'Wrong disclosure code — nothing disclosed.' };
    var i = rows.findIndex(function (x) { return x.creator === creator; });
    if (i < 0) return { ok: false, error: 'Payee not found in this batch.' };
    var chain = receipts(rows, meta || {});
    return { ok: true, creator: creator, role: rows[i].role || 'creator',
      amount: Number(rows[i].amount), status: rows[i].status || 'queued',
      receipt: chain.receipts[i].receipt, batchId: chain.batchId,
      note: 'Only this line is disclosed. Every other payee stays sealed.' };
  }

  /* Hinkal integration plan (real SDK path, no fake settlement).
   * Verified against Hinkal public TypeScript SDK docs (hinkal.io, Dec 2026):
   *   npm install @hinkal/common
   *   prepareEthersHinkal(signer, config) — wallet signs login message
   *   hinkal.depositAndWithdraw(56, token, recipientAmounts[], recipientAddresses[])
   *     Public-to-Public private send; returns { depositTxHash, scheduleId }
   *   hinkal.checkSendTransactionStatus(scheduleId)
   *   hinkal.getNullifyingKey() — read-only auditor session
   * BNB Chain mainnet (56) listed Live; no BSC testnet listed, so live
   * settlement needs a funded wallet + relayer fees. This only PLANS the
   * call and reports blockers; hinkal-adapter.mjs executes it. */
  function hinkalPlan(rows, opts) {
    opts = opts || {};
    var decimals = opts.decimals == null ? 18 : opts.decimals;
    var blockers = validateRows(rows).slice();
    if (!opts.tokenAddress || !ADDRESS_RE.test(opts.tokenAddress))
      blockers.push('Token contract address on BNB Chain (chainId 56) not set.');
    rows.forEach(function (r, i) {
      if (!r.wallet) blockers.push('Row ' + (i + 1) + ' (' + r.creator + '): payee wallet address missing.');
    });
    if (!opts.signerConnected)
      blockers.push('Payer wallet signer not connected — Isaac must connect and sign; no key is ever entered in this app.');
    blockers.push('Live settlement spends real funds + Hinkal relayer fee on BNB Chain mainnet (56); no BSC testnet is listed in Hinkal docs. Demo mode moves nothing.');
    var scale = Math.pow(10, decimals);
    return {
      sdk: '@hinkal/common', chainId: 56, chain: 'BNB Chain mainnet',
      method: 'depositAndWithdraw',
      args: {
        chainId: 56, erc20Address: opts.tokenAddress || '<TOKEN_ADDRESS_ON_BNB_CHAIN>',
        recipientAmounts: rows.map(function (r) { return String(Math.round(Number(r.amount) * scale)); }),
        recipientAddresses: rows.map(function (r) { return r.wallet || '<PAYEE_WALLET>'; })
      },
      then: ['checkSendTransactionStatus(scheduleId) per payee',
             'getNullifyingKey() for read-only auditor disclosure'],
      readyToSign: blockers.length === 1,
      blockers: blockers
    };
  }

  function leakBenchmark() {
    return [
      { field: 'Payer wallet', publicChain: 'Visible forever', creatorSeal: 'Batch proof only' },
      { field: 'Each payee wallet', publicChain: 'Visible forever', creatorSeal: 'Sealed (Hinkal private send)' },
      { field: 'Each amount / salary', publicChain: 'Visible forever', creatorSeal: 'Sealed; own-line disclosure only' },
      { field: 'Payee count + batch total', publicChain: 'Visible', creatorSeal: 'Public on purpose (accountability)' },
      { field: 'Receipt integrity', publicChain: 'Tx hash per payment', creatorSeal: 'Hash-chained batch head, tamper-evident' },
      { field: 'Auditor access', publicChain: 'Everyone sees everything', creatorSeal: 'Viewing-key / code-scoped disclosure' }
    ];
  }

  function batch(rows) {
    var pub = publicView(rows, {});
    if (!pub.ok) return { count: 0, total: 0, errors: pub.errors, rows: [] };
    return { count: pub.payeeCount, total: pub.batchTotal, batchId: pub.batchId,
      publicProof: pub.publicProof, rows: pub.rows.map(function (r) {
        return { creator: r.payee, amount: r.amount, status: r.status };
      }) };
  }

  g.CreatorSeal = { sha256: hash, validateRows: validateRows, batch: batch,
    publicView: publicView, auditorView: auditorView, disclose: disclose,
    receipts: receipts, verifyChain: verifyChain, hinkalPlan: hinkalPlan,
    leakBenchmark: leakBenchmark };
  if (typeof module !== 'undefined') module.exports = g.CreatorSeal;
})(typeof window !== 'undefined' ? window : globalThis);
