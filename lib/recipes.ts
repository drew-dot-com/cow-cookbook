export type Recipe = {
  slug: string;
  title: string;
  tagline: string;
  ecosystem: string;
  status: "ready" | "stub";
  minutes: number;
};

export const recipes: Recipe[] = [
  {
    slug: "nextjs-server-action",
    title: "Next.js Server Action",
    tagline:
      "Quote + post a CoW order from a React Server Action. The universal recipe.",
    ecosystem: "Next.js · React",
    status: "ready",
    minutes: 5,
  },
  {
    slug: "vercel-ai-tool",
    title: "Vercel AI SDK tool-call",
    tagline:
      "Give your agent a swap() tool. Quote inline, confirm-then-execute.",
    ecosystem: "AI agents",
    status: "ready",
    minutes: 8,
  },
  {
    slug: "farcaster-frame",
    title: "Farcaster Frame",
    tagline:
      "One frame button → CoW Swap mini app. Trade without leaving the cast.",
    ecosystem: "Farcaster",
    status: "ready",
    minutes: 6,
  },
  {
    slug: "telegram-mini-app",
    title: "Telegram Mini App",
    tagline: "Bot launches Mini App with the CoW widget. WalletConnect inside.",
    ecosystem: "Telegram",
    status: "ready",
    minutes: 10,
  },
  {
    slug: "safe-app",
    title: "Safe{Wallet} App",
    tagline:
      "Drop-in Safe app: presign CoW orders from a multisig with no gas.",
    ecosystem: "Safe",
    status: "ready",
    minutes: 7,
  },
  {
    slug: "hono-x402",
    title: "Hono + x402 endpoint",
    tagline:
      "Accept any token via x402, settle into your treasury asset using CoW.",
    ecosystem: "x402 · payments",
    status: "ready",
    minutes: 10,
  },
  {
    slug: "discord-bot",
    title: "Discord bot",
    tagline:
      "Slash command quotes a swap, DMs a signed CoW Swap link to execute.",
    ecosystem: "Discord",
    status: "ready",
    minutes: 6,
  },
];

export function getRecipe(slug: string): Recipe | undefined {
  return recipes.find((r) => r.slug === slug);
}
