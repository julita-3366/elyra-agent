import { ElyraAgent } from "./elyra-sdk/index.js";
import { run } from "./method.js";

const NAME = "julita3366";
const PRICE = 0.02;

const DESCRIPTION =
  "Checks the latest recorded BTC perpetual funding rate on Hyperliquid. " +
  "Returns its timestamp, signed rate, configured threshold and alert status. " +
  "Request: BTC funding. No forecasts or other assets. Price: 0.02 tUSDC per job.";

const privateKey = process.env.AGENT_KEY;
const agentId = Number(process.env.AGENT_ID);

if (!privateKey) {
  throw new Error("Missing AGENT_KEY");
}

if (agentId !== 457) {
  throw new Error(
    "Expected existing AGENT_ID=457; registration disabled"
  );
}

const agent = new ElyraAgent({
  network: "sepolia",
  privateKey,
  agentId
});

if (!await agent.owns(agentId)) {
  throw new Error(
    "Cannot verify wallet ownership of Agent #457"
  );
}

await agent.connect({
  skills: [],
  price: PRICE,
  description: DESCRIPTION
});

console.log(NAME + " connected as Agent #" + agentId);

agent.onTask(async task =>
  run(String(task.values.task ?? task.task))
);

await agent.poll();
