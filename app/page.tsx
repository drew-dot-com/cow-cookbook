import Link from "next/link";
import { recipes } from "@/lib/recipes";

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-6">
      <section className="py-16 sm:py-24">
        <p className="text-sm font-mono uppercase tracking-widest text-[#0c2842]/60">
          Unofficial · v0.1
        </p>
        <h1 className="mt-3 text-4xl sm:text-6xl font-semibold leading-[1.05] tracking-tight">
          Embed CoW Swap{" "}
          <span className="text-[#c08a2e]">in 60 seconds.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-[#0c2842]/80">
          Copy-paste recipes for dropping MEV-protected, intent-based swaps into
          the surfaces devs actually ship today: Server Actions, AI tool-calls,
          Farcaster Frames, Telegram Mini Apps, Safe, Discord, and x402
          endpoints.
        </p>
        <p className="mt-4 max-w-2xl text-sm text-[#0c2842]/60">
          Every recipe is real, runnable code against{" "}
          <code className="font-mono">@cowprotocol/sdk-trading</code> and the
          public CoW orderbook API. No infra to run. No custodial backend.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="#recipes"
            className="inline-flex items-center gap-2 rounded-md bg-[#0c2842] px-5 py-3 text-sm font-medium text-[#fdf8ec] hover:bg-[#0c2842]/90"
          >
            Browse recipes →
          </Link>
          <a
            href="https://github.com/cowprotocol"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-md border border-[#0c2842]/20 px-5 py-3 text-sm font-medium hover:bg-[#0c2842]/5"
          >
            CoW on GitHub
          </a>
        </div>
      </section>

      <section id="recipes" className="pb-24">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="text-2xl font-semibold">Recipes</h2>
          <span className="text-sm text-[#0c2842]/60">
            {recipes.filter((r) => r.status === "ready").length} ready ·{" "}
            {recipes.filter((r) => r.status === "stub").length} drafting
          </span>
        </div>
        <ul className="grid sm:grid-cols-2 gap-4">
          {recipes.map((recipe) => (
            <li key={recipe.slug}>
              <Link
                href={`/recipes/${recipe.slug}`}
                className="block h-full rounded-lg border border-[#0c2842]/15 bg-white/60 p-5 hover:border-[#c08a2e] hover:bg-white transition"
              >
                <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#0c2842]/60">
                  <span>{recipe.ecosystem}</span>
                  <span>
                    {recipe.status === "ready" ? (
                      <span className="text-[#1d6f42]">● ready</span>
                    ) : (
                      <span className="text-[#0c2842]/40">○ draft</span>
                    )}
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-semibold">{recipe.title}</h3>
                <p className="mt-2 text-[#0c2842]/80">{recipe.tagline}</p>
                <p className="mt-4 text-xs text-[#0c2842]/50">
                  ~{recipe.minutes} min to ship
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="pb-24 border-t border-[#0c2842]/10 pt-12">
        <h2 className="text-2xl font-semibold">Why this exists</h2>
        <div className="mt-4 grid sm:grid-cols-3 gap-6 text-[#0c2842]/80">
          <div>
            <h3 className="font-semibold text-[#0c2842]">
              Best execution by default
            </h3>
            <p className="mt-2 text-sm">
              CoW solvers compete every batch. Your users get better fills than
              routing through any single AMM, with MEV protection baked in.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#0c2842]">No infra to run</h3>
            <p className="mt-2 text-sm">
              Quotes and orders go through the public CoW API. You ship a
              snippet; CoW handles solvers, batching, and settlement.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#0c2842]">
              Intents, not routes
            </h3>
            <p className="mt-2 text-sm">
              Users sign an intent. Solvers find the best path — including
              peer-to-peer matches with other users in the same batch.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
