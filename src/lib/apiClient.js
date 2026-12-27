// API client for Python FastAPI backend with automatic offline/demo fallback
import {
  computeBreakdown,
  computePending,
  parseBankNotification,
} from './savingsMath.js';

const API_BASE = import.meta.env.VITE_API_URL || '';

const LOCAL_STORAGE_KEY = 'bolsillo_defindex_state_v1';

function createInitialLocalState(email, passkeyId, stellarMeta = {}) {
  const rules = {
    rounding_enabled: true,
    rounding_step_pen: 2,
    guilty_tax_enabled: true,
    guilty_tax_pen: 3,
    fixed_biweekly_enabled: true,
    fixed_biweekly_pen: 20,
  };
  const seeds = [
    { id: 'c-1', bank: 'Yape', merchant: 'Starbucks Jockey', amount_pen: 14.2 },
    { id: 'c-2', bank: 'BCP', merchant: 'Rappi Delivery', amount_pen: 27.4 },
    { id: 'c-3', bank: 'Interbank', merchant: 'Tambo+', amount_pen: 9.3 },
    { id: 'c-4', bank: 'BBVA', merchant: 'Metro Supermercado', amount_pen: 48.6 },
  ].map((s) => ({
    ...s,
    ...computeBreakdown(s.amount_pen, s.merchant, rules),
    created_at: new Date().toISOString(),
  }));

  const pendingPen = computePending(seeds, rules);
  const publicKey =
    stellarMeta.publicKey ||
    `G${btoa(email).replace(/[^A-Z2-7]/gi, 'A').toUpperCase().slice(0, 55).padEnd(55, '7')}`;
  return {
    user_id: email,
    email,
    stellar: {
      public_key: publicKey,
      network: 'TESTNET',
      friendbot_funded: Boolean(stellarMeta.friendbotFunded),
      xlm_balance: stellarMeta.xlmBalance || '0.00',
      explorer_url: `https://stellar.expert/explorer/testnet/account/${publicKey}`,
      trustlines: ['USDC:GBBD47...ZLLFLA5', 'DEFINDEX_TESTNET_V1'],
      passkey_credential_id: passkeyId,
    },
    rules,
    piggybank: {
      pending_pen: pendingPen,
      consumos_count: seeds.length,
      consumptions: seeds,
    },
    vault: {
      vault_id: 'CDEFINDEXVAULTUSDCSTELLARSOROBANPERU0001',
      vault_name: 'DeFindex USDC Blend Autocompound',
      balance_usdc: 42.15,
      apy_percent: 3.8,
      daily_yield_usdc: 0.01,
    },
    history: [],
    _pendingQuote: null,
  };
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveLocal(state) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
  return state;
}

