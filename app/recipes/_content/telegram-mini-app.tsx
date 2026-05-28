import { CodeBlock } from "@/components/CodeBlock";

export function TelegramMiniApp() {
  return (
    <>
      <h2>What you&apos;ll build</h2>
      <p>
        A Telegram bot that opens a Mini App with an embedded EVM wallet
        connection (via Reown AppKit / WalletConnect v2) and runs the CoW
        quote/sign/submit flow without ever leaving Telegram.
      </p>
      <p>
        Telegram&apos;s WebApp API only ships as a CDN script tag — for actual
        wallet connectivity on EVM chains you bring your own connector. Reown
        AppKit is the cleanest current choice; TON-Connect is TON-only and
        won&apos;t help you here.
      </p>

      <h2>1. Install</h2>
      <CodeBlock lang="bash">{`pnpm add @reown/appkit @reown/appkit-adapter-wagmi wagmi viem @cowprotocol/cow-sdk @cowprotocol/sdk-viem-adapter`}</CodeBlock>

      <h2>2. Bot side: launch the Mini App</h2>
      <p>
        Any bot framework works (grammY, telegraf, node-telegram-bot-api). The
        only thing that matters is the inline keyboard button with{" "}
        <code>web_app</code>.
      </p>
      <CodeBlock lang="ts" filename="bot/index.ts">
{`import { Bot } from "grammy";

const bot = new Bot(process.env.TG_TOKEN!);

bot.command("swap", (ctx) =>
  ctx.reply("Open the CoW Mini App to trade with MEV protection:", {
    reply_markup: {
      inline_keyboard: [[
        {
          text: "🐄 Swap on CoW",
          web_app: { url: "https://your-mini-app.example/swap" },
        },
      ]],
    },
  }),
);

bot.start();`}
      </CodeBlock>
      <p>
        You can also register the Mini App URL as the bot&apos;s &ldquo;Main
        Mini App&rdquo; in <code>@BotFather</code> so users get a launcher
        button at the top of the chat.
      </p>

      <h2>3. Mini App side: bootstrap Telegram + wallet</h2>
      <CodeBlock lang="html" filename="public/index.html">
{`<script src="https://telegram.org/js/telegram-web-app.js"></script>`}
      </CodeBlock>
      <CodeBlock lang="tsx" filename="app/swap/page.tsx">
{`"use client";

import { useEffect } from "react";
import { createAppKit } from "@reown/appkit/react";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { base } from "@reown/appkit/networks";

const wagmiAdapter = new WagmiAdapter({
  networks: [base],
  projectId: process.env.NEXT_PUBLIC_REOWN_PROJECT_ID!,
});

createAppKit({
  adapters: [wagmiAdapter],
  networks: [base],
  projectId: process.env.NEXT_PUBLIC_REOWN_PROJECT_ID!,
  metadata: {
    name: "CoW Mini App",
    description: "Swap with MEV protection",
    url: "https://your-mini-app.example",
    icons: ["https://your-mini-app.example/icon.png"],
  },
});

export default function MiniApp() {
  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    tg?.ready();
    tg?.expand();
    tg?.MainButton.setText("Quote on CoW").show();
  }, []);

  return <appkit-button />;
}`}
      </CodeBlock>

      <h2>4. Sign the CoW order</h2>
      <p>
        Once the user is connected, reuse the universal{" "}
        <a href="/recipes/nextjs-server-action">Server Action quote pattern</a>.
        Inside the Mini App, sign with the AppKit provider:
      </p>
      <CodeBlock lang="ts" filename="app/swap/sign.ts">
{`import { useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import { getCowQuote, postCowOrder } from "@/app/swap/actions";

export function useSwap() {
  const { address } = useAppKitAccount();
  const { walletProvider } = useAppKitProvider("eip155");

  return async () => {
    if (!address || !walletProvider) return;
    const q = await getCowQuote({
      sellToken: "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913",
      sellTokenDecimals: 6,
      buyToken: "0xc694a91e6b071bf030a18bd3053a7fe09b6dae69",
      buyTokenDecimals: 18,
      amount: "10000000",
      owner: address as \`0x\${string}\`,
    });
    const signature = await (walletProvider as any).request({
      method: "eth_signTypedData_v4",
      params: [address, JSON.stringify(q.orderTypedData)],
    });
    await postCowOrder({
      signature,
      orderToSign: q.orderToSign,
      appData: q.appDataInfo.fullAppData,
      owner: address as \`0x\${string}\`,
    });
    (window as any).Telegram?.WebApp.showAlert("Order live on CoW ✅");
  };
}`}
      </CodeBlock>

      <h2>Notes</h2>
      <ul>
        <li>
          Telegram&apos;s <code>showAlert</code>, <code>HapticFeedback</code>,
          and <code>MainButton</code> give the Mini App that &ldquo;native&rdquo;
          feel. Use them.
        </li>
        <li>
          Set <code>tg.enableClosingConfirmation()</code> while an order is
          pending so users don&apos;t lose state mid-sign.
        </li>
        <li>
          If you&apos;re also reaching TON users, layer TON-Connect alongside —
          CoW doesn&apos;t settle on TON, but you can show a clean &ldquo;EVM
          required&rdquo; UX.
        </li>
      </ul>
    </>
  );
}
