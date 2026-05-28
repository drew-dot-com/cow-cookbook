import Link from "next/link";
import type { Recipe } from "@/lib/recipes";

export function RecipeShell({
  recipe,
  children,
}: {
  recipe: Recipe;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/#recipes"
        className="text-sm text-[#0c2842]/60 hover:text-[#0c2842]"
      >
        ← All recipes
      </Link>
      <header className="mt-4 border-b border-[#0c2842]/10 pb-6">
        <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-wider text-[#0c2842]/60">
          <span>{recipe.ecosystem}</span>
          <span>·</span>
          <span>~{recipe.minutes} min</span>
          <span>·</span>
          {recipe.status === "ready" ? (
            <span className="text-[#1d6f42]">● ready</span>
          ) : (
            <span className="text-[#0c2842]/40">○ draft</span>
          )}
        </div>
        <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight">
          {recipe.title}
        </h1>
        <p className="mt-3 text-lg text-[#0c2842]/80">{recipe.tagline}</p>
      </header>
      <div className="prose-recipe mt-8">{children}</div>
    </article>
  );
}
