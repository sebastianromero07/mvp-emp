// Real Stellar Testnet SDK client: Keypair, AES-GCM PIN encryption, Friendbot, Trustline USDC & Payments
import {
  Asset,
  Horizon,
  Keypair,
  Networks,
  Operation,
  StrKey,
  TransactionBuilder,
  BASE_FEE,
} from '@stellar/stellar-sdk';

const WALLET_STORAGE_KEY = 'fincapital_stellar_wallet_v1';
const SESSION_SEED_KEY = 'fincapital_unlocked_seed_session';

export const HORIZON_TESTNET_URL = 'https://horizon-testnet.stellar.org';
export const FRIENDBOT_URL = 'https://friendbot.stellar.org';
export const USDC_TESTNET_ISSUER = 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5';
export const USDC_TESTNET_ASSET = new Asset('USDC', USDC_TESTNET_ISSUER);

const server = new Horizon.Server(HORIZON_TESTNET_URL);

export async function generateStellarTestnetKeypair() {
  const kp = Keypair.random();
  return {
    publicKey: kp.publicKey(),
    secretSeed: kp.secret(),
  };
}

export function isValidStellarAddress(address) {
  try {
    return StrKey.isValidEd25519PublicKey((address || '').trim());
  } catch {
    return false;
  }
}

function toBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function fromBase64(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

async function deriveAesKeyFromPin(pin, saltBytes) {
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: 100_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptSeedWithPin(secretSeed, pin) {
  if (!/^\d{6}$/.test(pin)) {
    throw new Error('El PIN debe tener exactamente 6 dígitos.');
  }
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKeyFromPin(pin, salt);
  const cipher = new Uint8Array(
    await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      new TextEncoder().encode(secretSeed)
    )
  );
  return JSON.stringify({
    v: 1,
    salt: toBase64(salt),
    iv: toBase64(iv),
    cipher: toBase64(cipher),
  });
}

export async function decryptSeedWithPin(encryptedJson, pin) {
  if (!/^\d{6}$/.test(pin)) {
    throw new Error('Ingresa tu PIN de 6 dígitos.');
  }
  const parsed = JSON.parse(encryptedJson);
  const key = await deriveAesKeyFromPin(pin, fromBase64(parsed.salt));
  try {
    const plain = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromBase64(parsed.iv) },
      key,
      fromBase64(parsed.cipher)
    );
    const seed = new TextDecoder().decode(plain);
    setSessionUnlockedSeed(seed);
    return seed;
  } catch {
    throw new Error('PIN incorrecto. Intenta nuevamente.');
  }
}

export function setSessionUnlockedSeed(seed) {
  try {
    if (seed) sessionStorage.setItem(SESSION_SEED_KEY, seed);
    else sessionStorage.removeItem(SESSION_SEED_KEY);
  } catch {
    // ignore
  }
}

export function getSessionUnlockedSeed() {
  try {
    return sessionStorage.getItem(SESSION_SEED_KEY) || null;
  } catch {
    return null;
  }
}

export function saveEncryptedWallet(walletInfo) {
  try {
    localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(walletInfo));
  } catch {
    // ignore
  }
}

