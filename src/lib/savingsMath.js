export const GUILTY_KEYWORDS = [
  'starbucks',
  'rappi',
  'pedidosya',
  'pedidos ya',
  'juan valdez',
  'dunkin',
  'bembos',
  'kfc',
  'mcdonald',
  'burger king',
  'uber eats',
  'cineplanet',
  'cinemark',
  'cafe',
  'café',
  'coffee',
  'delivery',
  'pizza',
  'sushi',
];

export function isGuiltyMerchant(merchant = '') {
  const m = merchant.toLowerCase();
  return GUILTY_KEYWORDS.some((kw) => m.includes(kw));
}

export function calcRounding(amount, step) {
  if (![1, 2, 5].includes(step)) {
    throw new Error('El paso de redondeo debe ser 1, 2 o 5');
  }
  if (amount <= 0) {
    throw new Error('El monto debe ser mayor a 0');
  }
  const nextMultiple = Math.ceil(amount / step) * step;
  return Number((nextMultiple - amount).toFixed(2));
}

export function computeBreakdown(amountPen, merchant, rules) {
  const roundingPen = rules.rounding_enabled ? calcRounding(amountPen, rules.rounding_step_pen) : 0;
  const isGuilty = isGuiltyMerchant(merchant);
  const guiltyTaxPen = rules.guilty_tax_enabled && isGuilty ? Number(rules.guilty_tax_pen) : 0;
  return {
    amount_pen: Number(amountPen.toFixed(2)),
    merchant,
    rounding_pen: roundingPen,
    guilty_tax_pen: guiltyTaxPen,
    total_saved_pen: Number((roundingPen + guiltyTaxPen).toFixed(2)),
    is_guilty_pleasure: isGuilty,
  };
}

export function computePending(consumptions, rules) {
  const sum = consumptions.reduce((acc, c) => acc + Number(c.total_saved_pen || 0), 0);
  const fixed = rules.fixed_biweekly_enabled ? Number(rules.fixed_biweekly_pen || 0) : 0;
  return Number((sum + fixed).toFixed(2));
}

export function parseBankNotification(txt = '') {
  const amtMatch = txt.match(/(?:S\/|PEN)\s*([0-9]+(?:[.,][0-9]{1,2})?)/i);
  const amount = amtMatch ? Number(amtMatch[1].replace(',', '.')) : 15.4;
  const merchMatch = txt.match(/(?:en|a)\s+([A-Z0-9ÁÉÍÓÚÑa-z0-9\s.&-]{2,32}?)(?:\s+(?:por|el)|$)/i);
  const merchant = merchMatch ? merchMatch[1].trim() : 'Consumo Comercio';
  let bank = 'Banca Perú';
  if (/yape/i.test(txt)) bank = 'Yape';
  else if (/interbank/i.test(txt)) bank = 'Interbank';
  else if (/bbva/i.test(txt)) bank = 'BBVA';
  else if (/bcp/i.test(txt)) bank = 'BCP';
  return { bank, merchant, amount };
}
