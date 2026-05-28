import { CodeBlock } from "@/components/CodeBlock";

export function DiscordBot() {
  return (
    <>
      <h2>What you&apos;ll build</h2>
      <p>
        A Discord slash command{" "}
        <code>/swap &lt;from&gt; &lt;to&gt; &lt;amount&gt;</code> that fetches a
        live CoW quote, replies ephemerally with the expected output, and DMs
        the user a pre-filled CoW Swap deep-link to complete the trade in their
        own wallet.
      </p>
      <p>
        The bot never touches user keys. It&apos;s a quote-and-route assistant —
        the human signs in their wallet, not in Discord.
      </p>

      <h2>1. Install</h2>
      <CodeBlock lang="bash">{`pnpm add discord.js @cowprotocol/cow-sdk @cowprotocol/sdk-viem-adapter viem`}</CodeBlock>

      <h2>2. Register the slash command</h2>
      <CodeBlock lang="ts" filename="bot/register.ts">
{`import { REST, Routes, SlashCommandBuilder } from "discord.js";

const swap = new SlashCommandBuilder()
  .setName("swap")
  .setDescription("Get a CoW quote and DM a swap link")
  .addStringOption((o) =>
    o.setName("from").setDescription("Sell token symbol or address").setRequired(true),
  )
  .addStringOption((o) =>
    o.setName("to").setDescription("Buy token symbol or address").setRequired(true),
  )
  .addNumberOption((o) =>
    o.setName("amount").setDescription("Amount to sell (human units)").setRequired(true),
  );

await new REST({ version: "10" })
  .setToken(process.env.DISCORD_TOKEN!)
  .put(Routes.applicationCommands(process.env.DISCORD_CLIENT_ID!), {
    body: [swap.toJSON()],
  });`}
      </CodeBlock>

      <h2>3. Handle the command</h2>
      <CodeBlock lang="ts" filename="bot/index.ts">
{`import {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
} from "discord.js";
import {
  SupportedChainId,
  OrderKind,
  TradingSdk,
} from "@cowprotocol/cow-sdk";
import { ViemAdapter } from "@cowprotocol/sdk-viem-adapter";
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { resolveToken } from "./tokens"; // tiny symbol → {address, decimals} map

const cow = new TradingSdk(
  { appCode: "cow-cookbook-discord" },
  { chainId: SupportedChainId.MAINNET },
  new ViemAdapter({
    provider: createPublicClient({ chain: mainnet, transport: http() }),
  }),
);

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.DirectMessages],
});

client.on("interactionCreate", async (i) => {
  if (!i.isChatInputCommand() || i.commandName !== "swap") return;
  await i.deferReply({ ephemeral: true });

  const sellSym = i.options.getString("from", true);
  const buySym = i.options.getString("to", true);
  const amount = i.options.getNumber("amount", true);

  const sell = await resolveToken(sellSym);
  const buy = await resolveToken(buySym);
  const sellAmount = BigInt(Math.round(amount * 10 ** sell.decimals)).toString();

  // Quote-only: a placeholder owner is fine — CoW returns the price either way.
  const { quoteResults } = await cow.getQuote({
    kind: OrderKind.SELL,
    sellToken: sell.address,
    sellTokenDecimals: sell.decimals,
    buyToken: buy.address,
    buyTokenDecimals: buy.decimals,
    amount: sellAmount,
    owner: "0x0000000000000000000000000000000000000001",
  });

  const buyAmount =
    Number(quoteResults.amountsAndCosts.afterSlippage.buyAmount) /
    10 ** buy.decimals;

  const deepLink = \`https://swap.cow.fi/#/1/swap/\${sell.address}/\${buy.address}?sellAmount=\${amount}\`;

  const embed = new EmbedBuilder()
    .setTitle(\`CoW quote: \${amount} \${sellSym} → ~\${buyAmount.toFixed(6)} \${buySym}\`)
    .setDescription("Tap the link to sign in your wallet. MEV-protected, batched, solver-routed.")
    .setURL(deepLink)
    .setColor(0xc08a2e);

  try {
    await i.user.send({ embeds: [embed], content: deepLink });
    await i.editReply("📬 Quote sent to your DMs.");
  } catch {
    // user has DMs closed — fall back to ephemeral
    await i.editReply({ embeds: [embed], content: deepLink });
  }
});

client.login(process.env.DISCORD_TOKEN);`}
      </CodeBlock>

      <h2>Why a deep-link instead of in-bot signing</h2>
      <ul>
        <li>
          A Discord bot can&apos;t custody user wallets without breaking your
          users&apos; trust model. Sending them to{" "}
          <code>swap.cow.fi</code> with their parameters pre-filled is the
          right separation of concerns.
        </li>
        <li>
          They land on CoW Swap with familiar UX and your <code>appCode</code>{" "}
          attribution baked into the URL.
        </li>
      </ul>

      <h2>Notes</h2>
      <ul>
        <li>
          Cache <code>resolveToken</code> results — Discord&apos;s 3-second
          deferral budget is tight if you fetch metadata each call.
        </li>
        <li>
          If DMs are closed, fall back to an ephemeral reply (shown above) so
          the experience never dead-ends.
        </li>
        <li>
          For server-side alerts (&ldquo;price moved 5%, swap now&rdquo;) just
          post the same embed to a channel via webhook.
        </li>
      </ul>
    </>
  );
}
