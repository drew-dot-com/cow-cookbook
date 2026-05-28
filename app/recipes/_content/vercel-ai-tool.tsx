import { CodeBlock } from "@/components/CodeBlock";

export function VercelAiTool() {
  return (
    <>
      <h2>What you&apos;ll build</h2>
      <p>
        A Vercel AI SDK tool an agent can call to quote and execute a CoW Swap.
        The pattern: <code>quoteSwap</code> is auto-callable (read-only); the
        actual <code>executeSwap</code> tool is guarded behind{" "}
        <code>experimental_humanInTheLoop</code> so the user sees the quote and
        confirms before the order hits the orderbook.
      </p>
      <p>
        This is the cleanest agent integration: the agent stays in chat, the
        wallet signature happens in the UI, and you never let an LLM
        unilaterally move funds.
      </p>

      <h2>1. Install</h2>
      <CodeBlock lang="bash">{`pnpm add ai @ai-sdk/openai @cowprotocol/cow-sdk @cowprotocol/sdk-viem-adapter viem zod`}</CodeBlock>

      <h2>2. Define the CoW tools</h2>
      <CodeBlock lang="ts" filename="app/api/chat/cow-tools.ts">
{`import { tool } from "ai";
import { z } from "zod";
import {
  SupportedChainId,
  OrderKind,
  TradingSdk,
} from "@cowprotocol/cow-sdk";
import { ViemAdapter } from "@cowprotocol/sdk-viem-adapter";
import { createPublicClient, http } from "viem";
import { base } from "viem/chains";

const sdk = new TradingSdk(
  { appCode: "cow-cookbook-agent" },
  { chainId: SupportedChainId.BASE },
  new ViemAdapter({
    provider: createPublicClient({
      chain: base,
      transport: http(process.env.BASE_RPC_URL),
    }),
  }),
);

const TokenSchema = z.object({
  address: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  decimals: z.number().int().min(0).max(36),
  symbol: z.string(),
});

export const cowTools = {
  quoteSwap: tool({
    description:
      "Quote a token swap on CoW Protocol on Base. Returns expected output, fees, and a typed-data payload the wallet will sign.",
    parameters: z.object({
      sell: TokenSchema,
      buy: TokenSchema,
      sellAmount: z
        .string()
        .describe("Sell amount in atomic units (wei for 18-decimal tokens)."),
      owner: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
    }),
    execute: async ({ sell, buy, sellAmount, owner }) => {
      const { quoteResults } = await sdk.getQuote({
        kind: OrderKind.SELL,
        sellToken: sell.address as \`0x\${string}\`,
        sellTokenDecimals: sell.decimals,
        buyToken: buy.address as \`0x\${string}\`,
        buyTokenDecimals: buy.decimals,
        amount: sellAmount,
        owner: owner as \`0x\${string}\`,
      });
      const ac = quoteResults.amountsAndCosts;
      return {
        sellSymbol: sell.symbol,
        buySymbol: buy.symbol,
        expectedReceive: ac.afterSlippage.buyAmount.toString(),
        networkFee: ac.costs.networkFee.amountInBuyCurrency.toString(),
        orderTypedData: quoteResults.orderTypedData,
        orderToSign: quoteResults.orderToSign,
        appData: quoteResults.appDataInfo.fullAppData,
      };
    },
  }),

  // Execute is intentionally NOT auto-executed by the agent.
  // The client renders a confirmation card; on click, it calls the wallet
  // to sign the typedData and posts the signed order to your API route.
  executeSwap: tool({
    description:
      "Submit a previously-quoted CoW order to the orderbook. Must be confirmed by the human user via wallet signature.",
    parameters: z.object({
      quoteId: z.string().describe(
        "An id you generated when returning quoteSwap, so the client can look up the typed data to sign.",
      ),
    }),
    // No execute() — this is a "client-confirmed" tool the UI handles.
  }),
};`}
      </CodeBlock>

      <h2>3. Wire into your chat route</h2>
      <CodeBlock lang="ts" filename="app/api/chat/route.ts">
{`import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";
import { cowTools } from "./cow-tools";

export async function POST(req: Request) {
  const { messages } = await req.json();
  const result = streamText({
    model: openai("gpt-4o-mini"),
    system:
      "You help users trade on Base via CoW Protocol. Always call quoteSwap before suggesting a trade. Never execute without explicit user confirmation.",
    tools: cowTools,
    messages,
    maxSteps: 4,
  });
  return result.toDataStreamResponse();
}`}
      </CodeBlock>

      <h2>4. Render the confirmation card in the client</h2>
      <p>
        When the agent calls <code>quoteSwap</code>, render a card with the
        expected output and a &ldquo;Sign and submit&rdquo; button that signs{" "}
        <code>orderTypedData</code> with the user&apos;s wallet, then POSTs the
        signed order to your <code>/api/cow/submit</code> route (same pattern as
        the{" "}
        <a href="/recipes/nextjs-server-action">Next.js Server Action recipe</a>
        ).
      </p>

      <h2>Why this pattern</h2>
      <ul>
        <li>
          Agents can <em>research</em> trades freely (quotes are free and don&apos;t
          move funds).
        </li>
        <li>
          A human signature is required to ever move funds — even a fully
          autonomous agent can&apos;t YOLO an order.
        </li>
        <li>
          You inherit CoW&apos;s MEV protection by default, which matters more
          when an agent is sourcing the trade idea.
        </li>
      </ul>
    </>
  );
}
