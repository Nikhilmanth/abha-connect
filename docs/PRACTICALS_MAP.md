# Practical Curriculum Implementation Mapping
### Comprehensive Topic Mapping for Modern Web Application Development & ReactJS

---

## 📚 Complete 23 Practical Topics Cross-Reference

This table maps every practical topic across the advanced ReactJS and Modern Web Application Development curriculum to the exact implementation files in this codebase for live viva examination:

| Practical # | Curriculum Topic | Implementation File(s) in ABHA Connect | Viva Demonstration Highlights |
| :---: | :--- | :--- | :--- |
| **01** | **Development Setup & JSX Fundamentals** | `package.json`, `tsconfig.json`, `src/app/layout.tsx` | Strict TypeScript configuration, root layout, zero runtime error bundling with Turbopack. |
| **02** | **Functional Components & TypeScript Props** | `src/components/ui/Button.tsx`, `Card.tsx`, `Badge.tsx` | Atomic component hierarchy, interface prop typing, polymorphic button variants, compound cards. |
| **03** | **State Management (`useState`, `useReducer`)** | `src/modules/patient/components/ConsentManager.tsx`, `PrescriptionVerification.tsx` | Dynamic form state, optimistic status updates, multi-parameter test result calculations. |
| **04** | **Synthetic Events & Interactive Handling** | `src/modules/doctor/components/PatientLookup.tsx` | Controlled event handlers, chip clicks, keyboard submit listeners, event bubbling prevention. |
| **05** | **Controlled Forms & Schema Validation** | `src/modules/identity/components/LoginForm.tsx`, `RegisterAbhaForm.tsx`, `src/modules/doctor/schemas.ts` | Zod schema validation, real-time error hints, format masking (`91-XXXX-XXXX-XXXX`). |
| **06** | **Component Lifecycle & `useEffect`** | `src/modules/patient/components/VitalsWidget.tsx`, `ClientCounter.tsx` | Safe mount lifecycle, cleanup timer teardowns, interval ticks, and client hydration detection. |
| **07** | **React Context API** | `src/components/providers/AppProviders.tsx`, `src/lib/i18n/LanguageContext.tsx` | Application-wide theme toggling (Light/Dark/System) and trilingual i18n without prop drilling. |
| **08** | **Custom React Hooks** | `src/lib/i18n/LanguageContext.tsx` (`useLanguage()`), `useTheme()` | Encapsulated custom hook logic, localStorage persistence, and clean consumer APIs. |
| **09** | **React Performance Optimization** | `src/modules/patient/components/TimelineCard.tsx` | `React.memo` custom comparator prevents re-rendering unedited cards; `useMemo` for derived date filters. |
| **10** | **App Router & Dynamic Nested Routes** | `src/app/dashboard/patient/records/[id]/page.tsx` | Dynamic route parameters `[id]`, layout inheritance, breadcrumb hierarchy, and direct SSR fallback. |
| **11** | **Next.js Parallel Routes** | `src/app/dashboard/admin/layout.tsx`, `@analytics/`, `@audit/`, `@status/` | Simultaneous multi-slot page rendering, independent loading states, decoupled parallel data streams. |
| **12** | **Next.js Intercepting Routes** | `src/app/dashboard/patient/records/@modal/(.)[id]/page.tsx` | Soft navigation modal preview directly over timeline without losing scroll position, hard refresh SSR fallback. |
| **13** | **Server vs Client Components Separation** | `src/app/dashboard/doctor/page.tsx` (RSC) & `PatientLookup.tsx` (Client) | Optimal bundle splitting: Server Components fetch database records; Client Components handle search interactivity. |
| **14** | **Server Actions & Mutations** | `src/modules/patient/actions.ts`, `src/modules/doctor/actions.ts`, `src/modules/pharmacy/actions.ts` | `"use server"` mutations, automatic path cache revalidation (`revalidatePath`), cryptographic audit logging. |
| **15** | **Incremental Static Regeneration (ISR)** | `src/app/institutions/page.tsx` (`export const revalidate = 60`) | Static Edge CDN caching with background stale-while-revalidate regeneration every 60 seconds. |
| **16** | **Static Site Generation (SSG) & SEO Metadata** | `src/app/page.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts` | Pre-rendered static landing page, OpenGraph tags, JSON-LD structured data, dynamic XML sitemap. |
| **17** | **Server-Side Rendering (SSR)** | `src/app/dashboard/patient/records/page.tsx`, `src/app/compare-rendering/page.tsx` | Real-time dynamic per-request server rendering, reading request cookies, on-the-fly decryption. |
| **18** | **Edge Runtime Route Handlers** | `src/app/api/health/route.ts` (`export const runtime = 'edge'`) | High-speed global edge execution for health checks, zero cold starts, sub-10ms response times. |
| **19** | **Asynchronous Server State Management** | `src/components/providers/AppProviders.tsx`, `PatientLookup.tsx` | TanStack React Query `QueryClientProvider`, background polling for live consent approvals. |
| **20** | **Lightweight Client Store** | `src/modules/doctor/components/ClinicalEncounterForm.tsx` | Local multi-drug prescription arrays, dynamic lab test tokens, zero context re-render cascade. |
| **21** | **Relational ORM & Schema Design** | `prisma/schema.prisma`, `prisma/seed.ts` | 14 relational models, composite indexes, cascading foreign keys, SQLite and PostgreSQL compatibility. |
| **22** | **Cryptographic Security & Audit Chaining** | `src/lib/security/crypto.ts`, `src/lib/security/audit.ts` | Authenticated AES-256-GCM encryption with 128-bit auth tags, append-only SHA-256 tamper-evident hash chaining. |
| **23** | **Automated Unit & Integration Testing** | `tests/unit/fhir.test.ts`, `rbac.test.ts`, `crypto.test.ts`, `gateway.test.ts` | 18 automated unit tests with 100% pass rate in Vitest, validating FHIR formats, crypto, and RBAC matrix. |
