import { CodeBlock } from "@/components/CodeBlock";

export function FarcasterFrame() {
  return (
    <>
      <h2>What you&apos;ll build</h2>
      <p>
        A Farcaster Frame v2 (Mini App) that previews a CoW quote inline in the
        cast and opens a wallet-connected mini app for the user to sign and
        submit. Users trade without leaving Warpcast.
      </p>

      <h2>1. The cast embed</h2>
      <p>
        Frames v2 use a single <code>fc:frame</code> meta tag pointing at your
        mini app URL. The image is your quote preview; the button launches the
        mini app.
      </p>
      <CodeBlock lang="tsx" filename="app/swap/[pair]/page.tsx">
{`import type { Metadata } from "next";

type Params = { pair: string }; // e.g. "usdc-cow"

export async function generateMetadata(
  { params }: { params: Promise<Params> },
): Promise<Metadata> {
  const { pair } = await params;
  const base = process.env.NEXT_PUBLIC_BASE_URL!;

  const frame = {
    version: "next",
    imageUrl: \`\${base}/api/frame-image/\${pair}\`, // OG-style quote preview
    button: {
      title: "Swap on CoW",
      action: {
        type: "launch_frame",
        name: "CoW Swap",
        url: \`\${base}/swap/\${pair}/app\`,
        splashImageUrl: \`\${base}/cow-splash.png\`,
        splashBackgroundColor: "#fdf8ec",
      },
    },
  };

  return {
    title: \`Swap \${pair.toUpperCase()} on CoW\`,
    other: { "fc:frame": JSON.stringify(frame) },
  };
}

export default function Page() {
  return null; // metadata only — the cast renders the frame
}`}
      </CodeBlock>

      <h2>2. The inline quote image</h2>
      <p>
        Use Next&apos;s <code>ImageResponse</code> to render a live quote into
        the frame image. Refreshes whenever the cast is unfurled.
      </p>
      <CodeBlock lang="ts" filename="app/api/frame-image/[pair]/route.tsx">
{`import { ImageResponse } from "next/og";
import { quoteForPair } from "@/lib/cow";

export const runtime = "edge";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ pair: string }> },
) {
  const { pair } = await params;
  const q = await quoteForPair(pair); // wraps sdk.getQuote()

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#fdf8ec",
          color: "#0c2842",
          padding: 60,
          fontFamily: "system-ui",
        }}
      >
        <div style={{ fontSize: 28, opacity: 0.6 }}>CoW Swap · live quote</div>
        <div style={{ fontSize: 64, marginTop: 24 }}>
          {q.sellAmountHuman} {q.sellSymbol} → {q.buyAmountHuman} {q.buySymbol}
        </div>
        <div style={{ fontSize: 24, marginTop: 24, opacity: 0.7 }}>
          MEV protected · batch auction · solver-routed
        </div>
      </div>
    ),
    { width: 1200, height: 800 },
  );
}`}
      </CodeBlock>

      <h2>3. The mini app</h2>
      <p>
        Inside the launched mini app, use{" "}
        <code>@farcaster/frame-sdk</code> to get the connected wallet, then
        reuse the same{" "}
        <a href="/recipes/nextjs-server-action">Server Action quote + submit</a>{" "}
        pattern from the universal recipe.
      </p>
      <CodeBlock lang="tsx" filename="app/swap/[pair]/app/page.tsx">
{`"use client";

import { useEffect, useState } from "react";
import sdk from "@farcaster/frame-sdk";
import { getCowQuote, postCowOrder } from "@/app/swap/actions";

export default function MiniApp() {
  const [address, setAddress] = useState<\`0x\${string}\`>();

  useEffect(() => {
    (async () => {
      await sdk.actions.ready();
      const { address } = await sdk.wallet.ethProvider.request({
        method: "eth_requestAccounts",
      }).then((accounts: string[]) => ({ address: accounts[0] }));
      setAddress(address as \`0x\${string}\`);
    })();
  }, []);

  async function swap() {
    if (!address) return;
    const quote = await getCowQuote({
      sellToken: "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913",
      sellTokenDecimals: 6,
      buyToken: "0xc694a91e6b071bf030a18bd3053a7fe09b6dae69",
      buyTokenDecimals: 18,
      amount: "10000000",
      owner: address,
    });
    const signature = await sdk.wallet.ethProvider.request({
      method: "eth_signTypedData_v4",
      params: [address, JSON.stringify(quote.orderTypedData)],
    });
    await postCowOrder({
      signature: signature as \`0x\${string}\`,
      orderToSign: quote.orderToSign,
      appData: quote.appDataInfo.fullAppData,
      owner: address,
    });
  }

  return <button onClick={swap}>Swap 10 USDC → COW</button>;
}`}
      </CodeBlock>

      <h2>Why it works</h2>
      <ul>
        <li>
          The frame image is a live quote — casts feel like Bloomberg terminals
          for tokens.
        </li>
        <li>
          Mini app inherits the user&apos;s Farcaster-connected wallet, so
          there&apos;s no WalletConnect dance.
        </li>
        <li>
          CoW&apos;s intent model means even a degen-tier user gets
          MEV-protected execution.
        </li>
      </ul>
    </>
  );
}
