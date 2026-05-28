import { notFound } from "next/navigation";
import { getRecipe, recipes } from "@/lib/recipes";
import { NextjsServerAction } from "../_content/nextjs-server-action";
import { VercelAiTool } from "../_content/vercel-ai-tool";
import { FarcasterFrame } from "../_content/farcaster-frame";
import { TelegramMiniApp } from "../_content/telegram-mini-app";
import { SafeApp } from "../_content/safe-app";
import { HonoX402 } from "../_content/hono-x402";
import { DiscordBot } from "../_content/discord-bot";
import { StubRecipe } from "../_content/stub";
import { RecipeShell } from "@/components/RecipeShell";

export function generateStaticParams() {
  return recipes.map((r) => ({ slug: r.slug }));
}

const READY: Record<string, React.ComponentType> = {
  "nextjs-server-action": NextjsServerAction,
  "vercel-ai-tool": VercelAiTool,
  "farcaster-frame": FarcasterFrame,
  "telegram-mini-app": TelegramMiniApp,
  "safe-app": SafeApp,
  "hono-x402": HonoX402,
  "discord-bot": DiscordBot,
};

export default async function RecipePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const recipe = getRecipe(slug);
  if (!recipe) notFound();

  const Body = READY[recipe.slug] ?? StubRecipe;

  return (
    <RecipeShell recipe={recipe}>
      <Body />
    </RecipeShell>
  );
}
