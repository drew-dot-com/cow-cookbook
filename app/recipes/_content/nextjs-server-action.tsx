import { CodeBlock } from "@/components/CodeBlock";

export function NextjsServerAction() {
  return (
    <>
      <h2>What you&apos;ll build</h2>
      <p>
        A Next.js App Router page with a Server Action that fetches a CoW quote
        and posts a swap order. The wallet signs on the client; the server
        action only handles the quote round-trip and final{" "}
        <code>postSwapOrder</code> call to the CoW orderbook.
      </p>
      <p>
        This is the universal CoW recipe — any other surface (Frame, Telegram,
        Discord) is a variation on these three calls.
      </p>

      <h2>1. Install</h2>
      <CodeBlock lang="bash">{`pnpm add @cowprotocol/cow-sdk @cowprotocol/sdk-viem-adapter viem`}</CodeBlock>

      <h2>2. Server-side quote + order</h2>
      <p>
        Keep the SDK on the server so your <code>appCode</code> and any future
        partner-fee config aren&apos;t exposed. The user&apos;s wallet signs the
        EIP-712 typed data on the client.
      </p>
      <CodeBlock lang="ts" filename="app/swap/actions.ts">
{`"use server";

import {
  SupportedChainId,
  OrderKind,
  TradingSdk,
  type TradeParameters,
} from "@cowprotocol/cow-sdk";
import { ViemAdapter } from "@cowprotocol/sdk-viem-adapter";
import { createPublicClient, http } from "viem";
import { base } from "viem/chains";

function makeSdk() {
  const adapter = new ViemAdapter({
    provider: createPublicClient({
      chain: base,
      transport: http(process.env.BASE_RPC_URL),
    }),
  });
  return new TradingSdk(
    { appCode: "cow-cookbook" },
    { chainId: SupportedChainId.BASE },
    adapter,
  );
}

export type QuoteRequest = {
  sellToken: \`0x\${string}\`;
  sellTokenDecimals: number;
  buyToken: \`0x\${string}\`;
  buyTokenDecimals: number;
  amount: string; // wei, of the sell side for kind=SELL
  owner: \`0x\${string}\`;
};

export async function getCowQuote(req: QuoteRequest) {
  const sdk = makeSdk();
  const params: TradeParameters = {
    kind: OrderKind.SELL,
    sellToken: req.sellToken,
    sellTokenDecimals: req.sellTokenDecimals,
    buyToken: req.buyToken,
    buyTokenDecimals: req.buyTokenDecimals,
    amount: req.amount,
    owner: req.owner,
  };
  const { quoteResults } = await sdk.getQuote(params);
  return {
    orderToSign: quoteResults.orderToSign,
    orderTypedData: quoteResults.orderTypedData,
    amountsAndCosts: quoteResults.amountsAndCosts,
    appDataInfo: quoteResults.appDataInfo,
  };
}

export async function postCowOrder(args: {
  signature: \`0x\${string}\`;
  orderToSign: unknown;
  appData: string;
  owner: \`0x\${string}\`;
}) {
  // Use the OrderBookApi directly when you already have a signature
  const { OrderBookApi, SupportedChainId } = await import(
    "@cowprotocol/cow-sdk"
  );
  const api = new OrderBookApi({ chainId: SupportedChainId.BASE });
  return api.sendOrder({
    ...(args.orderToSign as object),
    signature: args.signature,
    signingScheme: "eip712",
    from: args.owner,
    appData: args.appData,
  } as never);
}`}
      </CodeBlock>

      <h2>3. Client: connect wallet, sign typed data, submit</h2>
      <p>
        Use whatever wallet library you ship today (wagmi, RainbowKit, Privy,
        Dynamic, Reown). The only thing that matters: the user signs the{" "}
        <code>orderTypedData</code> returned by the quote, then you hand the
        signature back to the server action.
      </p>
      <CodeBlock lang="tsx" filename="app/swap/SwapButton.tsx">
{`"use client";

import { useState } from "react";
import { useAccount, useWalletClient } from "wagmi";
import { getCowQuote, postCowOrder } from "./actions";

const USDC = "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913"; // Base
const COW  = "0xc694a91e6b071bf030a18bd3053a7fe09b6dae69"; // Base

export function SwapButton() {
  const { address } = useAccount();
  const { data: walletClient } = useWalletClient();
  const [status, setStatus] = useState<string>();

  async function swap() {
    if (!address || !walletClient) return;
    setStatus("Fetching quote...");

    const quote = await getCowQuote({
      sellToken: USDC,
      sellTokenDecimals: 6,
      buyToken: COW,
      buyTokenDecimals: 18,
      amount: "10000000", // 10 USDC
      owner: address,
    });

    setStatus("Sign in your wallet...");
    const signature = await walletClient.signTypedData(
      quote.orderTypedData as never,
    );

    setStatus("Submitting to CoW...");
    const orderUid = await postCowOrder({
      signature: signature as \`0x\${string}\`,
      orderToSign: quote.orderToSign,
      appData: quote.appDataInfo.fullAppData,
      owner: address,
    });

    setStatus(\`✅ Order \${orderUid.slice(0, 10)}… in flight\`);
  }

  return (
    <button onClick={swap}>
      Swap 10 USDC → COW {status && <span>· {status}</span>}
    </button>
  );
}`}
      </CodeBlock>

      <h2>4. That&apos;s it</h2>
      <p>
        You now have a Server-Action-driven CoW swap. The user gets MEV
        protection, batch-auction execution, and a chance at a CoW (peer-to-peer
        match) — and you didn&apos;t stand up any infra.
      </p>

      <h2>Recommended next steps</h2>
      <ul>
        <li>
          Set <code>appCode</code> to your real product code so CoW analytics
          can attribute volume to you.
        </li>
        <li>
          Add a partner-fee hook via <code>appData</code> if you want a cut of
          surplus on your traffic.
        </li>
        <li>
          Switch <code>OrderKind.SELL</code> to <code>BUY</code> for
          buy-an-exact-amount flows.
        </li>
      </ul>
    </>
  );
}
