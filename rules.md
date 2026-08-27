# rules.md — Autonomous Coding Agent Governance & Guardrails

## 1. Golden Rules of Development

1. **Zero-Placeholder Mandate:**
   - NEVER write `// TODO`, `// implement later`, `// add logic here`, `/* ... */`, or placeholder stubs.
   - Every function, component, type definition, and API route must be fully coded, syntactically correct, and production-ready.

2. **Strict File Size Ceiling (<250 Lines):**
   - No single file may exceed 250 lines of code.
   - When a component or handler grows beyond 200 lines, proactively decompose it into specialized sub-components, custom hooks, or utility helpers.

3. **Client / Server Boundary Discipline (Next.js 14 App Router):**
   - Server Components (`RSC`) are default for initial page data fetching and layout shells.
   - Client Components must start with the explicit directive: `'use client';`.
   - Browser-only globals (`window`, `localStorage`, `navigator`, `Intl.DateTimeFormat`) MUST NEVER run during SSR. Wrap interactive widgets in dynamic client imports with `{ ssr: false }` or use the `useHydrated()` lifecycle hook.

4. **Strict TypeScript & Type Safety (Zero `any`):**
   - `any` is strictly prohibited. Use typed generics, `unknown` with runtime type narrowing, or Zod schemas.
   - Every API request body, query parameter, and route parameter must be parsed through a Zod schema before processing.

5. **Atomic State Ownership:**
   - **Server State:** Handled exclusively via TanStack Query (`useQuery`, `useMutation`). Direct mutations must optimistically update the cache and invalidate exact query keys.
   - **Client Transient State:** Handled via Zustand stores (`useScratchpadStore`). Never duplicate server entity arrays inside Zustand.

---

## 2. Forbidden Patterns & Anti-Patterns

| Forbidden Pattern | Reason | Correct Alternative |
| :--- | :--- | :--- |
| Direct DB calls inside Client Components | Leaks credentials & crashes client bundle | Call Route Handlers (`/api/*`) via TanStack Query mutations |
| Reading `localStorage` during initial render | Causes React Hydration Error `#418` | Read inside `useEffect` or behind a hydration guard |
| Unbounded raw SQL queries | SQL injection vulnerability | Use Prisma ORM parameterized queries or tagged templates |
| Silent error catching (`catch (e) {}`) | Masks fatal runtime failures | Log structured error and return standardized RFC 7807 JSON error responses |
| Storing files directly in PostgreSQL/Disk | Memory bloat & scaling breakdown | Stream files to S3/R2 via pre-signed URLs with a strict 25MB ceiling |

---

## 3. Directory & File Organization Standards

```text
src/
├── app/                  # Pure routing, layouts, and API Route Handlers only
├── components/           # UI presentation separated by domain (home/, skills/, academics/)
│   └── common/           # Shared atoms/molecules (Nav, Scrapbook, Dropzone)
├── hooks/                # Custom React hooks encapsulating TanStack Query & browser APIs
├── lib/                  # Singletons (db.ts, s3.ts, auth.ts) and pure math utilities
├── stores/               # Zustand slice stores for transient client state
└── types/                # Global TypeScript interfaces and Zod DTO contracts