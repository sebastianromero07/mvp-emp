// Public DefiLlama client (no API key required) with automatic local fallback

const FALLBACK_APYS = {
  'conservative-blend': [3.4, 3.52, 3.48, 3.6, 3.72, 3.68, 3.75, 3.81, 3.79, 3.85],
  'rwa-treasury': [4.55, 4.58, 4.6, 4.59, 4.62, 4.64, 4.61, 4.63, 4.66, 4.65],
  'balanced-multi': [5.8, 6.05, 5.9, 6.25, 6.45, 6.15, 6.3, 6.55, 6.35, 6.4],
};

function formatShortDate(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' });
}

function buildTimedFallback(values, totalDays = 180) {
  const now = Date.now();
  const stepDays = Math.max(1, Math.floor(totalDays / Math.max(1, values.length - 1)));
  return values.map((apy, idx) => {
    const offsetDays = (values.length - 1 - idx) * stepDays;
    const ts = now - offsetDays * 86_400_000;
    return {
      timestamp: ts,
      label: offsetDays === 0 ? 'Hoy' : formatShortDate(ts),
      apy,
    };
  });
}

function formatCompactUsd(num) {
  if (!num || Number.isNaN(num)) return '$0 USD';
  if (num >= 1_000_000_000) return `$${(num / 1_000_000_000).toFixed(2)}B USD`;
  if (num >= 1_000_000) return `$${(num / 1_000_000).toFixed(1)}M USD`;
  if (num >= 1_000) return `$${(num / 1_000).toFixed(0)}K USD`;
  return `$${num.toFixed(0)} USD`;
}

export async function fetchStellarYieldData(baseStrategies) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch('https://yields.llama.fi/pools', {
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const pools = Array.isArray(json?.data) ? json.data : [];

    const stellarUsdc = pools.filter(
      (p) =>
        (p.chain || '').toLowerCase() === 'stellar' &&
        (p.symbol || '').toUpperCase().includes('USDC') &&
        typeof p.apy === 'number'
    );

    const anyUsdc =
      stellarUsdc.length > 0
        ? stellarUsdc
        : pools
            .filter(
              (p) =>
                (p.symbol || '').toUpperCase() === 'USDC' &&
                p.stablecoin === true &&
                typeof p.apy === 'number' &&
                p.tvlUsd > 1_000_000
            )
            .slice(0, 6);

    const updated = baseStrategies.map((strat, idx) => {
      const match = anyUsdc[idx] || stellarUsdc[0];
      const fallbackPoints = buildTimedFallback(
        FALLBACK_APYS[strat.id] || [3.5, 3.7, 3.8]
      );
      if (!match) {
        return {
          ...strat,
          apyBase: Number((strat.apyVariable * 0.85).toFixed(2)),
          apyReward: Number((strat.apyVariable * 0.15).toFixed(2)),
          history30d: fallbackPoints,
        };
      }
      const liveApy = Number(Math.max(1.5, Math.min(18, match.apy)).toFixed(2));
      const baseApy = Number((match.apyBase ?? liveApy * 0.85).toFixed(2));
      const rewardApy = Number((match.apyReward ?? Math.max(0, liveApy - baseApy)).toFixed(2));
      return {
        ...strat,
        apyVariable: liveApy,
        apyBase: baseApy,
        apyReward: rewardApy,
        tvl: formatCompactUsd(match.tvlUsd),
        poolId: match.pool,
        history30d: buildTimedFallback([liveApy - 0.3, liveApy - 0.1, liveApy]),
      };
    });

    return { strategies: updated, source: 'defillama' };
  } catch {
    const fallback = baseStrategies.map((strat) => ({
      ...strat,
      apyBase: Number((strat.apyVariable * 0.85).toFixed(2)),
      apyReward: Number((strat.apyVariable * 0.15).toFixed(2)),
      history30d: buildTimedFallback(FALLBACK_APYS[strat.id] || [3.5, 3.7, 3.8]),
    }));
    return { strategies: fallback, source: 'reference' };
  }
}

export async function fetchPoolChart30d(poolId, fallbackSeries) {
  if (!poolId) return fallbackSeries;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`https://yields.llama.fi/chart/${poolId}`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const rows = Array.isArray(json?.data) ? json.data.slice(-365) : [];
    const points = rows
      .filter((r) => typeof r.apy === 'number')
      .map((r, idx, arr) => ({
        timestamp: new Date(r.timestamp).getTime() || Date.now(),
        label: idx === arr.length - 1 ? 'Hoy' : formatShortDate(r.timestamp),
        apy: Number(r.apy.toFixed(2)),
      }));
    return points.length >= 4 ? points : fallbackSeries;
  } catch {
    return fallbackSeries;
  }
}
