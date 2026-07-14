<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Working agreements

- Never read `.env` or `.env.local` files.

## Coding Style & Readability

Use TypeScript strict mode, two-space indentation, Prettier formatting, and ESLint rules. Use `@/` imports for internal modules, retaining `.js` specifiers, for example `@/modules/connection/connection.service.js`. Name files by responsibility, such as `connection.repository.ts` and `airtable.rate-limiter.ts`.

Optimise code layout for human readability, not minimum line count.

- Always use braces for `if`, `else`, `for`, `while`, and similar control-flow blocks, including single-statement bodies.
- Put a blank line between distinct logical steps in a function.
- Avoid compressing guard clauses, assignments, and returns together when spacing makes the flow clearer.
- Prefer named intermediate values when they make business rules easier to understand.
- Keep related statements together, but do not create dense blocks that hide state transitions or error paths.
- Do not use clever one-line expressions when a small explicit block is easier to review.
- Let Prettier handle mechanical formatting, but treat readability and logical spacing as engineering responsibilities.

Validate HTTP query, params, body, and headers at the route boundary with the shared Zod validation middleware. Controllers must not parse raw request strings. Keep HTTP concerns out of services and persistence concerns out of controllers. Validate external Airtable data at its integration/mapper boundary; invalid records should yield warnings, not crash a full query.

