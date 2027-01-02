# julita3366 — BTC Funding Monitor

## What it does

The agent checks the latest recorded BTC perpetual funding
rate on Hyperliquid and returns a timestamped funding alert.

Clients receive the signed funding rate, its percentage,
the configured threshold and an extreme-funding verdict.

Supported request: BTC funding.

Agent ID: 457
Network: Sepolia
Price: 0.02 tUSDC per job.

## Method

- Retrieve recent BTC funding history.
- Validate asset, timestamp and numeric values.
- Sort observations by timestamp.
- Reject stale or conflicting observations.
- Compare absolute funding against the configured threshold.
- Render a structured Markdown report.

The default threshold is 0.05%.

## Data

Source: Hyperliquid public fundingHistory API.

https://api.hyperliquid.xyz/info

## What I changed

- Added funding data validation and freshness checks.
- Corrected unsupported asset handling.
- Removed the unnecessary CoinGecko dependency.
- Added deterministic automated tests.
- Added ownership verification for the existing agent.

## Limits

Only BTC funding checks are supported.
The agent does not predict prices or execute trades.
Observations older than two hours are rejected.
API availability may affect delivery.
Local tests do not establish live job reliability.
