import { CodeBlock } from "@/components/CodeBlock";

export function HonoX402() {
  return (
    <>
      <h2>What you&apos;ll build</h2>
      <p>
        A Hono API endpoint that accepts payment via the{" "}
        <a
          href="https://github.com/coinbase/x402"
          target="_blank"
          rel="noreferrer"
        >
          x402 spec
        </a>{" "}
        (HTTP 402 + payment header) in <em>any</em> token your service wants to
        list, then auto-converts the inflow into your treasury asset using CoW
        Protocol. Your API gets paid; your treasury stays denominated in
        whatever you actually want to hold.
      </p>
      <p>
        This pairs two intent-driven primitives: x402 for &ldquo;pay to use an
        endpoint&rdquo; and CoW for &ldquo;best-execution swap with MEV
        protection.&rdquo;
      </p>

      <h2>1. Install</h2>
      <CodeBlock lang="bash">{`pnpm add hono @hono/node-server @x402/hono @x402/core @x402/evm @cowprotocol/cow-sdk @cowprotocol/sdk-viem-adapter viem`}</CodeBlock>

      <h2>2. Configure the x402 middleware</h2>
      <CodeBlock lang="ts" filename="server/x402.ts">
{`import { Hono } from "hono";
import { paymentMiddleware, x402ResourceServer } from "@x402/hono";
import { HTTPFacilitatorClient } from "@x402/core/server";
import { ExactEvmScheme } from "@x402/evm/exact/server";

const facilitator = new HTTPFacilitatorClient({
  url: "https://facilitator.x402.org",
});
export const x402 = new x402ResourceServer(facilitator).register(
  "eip155:8453", // Base
  new ExactEvmScheme(),
);

export const TREASURY = "0xYourTreasuryEOA" as \`0x\${string}\`;
export const TREASURY_ASSET = {
  // What you actually want to hold (e.g. USDC on Base)
  address: "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913" as \`0x\${string}\`,
  decimals: 6,
};

export const app = new Hono();

app.use(
  paymentMiddleware(
    {
      // Accept payment in COW token at $0.50 per call
      "POST /api/premium": {
        accepts: {
          scheme: "exact",
          price: "$0.50",
          network: "eip155:8453",
          payTo: TREASURY,
          // x402 facilitators handle USD-pricing of arbitrary tokens
        },
      },
    },
    x402,
  ),
);`}
      </CodeBlock>

      <h2>3. The paid endpoint — and the CoW swap-on-receive</h2>
      <CodeBlock lang="ts" filename="server/routes.ts">
{`import { app, TREASURY, TREASURY_ASSET } from "./x402";
import {
  SupportedChainId,
  OrderKind,
  TradingSdk,
} from "@cowprotocol/cow-sdk";
import { ViemAdapter } from "@cowprotocol/sdk-viem-adapter";
import { createPublicClient, http, privateKeyToAccount } from "viem";
import { base } from "viem/chains";

const cow = new TradingSdk(
  { appCode: "cow-cookbook-x402" },
  { chainId: SupportedChainId.BASE },
  new ViemAdapter({
    provider: createPublicClient({ chain: base, transport: http() }),
    signer: privateKeyToAccount(process.env.TREASURY_PRIVATE_KEY as \`0x\${string}\`),
  }),
);

app.post("/api/premium", async (c) => {
  // 1) middleware has already verified + settled the x402 payment.
  // 2) read what came in from the payment metadata
  const payment = c.get("x402Payment"); // { token, amount, from, ... }

  // 3) if it's not already the treasury asset, fire a CoW order to convert
  if (payment.token.toLowerCase() !== TREASURY_ASSET.address.toLowerCase()) {
    const orderId = await cow.postSwapOrder({
      kind: OrderKind.SELL,
      sellToken: payment.token,
      sellTokenDecimals: payment.decimals,
      buyToken: TREASURY_ASSET.address,
      buyTokenDecimals: TREASURY_ASSET.decimals,
      amount: payment.amount,
      owner: TREASURY,
    });
    c.header("x-cow-order", orderId);
  }

  // 4) serve the actual paid resource
  return c.json({ data: "your premium response" });
});`}
      </CodeBlock>

      <h2>4. Boot it</h2>
      <CodeBlock lang="ts" filename="server/index.ts">
{`import { serve } from "@hono/node-server";
import { app } from "./x402";
import "./routes";

serve({ fetch: app.fetch, port: 8787 });
console.log("paid API on http://localhost:8787");`}
      </CodeBlock>

      <h2>Why this combo</h2>
      <ul>
        <li>
          <strong>Accept anything, hold what you want.</strong> Your callers
          pick the token they have; you wake up with treasury balance.
        </li>
        <li>
          <strong>No DEX risk on the hot path.</strong> CoW solvers handle
          routing; you can&apos;t get sandwiched while serving an API request.
        </li>
        <li>
          <strong>One identity at the boundary.</strong> The same EOA receives
          x402 payments and owns the CoW orders — no custody handoff.
        </li>
      </ul>

      <h2>Notes</h2>
      <ul>
        <li>
          For higher-volume APIs, batch incoming payments and submit one CoW
          order per N minutes instead of per request — solvers will price the
          larger order tighter.
        </li>
        <li>
          x402&apos;s &ldquo;exact&rdquo; scheme is EVM-only today. For
          non-EVM callers you&apos;d need a chain-bridging scheme — out of
          scope here.
        </li>
      </ul>
    </>
  );
}
