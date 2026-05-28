import { CodeBlock } from "@/components/CodeBlock";

export function SafeApp() {
  return (
    <>
      <h2>What you&apos;ll build</h2>
      <p>
        A Safe{`{Wallet}`} App that loads inside the Safe iframe, reads the
        connected multisig, and queues a CoW order via the <em>pre-sign</em>{" "}
        flow so the safe&apos;s signers can countersign without spending gas on
        each order.
      </p>
      <p>
        Important: Safe is a smart contract wallet. EIP-712 ECDSA signing
        doesn&apos;t apply — you use CoW&apos;s{" "}
        <code>getPreSignTransaction</code> and propose that transaction via the
        Safe Apps SDK. Once threshold signers confirm on-chain, the order is
        live on CoW.
      </p>

      <h2>1. Install</h2>
      <CodeBlock lang="bash">{`pnpm add @safe-global/safe-apps-sdk @safe-global/safe-apps-provider @cowprotocol/cow-sdk @cowprotocol/sdk-ethers-v6-adapter ethers`}</CodeBlock>

      <h2>2. Manifest</h2>
      <p>
        Safe Apps are just hosted web apps with a <code>manifest.json</code> at
        the root. Drop this and you can already load the app via{" "}
        <em>Safe → Apps → Add custom app</em>.
      </p>
      <CodeBlock lang="json" filename="public/manifest.json">
{`{
  "name": "CoW Swap for Safe",
  "description": "MEV-protected, batch-auction swaps for your multisig.",
  "iconPath": "icon.png"
}`}
      </CodeBlock>

      <h2>3. Read the safe + build a CoW pre-sign tx</h2>
      <CodeBlock lang="tsx" filename="app/page.tsx">
{`"use client";

import { useEffect, useState } from "react";
import SafeAppsSDK from "@safe-global/safe-apps-sdk";
import { SafeAppProvider } from "@safe-global/safe-apps-provider";
import { BrowserProvider } from "ethers";
import {
  SupportedChainId,
  OrderKind,
  TradingSdk,
} from "@cowprotocol/cow-sdk";
import { EthersV6Adapter } from "@cowprotocol/sdk-ethers-v6-adapter";

export default function App() {
  const [safeAddress, setSafeAddress] = useState<\`0x\${string}\`>();
  const sdk = useState(() => new SafeAppsSDK())[0];

  useEffect(() => {
    sdk.safe.getInfo().then((info) => setSafeAddress(info.safeAddress as any));
  }, [sdk]);

  async function quoteAndQueue() {
    if (!safeAddress) return;
    const info = await sdk.safe.getInfo();
    const provider = new BrowserProvider(new SafeAppProvider(info, sdk));
    const cow = new TradingSdk(
      { appCode: "cow-cookbook-safe" },
      { chainId: info.chainId as SupportedChainId },
      new EthersV6Adapter({ provider }),
    );

    // 1) quote
    const { quoteResults } = await cow.getQuote({
      kind: OrderKind.SELL,
      sellToken: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", // USDC mainnet
      sellTokenDecimals: 6,
      buyToken: "0x6b175474e89094c44da98b954eedeac495271d0f", // DAI
      buyTokenDecimals: 18,
      amount: "1000000000", // 1,000 USDC
      owner: safeAddress,
    });

    // 2) build pre-sign tx (Safe is a smart-contract wallet)
    const presign = await cow.getPreSignTransaction({
      orderId: quoteResults.orderToSign.appData,
      account: safeAddress,
    });

    // 3) propose to the Safe — signers will countersign in the Safe UI
    await sdk.txs.send({
      txs: [
        {
          to: presign.to,
          value: presign.value ?? "0",
          data: presign.data,
        },
      ],
    });
  }

  return (
    <main>
      <p>Connected safe: {safeAddress ?? "loading..."}</p>
      <button onClick={quoteAndQueue}>Queue 1,000 USDC → DAI</button>
    </main>
  );
}`}
      </CodeBlock>

      <h2>4. What signers see</h2>
      <p>
        The proposed transaction shows up in the Safe&apos;s queue. Once
        threshold owners confirm, the on-chain pre-sign lands, CoW picks the
        order up, and solvers compete to fill it in the next batch.
      </p>

      <h2>Why this is better than &ldquo;sign a hash with the safe&rdquo;</h2>
      <ul>
        <li>
          No need to wire EIP-1271 signing UX into your app — Safe handles all
          of it.
        </li>
        <li>
          Signers only countersign one transaction per order, not one tx per
          token approval + swap.
        </li>
        <li>
          Order is gasless for the safe at fill time — CoW solvers pay gas and
          eat MEV protection on your behalf.
        </li>
      </ul>

      <h2>Notes</h2>
      <ul>
        <li>
          Submit your app to the public catalog by PR to{" "}
          <a
            href="https://github.com/safe-global/safe-apps-list"
            target="_blank"
            rel="noreferrer"
          >
            safe-global/safe-apps-list
          </a>
          .
        </li>
        <li>
          Approval is its own pre-sign tx — bundle both in a single{" "}
          <code>sdk.txs.send</code> call.
        </li>
      </ul>
    </>
  );
}
