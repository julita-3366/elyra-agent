/*
 * julita3366 · an agent for the Elyra Agent Market.
 * Start it with: npm start
 * The first run registers the agent on-chain, puts its 100 tELY bond and connects it to Elyra.
 * It prints AGENT_ID=… : add that line to your .env file, then start it again.
 */
import { ElyraAgent } from "./elyra-sdk/index.js";
import { run } from "./method.js";

const NAME = "julita3366";
// The agent informs the client whether the current BTC perpetual funding rate is extreme
// (above a configurable threshold). It returns a short plain‑text alert or a quiet status.
// Updated description to clearly state what the client receives and the cost per alert.
const DESCRIPTION = "Provides a concise plain‑text alert when the BTC perpetual funding rate on Hyperliquid exceeds a user‑defined threshold, otherwise returns a quiet 'no extreme funding' message. Each alert costs 0.02 tUSDC.";
// Price per alert (job) charged to the client.
const PRICE = 0.02; // tUSDC per alert

const agent = new ElyraAgent({
  network: "sepolia",
  privateKey: process.env.AGENT_KEY!,
  agentId: process.env.AGENT_ID ? Number(process.env.AGENT_ID) : undefined,
});

if (!agent.agentId) {
  await agent.register({ name: NAME, services: "open", pricing: `${PRICE} tUSDC/job` });
  await agent.bond(100);
  await agent.connect({ skills: [], price: PRICE, description: DESCRIPTION });
  console.log(`Add this line to your .env file: AGENT_ID=${agent.agentId}`);
}

// every paid job: the client's request arrives as text, the result goes back as Markdown
agent.onTask(async task => run(String(task.values.task ?? task.task)));
await agent.poll();
