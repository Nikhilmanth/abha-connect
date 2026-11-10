# State Management Architecture & Evaluation
### React State, Context API, Zustand, TanStack Query & Redux

---

## 1. Architectural Strategy in ABHA Connect

Modern full-stack web applications demand distinct state management strategies tailored to different data lifecycles:

```
+---------------------------------------------------------------------------------+
|                         State Categorization Architecture                       |
|                                                                                 |
| 1. Server State (Asynchronous, Remote Cache)  -->  TanStack React Query / RSC   |
| 2. Global UI State (Theme, Locale, Identity)  -->  React Context & LocalStorage |
| 3. Ephemeral Client State (Filters, Modals)    -->  Zustand / React useState     |
| 4. URL State (Search Filters, Route Tabs)      -->  Next.js searchParams / URLs |
+---------------------------------------------------------------------------------+
```

---

## 2. Comprehensive Tool Comparison

| State Solution | Primary Purpose | Boilerplate | Bundle Impact | Best Use Case in Healthcare App |
| :--- | :--- | :---: | :---: | :--- |
| **Server Components + Server Actions** | Authoritative data fetching & mutations | None (Built-in) | 0 kB | Direct database queries for patient medical timelines and doctor lookup |
| **React Context API** | Low-frequency application-wide configurations | Minimal | 0 kB | Theme switching (Dark/Light mode) and Multilingual i18n (`LanguageProvider`) |
| **TanStack React Query** | Remote asynchronous data caching & background invalidation | Low | ~12 kB | Live consent polling, doctor status synchronization, optimistic mutation updates |
| **Zustand** | High-performance, lightweight client store without context re-render cascades | Extremely Low | &lt; 2 kB | Multi-step clinical encounter form drafts, active patient record filter states |
| **Redux / Redux Toolkit** | Heavy enterprise state machines with strict serializable action logs | High (Actions, Reducers, Dispatchers) | ~40 kB | Complex desktop-like offline ERP systems (overkill for Next.js App Router) |

---

## 3. Implementation Highlights in ABHA Connect

### A. React Context for Themes & i18n
In `src/components/providers/AppProviders.tsx`, React Context provides seamless dark/light mode toggles and multilingual dictionary access (`useLanguage()`). Because theme and language changes happen infrequently, context re-render overhead is negligible.

### B. TanStack React Query for Consent Polling
In `src/modules/doctor/components/PatientLookup.tsx`, TanStack React Query is configured with stale-while-revalidate intervals to check whether a patient has approved a pending consent request in the background, updating the UI smoothly without full-page reloads.

### C. URL State via Next.js `searchParams`
In `src/app/dashboard/patient/records/page.tsx`, record filtering (by type, institution, and date) is intentionally mirrored into URL query parameters:
```tsx
// URL: /dashboard/patient/records?type=DiagnosticReport&facility=AIIMS
```
- **Benefits**: Shareable URLs, native browser back/forward navigation, and seamless bookmarking without losing filter context.
