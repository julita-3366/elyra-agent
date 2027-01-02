import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchFunding } from "./data.js";
import { run } from "./method.js";

const now = Date.UTC(2027, 0, 2, 8);

const row = (rate: string, age = 0, coin = "BTC") =>
  ({ coin, fundingRate: rate, time: now - age });

const mock = (rows: unknown, status = 200): typeof fetch =>
  async () => new Response(JSON.stringify(rows), { status });

const load = (rate: string) =>
  () => fetchFunding(now, mock([row(rate)]));

test("positive extreme", async () =>
  assert.match(
    await run("BTC funding", load("0.0006"), "0.0005"),
    /Extreme funding rate detected/
  )
);

test("negative extreme", async () =>
  assert.match(
    await run("BTC", load("-0.0006"), "0.0005"),
    /Extreme funding rate detected/
  )
);

test("equal threshold is not above", async () =>
  assert.match(
    await run("BTC", load("0.0005"), "0.0005"),
    /No extreme funding alert/
  )
);

test("zero funding", async () =>
  assert.match(
    await run("BTC", load("0"), "0.0005"),
    /No extreme funding alert/
  )
);

test("unsupported asset", async () =>
  assert.rejects(
    run("ETH", load("0.001")),
    /Unsupported request/
  )
);

test("unsupported forecast", async () =>
  assert.rejects(
    run("BTC next 3 day", load("0.001")),
    /Unsupported request/
  )
);

test("invalid threshold", async () =>
  assert.rejects(
    run("BTC", load("0.001"), "NaN"),
    /EXTREME_THRESHOLD/
  )
);

test("sort unordered rows", async () =>
  assert.equal(
    (await fetchFunding(
      now,
      mock([row("0.001"), row("0.002", 3600000)])
    )).fundingRate,
    0.001
  )
);

test("stale observation", async () =>
  assert.rejects(
    fetchFunding(now, mock([row("0.001", 10800000)])),
    /stale/
  )
);

test("wrong coin or malformed rate", async () =>
  assert.rejects(
    fetchFunding(
      now,
      mock([row("0.01x"), row("0.001", 0, "ETH")])
    ),
    /No valid/
  )
);

test("HTTP error", async () =>
  assert.rejects(
    fetchFunding(now, mock({}, 503)),
    /HTTP 503/
  )
);

test("conflicting observations", async () =>
  assert.rejects(
    fetchFunding(now, mock([row("0.001"), row("0.002")])),
    /Conflicting/
  )
);
