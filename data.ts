export type FundingInfo = {
  coin: "BTC";
  fundingRate: number;
  timestamp: string;
};

export async function fetchFunding(
  now = Date.now(),
  http: typeof fetch = fetch
): Promise<FundingInfo> {
  const url = "https://api.hyperliquid.xyz/info";

  const response = await http(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "fundingHistory",
      coin: "BTC",
      startTime: now - 24 * 60 * 60 * 1000,
      endTime: now,
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error("Hyperliquid HTTP " + response.status);
  }

  const rows: unknown = await response.json();

  if (!Array.isArray(rows) || !rows.length) {
    throw new Error("No funding history returned");
  }

  const valid = rows.filter(r =>
    r && r.coin === "BTC" &&
    Number.isSafeInteger(r.time) &&
    r.time <= now &&
    r.time >= now - 24 * 60 * 60 * 1000 &&
    typeof r.fundingRate === "string" &&
    /^[-+]?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(r.fundingRate) &&
    Number.isFinite(Number(r.fundingRate))
  ).sort((a, b) => b.time - a.time);

  if (!valid.length) {
    throw new Error("No valid BTC funding observations");
  }

  const latest = valid[0];

  if (now - latest.time > 2 * 60 * 60 * 1000) {
    throw new Error("Latest BTC funding observation is stale");
  }

  if (valid.some(r =>
    r.time === latest.time &&
    Number(r.fundingRate) !== Number(latest.fundingRate)
  )) {
    throw new Error("Conflicting BTC funding observations");
  }

  return {
    coin: "BTC",
    fundingRate: Number(latest.fundingRate),
    timestamp: new Date(latest.time).toISOString(),
  };
}
