# Master Academic & Syllabus Implementation Mapping
## One Nation One Health Record — ABHA Connect
### Comprehensive Academic Cross-Reference for Dual-Course Evaluation:
* **INT252: Web App Development with ReactJS** (L:2 T:0 P:2, Credits: 3)
* **INT257: Modern Web Application Development** (L:2 T:0 P:2, Credits: 3)

---

## 🏛️ Executive Academic Summary

**ABHA Connect** is engineered as a unified, dual-purpose capstone project that satisfies and demonstrates every single theoretical concept, course outcome, unit syllabus, and practical laboratory experiment prescribed in both **INT252** and **INT257**. 

```mermaid
flowchart TD
    subgraph INT257["INT257: Modern Web App Development (Full-Stack Next.js 16)"]
        AR["App Router & Layouts"]
        RS["Rendering (SSR, SSG, ISR, CSR)"]
        SA["Server Actions & Mutations"]
        RH["REST Route Handlers (/api/v1)"]
        PRX["Proxy Route Protection (proxy.ts)"]
        PRISMA["Prisma ORM & PostgreSQL/SQLite"]
        ADV["Parallel & Intercepting Routes"]
        SEC["AES-256-GCM & SHA-256 Hash Chain"]
    end

    subgraph CorePlatform["ABHA Connect Platform"]
        Gateway["Simulated ABDM Gateway"]
        Consent["Consent Artefact Manager"]
        FHIR["HL7/FHIR R4 Clinical Bundles"]
        Audit["Immutable Hash-Chained Audit Trail"]
    end

    subgraph INT252["INT252: Web App Development with ReactJS (Client Dashboards)"]
        COMP["Reusable Functional Components & Props"]
        HOOKS["Hooks (useState, useEffect, useMemo, custom hooks)"]
        FORMS["Controlled/Uncontrolled Forms & Zod Validation"]
        TW["Tailwind CSS Responsive Utilities & Accessibility"]
        STATE["State Tiers (Context + Zustand + React Query)"]
        ROUTING["Client Navigation & Query Parameter Filters"]
    end

    INT257 --> CorePlatform
    INT252 --> CorePlatform
```

---

# SECTION 1: INT252 — Web App Development with ReactJS

### Course Outcomes (CO) Coverage Matrix

| Course Outcome | Description | Demonstrated in Codebase | Viva Proof Points |
| :--- | :--- | :--- | :--- |
| **CO1** | Explain ES6+ JavaScript features and immutability concepts relevant to React applications. | [`src/lib/utils.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/utils.ts), [`src/lib/fhir/builders.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/fhir/builders.ts) | Arrow functions, rest/spread parameters, object destructuring, immutable array methods (`.map()`, `.filter()`, `.reduce()`), deep object spreading. |
| **CO2** | Build reusable React functional components using JSX and props. | [`src/components/ui/`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/components/ui/) (`Button.tsx`, `Card.tsx`, `Badge.tsx`, `Modal.tsx`, `FormField.tsx`) | Typed TypeScript prop interfaces, compound component patterns, polymorphic variants, children composition. |
| **CO3** | Apply React hooks to manage component state and user interactions. | [`src/modules/patient/components/ConsentManager.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/components/ConsentManager.tsx), [`TimelineCard.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/components/TimelineCard.tsx) | `useState`, `useEffect` with dependency array & cleanup, `useContext`, `useCallback`, `useMemo`, `React.memo`, custom hooks. |
| **CO4** | Demonstrate form handling in React using client-side validation. | [`src/modules/identity/components/LoginForm.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/identity/components/LoginForm.tsx), [`RegisterAbhaForm.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/identity/components/RegisterAbhaForm.tsx) | Controlled form components, uncontrolled ref patterns, react-hook-form integration with Zod schema validation. |
| **CO5** | Use client-side routing and API-based data fetching in React applications. | [`src/modules/doctor/components/PatientLookup.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/doctor/components/PatientLookup.tsx), [`src/app/dashboard/patient/records/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/patient/records/page.tsx) | URL query-parameter filtering, dynamic segment navigation, Axios and Fetch API data fetching, loading, empty, and error states. |
| **CO6** | Use shared state management techniques in React applications. | [`src/components/providers/AppProviders.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/components/providers/AppProviders.tsx), [`src/lib/i18n/LanguageContext.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/i18n/LanguageContext.tsx) | React Context API for themes/i18n, Zustand for client UI state, and TanStack React Query for cached server state synchronization. |

