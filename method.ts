import { fetchFunding } from "./data.js";
import { render } from "./report.js";

export async function run(
  request: string,
  load = fetchFunding,
  thresholdText = process.env.EXTREME_THRESHOLD
): Promise<string> {
  const query = request.trim();

  if (!/^(btc|bitcoin)(?:\s+(?:funding(?:\s+rate)?|check|alert|status))*$/i.test(query)) {
    throw new Error(
      "Unsupported request. Use BTC funding; no forecasts or other assets."
    );
  }

  const threshold = thresholdText === undefined
    ? 0.0005
    : Number(thresholdText);

  if (!Number.isFinite(threshold) || threshold <= 0 || threshold > 1) {
    throw new Error(
      "EXTREME_THRESHOLD must be a positive decimal no greater than 1"
    );
  }

  const { fundingRate, timestamp } = await load();

  const extreme = Math.abs(fundingRate) > threshold;

  const fmt = (n: number) =>
    (n * 100).toFixed(6) + "%";

  const direction = fundingRate > 0
    ? "Positive"
    : fundingRate < 0
      ? "Negative"
      : "Zero";

  return render({
    title: "BTC funding rate check",
    points: [
      extreme
        ? "Extreme funding rate detected."
        : "No extreme funding alert.",
      direction + " funding; this is an observation, not a price forecast."
    ],
    evidence: [
      "https://api.hyperliquid.xyz/info",
      "Hyperliquid fundingHistory (BTC), observation " + timestamp
    ],
    data: {
      fundingRateDecimal: fundingRate,
      fundingRatePercent: fmt(fundingRate),
      absoluteThresholdPercent: fmt(threshold),
      observedAt: timestamp,
      source: "Hyperliquid fundingHistory",
      extreme,
    }
  });
}
