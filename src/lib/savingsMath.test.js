import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calcRounding,
  computeBreakdown,
  computePending,
  isGuiltyMerchant,
  parseBankNotification,
} from './savingsMath.js';

describe('Bolsillo PWA - Savings Math Unit Tests', () => {
  it('calcula redondeo a S/ 1, S/ 2 y S/ 5 correctamente', () => {
    assert.equal(calcRounding(14.2, 1), 0.8);
    assert.equal(calcRounding(14.2, 2), 1.8);
    assert.equal(calcRounding(14.2, 5), 0.8);
    assert.equal(calcRounding(10.0, 5), 0);
  });

  it('detecta comercios de gustito y aplica impuesto + redondeo', () => {
    const rules = {
      rounding_enabled: true,
      rounding_step_pen: 2,
      guilty_tax_enabled: true,
      guilty_tax_pen: 3,
      fixed_biweekly_enabled: true,
      fixed_biweekly_pen: 20,
    };

    assert.equal(isGuiltyMerchant('Starbucks Jockey'), true);
    assert.equal(isGuiltyMerchant('Metro Supermercado'), false);

    const starbucks = computeBreakdown(14.2, 'Starbucks Jockey', rules);
    assert.equal(starbucks.rounding_pen, 1.8);
    assert.equal(starbucks.guilty_tax_pen, 3);
    assert.equal(starbucks.total_saved_pen, 4.8);

    const pending = computePending([starbucks], rules);
    assert.equal(pending, 24.8);
  });

  it('extrae banco, comercio y monto de correos BCP / Yape', () => {
    const bcp = parseBankNotification('BCP: Realizaste un consumo en Starbucks Jockey por S/ 14.20');
    assert.equal(bcp.bank, 'BCP');
    assert.equal(bcp.merchant, 'Starbucks Jockey');
    assert.equal(bcp.amount, 14.2);

    const yape = parseBankNotification('Yape: Yapeaste S/ 27.40 a Rappi Delivery');
    assert.equal(yape.bank, 'Yape');
    assert.equal(yape.merchant, 'Rappi Delivery');
    assert.equal(yape.amount, 27.4);
  });
});