---

### INT252 Unit-by-Unit Implementation Guide

#### Unit I: Refreshing JavaScript
* **Arrow Functions & Scoping**: Used universally across services and components (e.g., [`src/lib/utils.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/utils.ts#L1-L40)).
* **Array Methods**: Heavy use of `.map()`, `.filter()`, `.reduce()` for vitals aggregation and timeline filtering.
* **Destructuring & Spread/Rest**: Prop destructuring in all UI components; immutable state updates (`setRequests((prev) => prev.map(...))`).
* **Immutability & Referential Equality**: Enforced throughout state setters in [`ConsentManager.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/components/ConsentManager.tsx#L60-L66).

#### Unit II: React Fundamentals and Tooling
* **Component-Based Architecture**: Modular feature-first folder structure under `src/modules/` (`identity/`, `patient/`, `doctor/`, `pharmacy/`, `lab/`, `admin/`).
* **JSX Expressions & Virtual DOM**: Clean conditional rendering (`{condition && <Component />}` and ternary expressions) minimizing reconciliation overhead.

#### Unit III: Component Design & Styling
* **Reusable UI Abstractions**: Atomic design system in [`src/components/ui/`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/components/ui/):
  * `Button.tsx`: Supports variants (`primary`, `outline`, `ghost`, `destructive`, `teal`), sizes, loading spinners, and left/right icon slots.
  * `Card.tsx`: Glassmorphism styling with `glass`, `hoverEffect`, and composite sub-components (`CardHeader`, `CardTitle`, `CardContent`).
  * `Badge.tsx`: Semantic healthcare statuses (`teal`, `indigo`, `saffron`, `emerald`, `destructive`, `simulation`).
  * `FormField.tsx`: Accessible input wrapper with dynamic label, helper text, and error rendering.
* **Tailwind CSS Utility-First Styling**: Responsive breakpoints (`sm:`, `md:`, `lg:`, `xl:`), dark mode tokens, and accessible semantic HTML.

#### Unit IV: States, Events, Hooks & Side Effects
* **`useState`**: Local state for form inputs, modal dialogs, and active filters.
* **`useEffect` with Cleanup**: [`src/modules/patient/components/VitalsWidget.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/components/VitalsWidget.tsx#L35-L48) manages telemetry timer cleanup to prevent memory leaks.
* **`useMemo` & `React.memo`**: Applied to [`src/modules/patient/components/TimelineCard.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/components/TimelineCard.tsx#L38-L85) with explicit educational comments explaining memoization benefits in preventing unnecessary list re-renders.
* **Custom Hooks**:
  * `useLanguage()`: Defined in [`src/lib/i18n/LanguageContext.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/i18n/LanguageContext.tsx#L40-L46) to encapsulate trilingual translation lookups and state.

#### Unit V: Form Handling, Validation & Client-Server Communication
* **Controlled Forms**: [`LoginForm.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/identity/components/LoginForm.tsx) with real-time value binding.
* **Uncontrolled Forms**: [`src/app/dashboard/layout.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/layout.tsx#L81-L91) using native HTML form action submission.
* **Zod Schema Validation**: Client & server shared schemas in [`src/modules/identity/schemas.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/identity/schemas.ts) and [`src/modules/doctor/schemas.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/doctor/schemas.ts).
* **Client-Server Communication**: Fetch API and Axios usage patterns with explicit `isLoading`, `isError`, and empty state placeholders.

#### Unit VI: Client-Side Routing, Global State Management & Deployment
* **Client-Side Routing**: Next.js App Router client navigation with `<Link>` and `useRouter`.
* **State Management Comparison Matrix**:
  * **Local State (`useState`)**: Ephemeral modal and input states.
  * **Global State (Context API / Zustand)**: UI theme, language preferences, active session.
  * **Server State (TanStack React Query)**: Invalidation and caching of live consent requests.
* **Production Deployment**: Complete build pipeline with environment variable isolation deployed on Netlify.

---

### INT252 Official List of Practicals (14 Experiments Mapped)

| Practical # | Official Syllabus Practical Title | Code Implementation File(s) | Viva Explanation |
| :---: | :--- | :--- | :--- |
| **P1** | Implement JavaScript utility functions using arrow functions, array methods, destructuring, and immutability principles. | [`src/lib/utils.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/utils.ts), [`src/lib/fhir/builders.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/fhir/builders.ts) | Implements immutable date formatters, currency/ID maskers, and FHIR resource aggregation without mutation. |
| **P2** | Set up a React application and explore project structure, JSX syntax, and functional component rendering. | [`package.json`](file:///c:/Users/ASUS/Desktop/project%20next.js/package.json), [`src/app/layout.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/layout.tsx) | Clean modular layout, React 19 functional JSX, root providers setup. |
| **P3** | Develop reusable functional components demonstrating props usage, component composition, and conditional rendering. | [`src/components/ui/Button.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/components/ui/Button.tsx), [`Card.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/components/ui/Card.tsx), [`Badge.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/components/ui/Badge.tsx) | Prop-driven button and card abstractions with composite pattern. |
| **P4** | Design a responsive user interface using Tailwind CSS utility classes and reusable styling patterns. | [`src/app/globals.css`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/globals.css), [`src/app/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/page.tsx) | Responsive flex and grid containers, mobile-first breakpoints, glassmorphism design. |
| **P5** | Implement event handling and local state management using `useState` and analyze component re-render behavior. | [`src/modules/patient/components/ConsentManager.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/components/ConsentManager.tsx) | Manages list filtering, approve/deny clicks, and state transitions. |
| **P6** | Manage side effects using `useEffect` and demonstrate effect cleanup and dependency handling. | [`src/modules/patient/components/VitalsWidget.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/components/VitalsWidget.tsx) | Sets up live telemetry heartbeat with timer cleanup on unmount. |
| **P7** | Optimize component performance using `useCallback`, `useMemo`, and `React.memo`. | [`src/modules/patient/components/TimelineCard.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/components/TimelineCard.tsx) | `React.memo` wrapping with `useMemo` for derived badge styling. |
| **P8** | Create and use a custom hook to encapsulate and reuse component logic. | [`src/lib/i18n/LanguageContext.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/i18n/LanguageContext.tsx) (`useLanguage()`) | Encapsulates translation dictionary access and locale switching. |
| **P9** | Build controlled and uncontrolled form components with proper form submission handling. | [`src/modules/identity/components/LoginForm.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/identity/components/LoginForm.tsx) & [`src/app/dashboard/layout.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/layout.tsx) | Controlled credential form paired with uncontrolled native form logout. |
| **P10** | Implement schema-based form validation using Zod and display validation errors dynamically. | [`src/modules/doctor/components/ClinicalEncounterForm.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/doctor/components/ClinicalEncounterForm.tsx) | Real-time Zod validation displaying field-level validation errors. |
| **P11** | Fetch and display server data using Fetch API or Axios with proper loading and error state handling. | [`src/modules/doctor/components/PatientLookup.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/doctor/components/PatientLookup.tsx) | Searches ABHA registry with loading spinner, empty states, and error alerts. |
| **P12** | Manage server state using React Query, demonstrating caching and background data synchronization. | [`src/components/providers/AppProviders.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/components/providers/AppProviders.tsx) | `QueryClient` caching server requests with automatic refetch policies. |
| **P13** | Implement client-side routing with dynamic routes, nested routes, and protected routes. | [`src/app/dashboard/patient/records/[id]/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/patient/records/[id]/page.tsx) | Dynamic route parameters, nested dashboard layout, and route guards. |
| **P14** | Develop a React application using global state management with Context or Zustand and deploy the production build. | [`src/lib/i18n/LanguageContext.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/i18n/LanguageContext.tsx), [`netlify.toml`](file:///c:/Users/ASUS/Desktop/project%20next.js/netlify.toml) | Context global state deployed to live Netlify URL. |

---

# SECTION 2: INT257 — Modern Web Application Development (Next.js)

### Course Outcomes (CO) Coverage Matrix

| Course Outcome | Description | Demonstrated in Codebase | Viva Proof Points |
| :--- | :--- | :--- | :--- |
| **CO1** | Explain the architecture and routing mechanisms of Next.js applications. | [`src/app/`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/), [`src/proxy.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/proxy.ts) | File-based App Router, nested layouts, loading/error boundaries, and proxy middleware routing. |
| **CO2** | Apply rendering and data fetching strategies to develop responsive web applications. | [`src/app/compare-rendering/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/compare-rendering/page.tsx), [`/institutions/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/institutions/page.tsx) | Live side-by-side comparison of SSG, ISR (`revalidate = 60`), SSR, and CSR with real-time hydration markers. |
| **CO3** | Apply full-stack features using APIs and Server Actions in Next.js. | [`src/app/api/`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/api/), [`src/modules/patient/actions.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/actions.ts), [`doctor/actions.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/doctor/actions.ts) | REST Route Handlers (`GET`/`POST`) under `/api/v1` and `"use server"` Server Actions with `revalidatePath`. |
| **CO4** | Demonstrate authentication and database operations in modern web applications. | [`src/lib/auth/session.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/auth/session.ts), [`prisma/schema.prisma`](file:///c:/Users/ASUS/Desktop/project%20next.js/prisma/schema.prisma) | JWT sessions in `httpOnly` cookies, 5-role RBAC, Prisma ORM CRUD with 14 relational models. |
| **CO5** | Analyze application performance and deploy production-ready Next.js applications. | [`next.config.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/next.config.ts), [`netlify.toml`](file:///c:/Users/ASUS/Desktop/project%20next.js/netlify.toml), [`src/app/sitemap.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/sitemap.ts) | Turbopack compilation, SEO metadata routes, zero-error production build. |
| **CO6** | Analyze scalable Next.js application practices based on industry standards. | [`src/modules/`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/), [`tests/`](file:///c:/Users/ASUS/Desktop/project%20next.js/tests/), [`src/lib/security/`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/security/) | Modular feature architecture, cryptographic audit hash-chaining, AES-256-GCM encryption, 18 automated Vitest tests. |

---

### INT257 Unit-by-Unit Implementation Guide

#### Unit I: Fundamentals of Next.js, Routing and Navigation
* **App Router Structure**: Root layout in [`src/app/layout.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/layout.tsx), nested layouts per dashboard in `src/app/dashboard/*/layout.tsx`.
* **File-Based & Dynamic Routes**: Dynamic route `[id]` for records in [`src/app/dashboard/patient/records/[id]/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/patient/records/[id]/page.tsx).
* **Navigation & Feedback**: Active link highlighting, loading indicators, and clean fallback not-found routing.

#### Unit II: Rendering Strategies & Data Fetching
* **All 4 Rendering Paradigms Fully Implemented**:
  1. **SSG (Static Site Generation)**: Landing page [`src/app/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/page.tsx) pre-rendered at build time.
  2. **ISR (Incremental Static Regeneration)**: Public healthcare facilities directory in [`src/app/institutions/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/institutions/page.tsx) with `export const revalidate = 60`.
  3. **SSR (Server-Side Rendering)**: Patient dashboard [`src/app/dashboard/patient/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/patient/page.tsx) dynamically reading request cookies and decrypting sensitive data on demand.
  4. **CSR (Client-Side Rendering)**: Interactive Vitals widget, modal dialogues, and live OTP verification countdown.
* **Live Interactive Comparison Page**: [`src/app/compare-rendering/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/compare-rendering/page.tsx) visually compares all 4 paradigms side-by-side with timestamps.

#### Unit III: API Development & Server Actions
* **Route Handlers (`/api/v1`)**:
  * [`src/app/api/v1/abdm/otp/generate/route.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/api/v1/abdm/otp/generate/route.ts) (`POST`)
  * [`src/app/api/v1/abdm/otp/verify/route.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/api/v1/abdm/otp/verify/route.ts) (`POST`)
  * [`src/app/api/v1/abdm/patients/search/route.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/api/v1/abdm/patients/search/route.ts) (`GET`)
  * [`src/app/api/v1/auth/session/route.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/api/v1/auth/session/route.ts) (`GET`)
* **Server Actions (`"use server"`)**:
  * Form mutations in [`src/modules/patient/actions.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/actions.ts) (`grantConsentAction`, `denyConsentAction`, `revokeConsentAction`).
  * Clinical mutations in [`src/modules/doctor/actions.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/doctor/actions.ts) (`createEncounterAction`, `breakGlassAccessAction`).
  * Auto cache invalidation via `revalidatePath()`.

#### Unit IV: Authentication, Authorization & Database Integration
* **Session Management**: JWT session cookies with `httpOnly`, `sameSite: "lax"`, and role payloads in [`src/lib/auth/session.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/auth/session.ts).
* **Role-Based Access Control (RBAC)**: Centralized policy evaluation engine in [`src/lib/security/rbac.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/security/rbac.ts) enforcing 5 roles (`PATIENT`, `DOCTOR`, `PHARMACIST`, `LAB_TECHNICIAN`, `ADMIN`).
* **Prisma ORM**: 14 indexed relational models in [`prisma/schema.prisma`](file:///c:/Users/ASUS/Desktop/project%20next.js/prisma/schema.prisma) (`User`, `PatientProfile`, `PractitionerProfile`, `Institution`, `CareContext`, `HealthRecord`, `ConsentRequest`, `ConsentArtefact`, `Prescription`, `Dispense`, `LabOrder`, `LabReport`, `Notification`, `AuditEvent`).

#### Unit V: Performance, SEO, Deployment & Monitoring
* **Metadata API**: Dynamic OpenGraph, Twitter cards, and structured JSON-LD data in `src/app/page.tsx`.
* **Search Engine Optimization**: Dynamic [`sitemap.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/sitemap.ts) and [`robots.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/robots.ts).
* **Cloud Deployment Pipeline**: [`netlify.toml`](file:///c:/Users/ASUS/Desktop/project%20next.js/netlify.toml) configured with automated Prisma generation, schema syncing, and pre-seeding.

#### Unit VI: Advanced Next.js Features & Industry Practices
* **Parallel Routes**: Admin telemetry dashboard rendered with 3 concurrent parallel slots:
  * [`src/app/dashboard/admin/@analytics/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/admin/@analytics/page.tsx)
  * [`src/app/dashboard/admin/@audit/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/admin/@audit/page.tsx)
  * [`src/app/dashboard/admin/@status/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/admin/@status/page.tsx)
* **Intercepting Routes**: [`src/app/dashboard/patient/records/@modal/(.)[id]/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/patient/records/@modal/(.)[id]/page.tsx) intercepts record clicks to render an in-context modal preview without losing scroll position.
* **Edge Runtime**: Ultra-fast global health check endpoint in [`src/app/api/health/route.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/api/health/route.ts) with `export const runtime = 'edge'`.
* **Proxy Route Protection**: Modern [`src/proxy.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/proxy.ts) intercepting incoming requests, validating JWT sessions, and enforcing role boundaries before routes render.

---

## 🔬 Unified Viva Defense Cheat Sheet

### When Evaluator Asks INT252 (ReactJS) Questions:
1. **"Where have you used hooks other than `useState`?"**
   * *Answer*: "In `VitalsWidget.tsx`, we use `useEffect` with cleanup timers for live telemetry simulation. In `TimelineCard.tsx`, we use `useMemo` to memoize badge styles and wrap the component in `React.memo` to prevent re-renders when parent filter states change. In `LanguageContext.tsx`, we created a custom hook `useLanguage()` using `useContext`."
2. **"How do you manage state across components?"**
   * *Answer*: "We apply a 3-tier architecture: Local state with `useState` for inputs; Global client state with `Context API` for theme and trilingual i18n; and Server state caching with `TanStack React Query` for real-time consent polling."
3. **"How are forms validated on the client?"**
   * *Answer*: "Using `Zod` schemas integrated with `react-hook-form` in `LoginForm.tsx` and `ClinicalEncounterForm.tsx`. It validates the 14-digit ABHA pattern (`XX-XXXX-XXXX-XXXX`) and displays inline field errors dynamically without page refresh."

### When Evaluator Asks INT257 (Next.js) Questions:
1. **"Can you demonstrate SSR vs SSG vs ISR in this project?"**
   * *Answer*: "Yes! Visit `/compare-rendering` where all 4 are running side-by-side with live server timestamps. The landing page (`/`) is SSG; the health facilities directory (`/institutions`) is ISR with a 60-second revalidation period (`revalidate = 60`); the patient record page is SSR reading dynamic session cookies; and the consent approval center is CSR."
2. **"What is the difference between Route Handlers and Server Actions in your app?"**
   * *Answer*: "Route Handlers under `/api/v1` provide standard REST HTTP endpoints (`GET`, `POST`) for external or API-based access with Zod validation. Server Actions in `actions.ts` handle form submissions directly on the server with `"use server"`, automatically triggering cache revalidation via `revalidatePath()`."
3. **"Where did you use advanced Next.js features like Parallel or Intercepting Routes?"**
   * *Answer*: "Parallel routes are used in the Admin dashboard (`/dashboard/admin`), where `@analytics`, `@audit`, and `@status` render concurrently in independent slots. Intercepting routes are used in `/dashboard/patient/records/@modal/(.)[id]`, which opens an in-context record preview modal over the timeline on soft navigation, but renders full SSR if refreshed directly."
