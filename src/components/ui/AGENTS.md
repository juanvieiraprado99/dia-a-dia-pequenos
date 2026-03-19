---
description: DevRoast project guidelines e padrões para componentes UI em src/components/ui
globs: src/components/ui/**/*.tsx
---

# DevRoast — Project Guidelines

## Stack

- **Framework:** Next.js 16 (App Router, React Compiler, Turbopack)
- **Styling:** Tailwind CSS v4 with `@theme` variables, `tailwind-variants` for component variants
- **Linting:** Biome 2.4 (formatter + linter, `tailwindDirectives: true`)
- **Package manager:** pnpm
- **Language:** TypeScript (strict)

## Conventions

- **Language:** Portuguese for communication, English for code
- **Exports:** Always named exports. Never `export default` (except Next.js pages).
- **Components:** Extend native HTML props via `ComponentProps<"element">`. Use `tv()` for variants. Use composition pattern (sub-components) for complex components with 2+ content areas.
- **Class merging:** Use `tv({ className })` for components with variants. Use `twMerge()` for components without variants. Never string interpolation.
- **Colors:** Defined in `@theme` block (`--color-*`), used as canonical Tailwind classes (`bg-accent-green`, not `bg-(--color-accent-green)`). Exception: SVG attributes use `var(--color-*)`.
- **Fonts:** `font-sans` (system) and `font-mono` (JetBrains Mono) only. No custom font classes.
- **Buttons:** `enabled:hover:` and `enabled:active:` prefixes to prevent hover styles when disabled.

## Project Structure

```
src/
  app/                  # Next.js App Router pages and layouts
    globals.css         # Tailwind imports, @theme colors, base styles
    layout.tsx          # Root layout (fonts, Navbar)
    page.tsx            # Homepage
    components/         # Component showcase page (/components)
  components/
    navbar.tsx          # Shared navbar (used in layout)
    code-editor.tsx     # Interactive code editor (client component)
    ui/                 # Reusable UI primitives
      AGENTS.md         # Component-specific creation patterns
      button.tsx
      badge.tsx
      toggle.tsx
      diff-line.tsx
      code-block.tsx    # Async server component (shiki)
      analysis-card.tsx # Composition: Root, Title, Description
      leaderboard-row.tsx # Composition: Root, Rank, Score, Code, Language
      score-ring.tsx    # SVG score ring
```

## Key Decisions

- `CodeBlock` is an async React Server Component using shiki with vesper theme
- `Toggle` uses `@base-ui/react` Switch primitive for accessibility
- `ScoreRing` has a single fixed size (180px)
- Biome config has `noUnknownAtRules` ignore list for Tailwind directives (`@theme`, `@apply`, `@utility`)

---

# Padrões de componentes UI

Siga estes padrões ao criar ou editar componentes em `src/components/ui`.

## Estrutura e localização

- Componentes genéricos e reutilizáveis ficam em **`src/components/ui/`**.
- Um componente por arquivo; nome do arquivo em kebab-case (ex.: `button.tsx`, `code-block.tsx`).
- Imports são feitos diretamente do arquivo do componente (ex.: `import { Button } from "@/components/ui/Button";`). Não há barrel (`index.ts`) em `ui/`.
- **`AGENTS.md`** na pasta `ui/` descreve padrões específicos de criação de componentes para agentes.

## Exports

- **Sempre use named exports.** Nunca use `export default` em componentes de UI (exceção: páginas Next.js em `app/`).
- Exporte o tipo de props (ex.: `export type ButtonProps`) para uso externo.

## Variantes com tailwind-variants

- Use **`tv()`** de `tailwind-variants` para definir `base`, `variants`, `defaultVariants` e, se necessário, `compoundVariants`.
- **Class merging:** passe **`className`** na chamada de `tv()`. Exemplo: `className={buttonVariants({ variant, className })}`. Não use `cn()` nem concatenação de strings.
- Em componentes **sem variantes**, use **`twMerge()`** diretamente para mesclar `className` com classes base.

## Tipagem e props nativas

- Estenda as **props nativas do elemento HTML** com **`ComponentProps<"element">`** (ex.: `"button"`, `"input"`).
- Tipo de props: **`VariantProps<typeof componentVariants> & ComponentProps<"element">`**.
- Desestruturar: variantes (ex.: `variant`), `className`, e **`...rest`** para repassar ao elemento nativo.

## Estilização

- Use **Tailwind CSS** (v4) para todos os estilos. Cores em **`@theme`** (`--color-*`); use classes canônicas (`bg-accent-green`, `text-zinc-50`). Em atributos SVG use `var(--color-*)`.
- **Fontes:** apenas `font-sans` (system) e `font-mono` (JetBrains Mono). Sem classes de fonte customizadas.
- **Botões:** use prefixos `enabled:hover:` e `enabled:active:` para evitar estilos de hover/active quando `disabled`.
- Mantenha acessibilidade (focus-visible, disabled, etc.) na `base` das variantes.

## Composição

- Componentes com **2+ áreas de conteúdo** usam o padrão de composição: um Root e sub-componentes (ex.: `AnalysisCard.Root`, `AnalysisCard.Title`, `AnalysisCard.Description`).

## Referência rápida (com variantes)

```tsx
import type { ComponentProps } from "react";
import { tv, type VariantProps } from "tailwind-variants";

const myComponentVariants = tv({
  base: ["base-classes"],
  variants: { variant: { primary: "...", secondary: "..." } },
  defaultVariants: { variant: "primary" },
});

type MyComponentVariants = VariantProps<typeof myComponentVariants>;
export type MyComponentProps = MyComponentVariants & ComponentProps<"button">;

export function MyComponent({ variant, className, ...rest }: MyComponentProps) {
  return (
    <button
      type="button"
      className={myComponentVariants({ variant, className })}
      {...rest}
    />
  );
}
```

## Página de exemplo

- **`src/app/components/page.tsx`** lista todos os componentes de UI e suas variantes para inspeção visual. Ao adicionar um componente ou variante nova, inclua um exemplo nessa página.