async function requestJson(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function registerPasskeyAccount(email, passkeyCredentialId, stellarMeta = {}) {
  const clean = email.trim().toLowerCase();
  try {
    const data = await requestJson('/api/auth/passkey-register', {
      method: 'POST',
      body: JSON.stringify({
        email: clean,
        passkey_credential_id: passkeyCredentialId,
        public_key: stellarMeta.publicKey || null,
        encrypted_seed: stellarMeta.encryptedSeed || null,
        fund_testnet: Boolean(stellarMeta.fundTestnet),
      }),
    });
    saveLocal(data);
    return { data, source: 'api' };
  } catch {
    const existing = loadLocal();
    if (existing && existing.email === clean) {
      if (stellarMeta.publicKey && existing.stellar?.public_key !== stellarMeta.publicKey) {
        existing.stellar = {
          ...(existing.stellar || {}),
          public_key: stellarMeta.publicKey,
          network: 'TESTNET',
          friendbot_funded: Boolean(stellarMeta.friendbotFunded),
          xlm_balance: stellarMeta.xlmBalance || '0.00',
          explorer_url: `https://stellar.expert/explorer/testnet/account/${stellarMeta.publicKey}`,
          passkey_credential_id: passkeyCredentialId,
        };
        saveLocal(existing);
      }
      return { data: existing, source: 'local' };
    }
    const created = saveLocal(createInitialLocalState(clean, passkeyCredentialId, stellarMeta));
    return { data: created, source: 'local' };
  }
}

export async function fetchDashboard(userId) {
  try {
    const data = await requestJson(`/api/dashboard/${encodeURIComponent(userId)}`);
    saveLocal(data);
    return { data, source: 'api' };
  } catch {
    const local = loadLocal();
    if (!local) throw new Error('Sesión no iniciada');
    return { data: local, source: 'local' };
  }
}

export async function updateUserRules(userId, rules) {
  try {
    const data = await requestJson(`/api/rules/${encodeURIComponent(userId)}`, {
      method: 'PUT',
      body: JSON.stringify(rules),
    });
    saveLocal(data);
    return { data, source: 'api' };
  } catch {
    const local = loadLocal();
    local.rules = rules;
    local.piggybank.pending_pen = computePending(local.piggybank.consumptions, rules);
    saveLocal(local);
    return { data: local, source: 'local' };
  }
}

export async function addConsumption(userId, payload) {
  try {
    const res = await requestJson(`/api/consumptions/${encodeURIComponent(userId)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    saveLocal(res.dashboard);
    return { data: res.dashboard, added: res.added, source: 'api' };
  } catch {
    const local = loadLocal();
    let bank = payload.bank || 'Yape';
    let merchant = payload.merchant || 'Consumo Comercio';
    let amount = Number(payload.amount_pen || 0);

    if (payload.raw_email_text) {
      const parsed = parseBankNotification(payload.raw_email_text);
      bank = parsed.bank;
      merchant = parsed.merchant;
      amount = parsed.amount;
    }

    const br = computeBreakdown(amount, merchant, local.rules);
    const added = {
      id: `c-${Date.now().toString(36)}`,
      bank,
      ...br,
      created_at: new Date().toISOString(),
    };
    local.piggybank.consumptions.unshift(added);
    local.piggybank.consumos_count = local.piggybank.consumptions.length;
    local.piggybank.pending_pen = computePending(local.piggybank.consumptions, local.rules);
    saveLocal(local);
    return { data: local, added, source: 'local' };
  }
}

export async function createSweepQuote(userId) {
  try {
    const quote = await requestJson(`/api/sweep/quote/${encodeURIComponent(userId)}`, {
      method: 'POST',
    });
    return { quote, source: 'api' };
  } catch {
    const local = loadLocal();
    const base = Number(local.piggybank.pending_pen || 0);
    const uniqueCents = 0.03;
    const payable = Number((base + uniqueCents).toFixed(2));
    const effectiveRate = 3.75 * 1.0045;
    const estimatedUsdc = Number((payable / effectiveRate).toFixed(2));
    const ref = `BOL-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
    const quote = {
      base_amount_pen: base,
      unique_cents_pen: uniqueCents,
      payable_amount_pen: payable,
      fx_rate_pen_per_usdc: 3.75,
      spread_bps: 45,
      effective_rate_pen_per_usdc: Number(effectiveRate.toFixed(4)),
      estimated_usdc: estimatedUsdc,
      reference_code: ref,
      qr_payload: `yape://pay?merchant=BolsilloPeru&amount=${payable}&ref=${ref}`,
    };
    local._pendingQuote = quote;
    saveLocal(local);
    return { quote, source: 'local' };
  }
}

export async function confirmSweepPayment(userId, referenceCode, paidAmountPen, passkeySignature) {
  try {
    const res = await requestJson('/api/webhooks/payment-confirmed', {
      method: 'POST',
      body: JSON.stringify({
        user_id: userId,
        reference_code: referenceCode,
        paid_amount_pen: paidAmountPen,
        passkey_signature: passkeySignature,
      }),
    });
    saveLocal(res.dashboard);
    return { data: res.dashboard, txHash: res.tx_hash, source: 'api' };
  } catch {
    const local = loadLocal();
    const quote = local._pendingQuote;
    const newBal = Number((local.vault.balance_usdc + quote.estimated_usdc).toFixed(2));
    local.vault.balance_usdc = newBal;
    local.vault.daily_yield_usdc = Number(((newBal * (local.vault.apy_percent / 100)) / 365).toFixed(2));
    local.piggybank.consumptions = [];
    local.piggybank.consumos_count = 0;
    local.piggybank.pending_pen = local.rules.fixed_biweekly_enabled ? Number(local.rules.fixed_biweekly_pen) : 0;
    const txHash = `local_${Date.now().toString(16)}`;
    local.history.unshift({
      id: `tx-${Date.now().toString(36)}`,
      type: 'sweep_deposit',
      amount_pen: paidAmountPen,
      amount_usdc: quote.estimated_usdc,
      tx_hash: txHash,
      reference_code: referenceCode,
      created_at: new Date().toISOString(),
    });
    local._pendingQuote = null;
    saveLocal(local);
    return { data: local, txHash, source: 'local' };
  }
}

export async function withdrawVaultUsdc(userId, payload) {
  try {
    const res = await requestJson(`/api/vault/withdraw/${encodeURIComponent(userId)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    saveLocal(res.dashboard);
    return { data: res.dashboard, txHash: res.tx_hash, estimatedPen: res.estimated_pen, source: 'api' };
  } catch {
    const local = loadLocal();
    const amt = Number(payload.amount_usdc);
    if (amt > local.vault.balance_usdc) {
      throw new Error('Saldo insuficiente en tu bóveda DeFindex');
    }
    local.vault.balance_usdc = Number((local.vault.balance_usdc - amt).toFixed(2));
    const penOut = Number((amt * 3.73).toFixed(2));
    const txHash = `wd_${Date.now().toString(16)}`;
    local.history.unshift({
      id: `tx-${Date.now().toString(36)}`,
      type: 'withdraw',
      amount_pen: penOut,
      amount_usdc: amt,
      destination: `${payload.destination_type} (${payload.destination_account})`,
      tx_hash: txHash,
      created_at: new Date().toISOString(),
    });
    saveLocal(local);
    return { data: local, txHash, estimatedPen: penOut, source: 'local' };
  }
}

export function loadLocalSession() {
  return loadLocal();
}

export function clearLocalSession() {
  try {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // ignore
  }
}