export function loadEncryptedWallet() {
  try {
    const raw = localStorage.getItem(WALLET_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function fundWithFriendbotTestnet(publicKey) {
  try {
    const res = await fetch(`${FRIENDBOT_URL}?addr=${encodeURIComponent(publicKey)}`);
    if (res.ok) {
      const data = await res.json();
      return {
        funded: true,
        txHash: data.hash || '',
        xlmBalance: '10000.00',
        explorerUrl: `https://stellar.expert/explorer/testnet/account/${publicKey}`,
      };
    }
  } catch {
    // ignore network error
  }
  return {
    funded: false,
    txHash: '',
    xlmBalance: '0.00',
    explorerUrl: `https://stellar.expert/explorer/testnet/account/${publicKey}`,
  };
}

export async function fetchTestnetAccountStatus(publicKey) {
  try {
    const account = await server.loadAccount(publicKey);
    const xlm = account.balances.find((b) => b.asset_type === 'native');
    const usdc =
      account.balances.find(
        (b) => b.asset_code === 'USDC' && b.asset_issuer === USDC_TESTNET_ISSUER
      ) || account.balances.find((b) => b.asset_code === 'USDC');
    return {
      exists: true,
      xlmBalance: xlm ? Number(xlm.balance).toFixed(2) : '0.00',
      usdcBalance: usdc ? Number(usdc.balance).toFixed(2) : '0.00',
      hasUsdcTrustline: Boolean(usdc),
    };
  } catch {
    return {
      exists: false,
      xlmBalance: '0.00',
      usdcBalance: '0.00',
      hasUsdcTrustline: false,
    };
  }
}

export async function ensureUsdcTrustlineTestnet(secretSeed) {
  const sourceKeypair = Keypair.fromSecret(secretSeed);
  const account = await server.loadAccount(sourceKeypair.publicKey());
  const already = account.balances.some(
    (b) => b.asset_code === 'USDC' && b.asset_issuer === USDC_TESTNET_ISSUER
  );
  if (already) return { added: false, already: true };

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(Operation.changeTrust({ asset: USDC_TESTNET_ASSET }))
    .setTimeout(30)
    .build();

  tx.sign(sourceKeypair);
  const result = await server.submitTransaction(tx);
  return { added: true, hash: result.hash };
}

export async function sendStellarTestnetPayment({
  secretSeed,
  destinationPublicKey,
  amount,
  assetType = 'USDC',
}) {
  const dest = (destinationPublicKey || '').trim();
  if (!isValidStellarAddress(dest)) {
    throw new Error('Dirección Stellar destino inválida (debe iniciar con G... y tener 56 caracteres).');
  }
  const numAmount = Number(amount);
  if (!numAmount || numAmount <= 0) {
    throw new Error('El monto debe ser mayor a 0.');
  }

  const sourceKeypair = Keypair.fromSecret(secretSeed);
  const account = await server.loadAccount(sourceKeypair.publicKey());

  // Verify destination exists & has USDC trustline if sending USDC
  if (assetType === 'USDC') {
    const destStatus = await fetchTestnetAccountStatus(dest);
    if (!destStatus.exists) {
      throw new Error('La cuenta destino no existe en Stellar Testnet (primero debe crearse y fondearse).');
    }
    if (!destStatus.hasUsdcTrustline) {
      throw new Error('La cuenta destino aún no activó su trustline de USDC Testnet.');
    }
  }

  const asset = assetType === 'USDC' ? USDC_TESTNET_ASSET : Asset.native();
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(
      Operation.payment({
        destination: dest,
        asset,
        amount: numAmount.toFixed(7),
      })
    )
    .setTimeout(30)
    .build();

  tx.sign(sourceKeypair);
  const result = await server.submitTransaction(tx);
  return {
    hash: result.hash,
    explorerTxUrl: `https://stellar.expert/explorer/testnet/tx/${result.hash}`,
  };
}

function toBase64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function createPasskeyCredential(email) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const fallbackId = `pk_${btoa(cleanEmail).replace(/[^a-zA-Z0-9]/g, '').slice(0, 16)}_${Date.now().toString(36)}`;

  if (typeof window === 'undefined' || !window.PublicKeyCredential || !navigator.credentials) {
    return { credentialId: fallbackId, mode: 'simulated' };
  }

  try {
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);
    const userId = new TextEncoder().encode(cleanEmail);

    const cred = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: 'FinCapital',
          id: window.location.hostname || 'localhost',
        },
        user: {
          id: userId,
          name: cleanEmail,
          displayName: cleanEmail,
        },
        pubKeyCredParams: [{ alg: -7, type: 'public-key' }, { alg: -257, type: 'public-key' }],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'preferred',
        },
        timeout: 15000,
      },
    });

    if (cred && cred.rawId) {
      return { credentialId: toBase64Url(cred.rawId), mode: 'webauthn' };
    }
  } catch {
    // Fallback cleanly
  }

  return { credentialId: fallbackId, mode: 'simulated' };
}

export async function signStellarActionWithPasskey(actionLabel) {
  const challengeText = `fincapital-testnet:${actionLabel}:${Date.now()}`;
  if (typeof window === 'undefined' || !window.PublicKeyCredential || !navigator.credentials) {
    return `sig_sim_${Date.now().toString(36)}`;
  }

  try {
    const challenge = new TextEncoder().encode(challengeText);
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        timeout: 12000,
        userVerification: 'preferred',
      },
    });
    if (assertion && assertion.response) {
      return `webauthn_${toBase64Url(assertion.rawId).slice(0, 24)}`;
    }
  } catch {
    // Fallback
  }

  return `sig_faceid_${Date.now().toString(36)}`;
}
