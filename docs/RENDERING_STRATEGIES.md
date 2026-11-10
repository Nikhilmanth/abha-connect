# Next.js Rendering Strategies Deep-Dive
### SSG vs ISR vs SSR vs CSR in Healthcare Applications

---

## 1. Architectural Overview

Next.js 16 provides four distinct rendering models to optimize latency, scalability, and data freshness across differing functional requirements:

```
+-------------------------------------------------------------------+
|               Next.js 16 Rendering Spectrum                       |
|                                                                   |
| [SSG: Static]  --->  [ISR: Revalidated]  --->  [SSR: Dynamic]   |
|   (Build Time)         (Background CDN)          (Per Request)    |
|                                                                   |
|                   [CSR: Client Interactive]                       |
|                     (Browser Hydration)                           |
+-------------------------------------------------------------------+
```

---

## 2. Technical Comparison Matrix

| Strategy | When Rendered | TTFB Latency | Cache Location | Data Freshness | Ideal Healthcare Use Case |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SSG** (Static Site Generation) | At build time (`next build`) | **&lt; 20ms** | Edge Global CDN | Immutable until deployment | Public Health FAQs, Privacy Terms, Legal Notices |
| **ISR** (Incremental Static Regeneration) | Build time + Periodic background revalidation | **&lt; 30ms** | Edge CDN with stale-while-revalidate | Revalidated every N seconds | Hospital & Clinic Registry Directory (`/institutions`) |
| **SSR** (Server-Side Rendering) | On demand per HTTP request | **150ms - 250ms** | None (Dynamic per visitor session) | 100% Real-Time | Consented Medical Records, Audit Trail (`/dashboard/patient/records`) |
| **CSR** (Client-Side Rendering) | In the user's browser | Client-dependent | Browser Memory / LocalStorage | Live interactive state | Dynamic Recharts vitals charts, QR code generation |

---

## 3. Real-World Implementations in ABHA Connect

### A. Static Site Generation (SSG)
- **Route**: `src/app/(public)/page.tsx`
- **Why**: The landing page marketing content, 4-step workflow diagrams, and knowledge base FAQs are identical for all unauthenticated visitors. Pre-compiling to pure HTML eliminates server computation and withstands sudden traffic surges (e.g. millions of citizens discovering ABHA simultaneously).

### B. Incremental Static Regeneration (ISR)
- **Route**: `src/app/institutions/page.tsx`
- **Configuration**:
  ```ts
  export const revalidate = 60; // Regenerate at most once per minute
  ```
- **Why**: Healthcare facilities (Hospitals, Diagnostic Labs, Pharmacies) are onboarded by administrators throughout the day. Serving from Edge CDN ensures sub-30ms load times, while `revalidate = 60` automatically incorporates newly accredited institutions without rebuilding the entire web application.

### C. Server-Side Rendering (SSR)
- **Route**: `src/app/dashboard/patient/records/page.tsx` and `src/app/dashboard/doctor/page.tsx`
- **Why**: Medical records must NEVER be publicly cached on a shared CDN. Each request requires parsing the `httpOnly` JWT session cookie, evaluating the RBAC policy `can()`, verifying whether active consent exists, and decrypting sensitive AES-256-GCM ciphertext on demand.

### D. Client-Side Rendering (CSR)
- **Components**: `VitalsWidget.tsx`, `AbhaCard.tsx`, `ClientCounter.tsx`
- **Why**: Rendering responsive SVG line charts with smooth hover tooltips (Recharts) and dynamically computing canvas QR matrix patterns requires direct browser DOM access. React 19 handles these via `"use client"` directives while keeping the outer shell server-rendered.
