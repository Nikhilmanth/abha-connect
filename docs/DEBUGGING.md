# Debugging, Performance Profiling & Production Deployment Guide
### Developer Operations & Diagnostic Workflows for ABHA Connect

---

## 1. React 19 DevTools Profiling & Component Optimization

The application optimizes render lifecycles using modern React 19 techniques:

### Memoization Validation
In `src/modules/patient/components/TimelineCard.tsx`, timeline cards are wrapped with `React.memo` and memoized with custom equality comparisons:
```tsx
export const TimelineCard = React.memo(TimelineCardBase, (prev, next) => {
  return prev.record.id === next.record.id && prev.record.status === next.record.status;
});
```
- **How to verify in React DevTools**:
  1. Open Chrome DevTools &rarr; **Profiler** tab.
  2. Check **"Record why each component rendered while profiling"**.
  3. Filter by record type in the Patient timeline.
  4. Notice that unaffected timeline cards display *"Did not render"* or *"Props did not change"*, avoiding expensive re-renders.

---

## 2. Next.js 16 Turbopack Diagnostics

Next.js 16 utilizes the Rust-based **Turbopack** compiler for fast incremental compilation:
- **Development build time**: Typically &lt; 1500ms per route.
- **Trace logs**: Run with `NEXT_TURBOPACK_TRACING=1 npm run dev` to inspect compilation bottlenecks.
- **Root directory handling**: When working in subdirectories, ensure `next.config.ts` has proper root resolution if package-lock warnings appear.

---

## 3. Prisma Query Logging & Database Performance

In `src/lib/db/prisma.ts`, Prisma Client is initialized with query logging in development mode:
```ts
export const prisma = globalForPrisma.prisma || new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
});
```
- **Index Optimization**: All foreign keys and query filters (`abhaNumber`, `orderNumber`, `prescriptionCode`, `sequenceNumber`) have explicit composite indexes in `prisma/schema.prisma`.
- **N+1 Prevention**: Server Actions utilize Prisma's nested `include` blocks to eager-load relationships in a single database roundtrip.

---

## 4. Environment Variables Reference

| Variable | Required | Default / Example | Purpose |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | Yes | `file:./dev.db` | SQLite local database URL (or `postgresql://...` in production). |
| `JWT_SECRET` | Yes | 64+ character random string | Secret key used to sign and verify role-embedded JWT session cookies. |
| `ENCRYPTION_KEY` | Yes | 64-character hex string (32-bytes) | Key used for AES-256-GCM symmetric encryption of FHIR bundles. |
| `NEXT_PUBLIC_APP_URL` | No | `http://localhost:3000` | Canonical base URL for sitemap and absolute links. |

---

## 5. Production Deployment Checklist

### Deploying to Vercel with PostgreSQL (Neon / Supabase)
1. **Switch Datasource Provider in `prisma/schema.prisma`**:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. **Apply Migrations**:
   ```bash
   npx prisma migrate deploy
   ```
3. **Set Environment Variables on Vercel Dashboard**:
   - `DATABASE_URL`: `postgres://...` (Pooled connection string).
   - `JWT_SECRET`: High-entropy random secret.
   - `ENCRYPTION_KEY`: 32-byte hex secret.
4. **Deploy**:
   ```bash
   git push origin main
   ```
   Next.js 16 automatically builds the production bundle with static optimization, Edge runtime API handlers, and proxy security.
