---
title: 'Root `pnpm lint` fails when the theme package lint runs while turbo rebuilds its dist'
severity: 'minor'
issue: 'pedroapfilho/astro-theme-awesomeness#174'
---

### Expected Behavior

`pnpm lint` from the repo root passes on a clean tree with no prior build.

### Current Behavior

`astro-awesomeness#lint` reports 7 type-aware errors in `src/routes/rss.xml.ts` (`no-unsafe-assignment`, `no-unsafe-call`, `no-unsafe-member-access` on `error` typed values). `turbo.json` gives `lint` `dependsOn: ["^build"]`, so the package lint does not wait for its own build, while `demo#lint` triggers `astro-awesomeness#build` in parallel. `virtual.d.ts` imports types from `astro-awesomeness`, which resolve through `dist`; tsdown cleans `dist` during the build, so the linter sees no types. When the lint fails, turbo kills the build and leaves `dist` empty, so the next run fails too.

### Possible Solution

Make the package lint depend on its own `build` in `turbo.json`.

### Minimal Reproducible Example

1. `pnpm install --frozen-lockfile`
2. `rm -rf packages/astro-awesomeness/dist`
3. `pnpm lint`

### Context

Hit while validating UI audit fixes. Workaround: `pnpm --filter astro-awesomeness build`, then run each workspace lint on its own.
