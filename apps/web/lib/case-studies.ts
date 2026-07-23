/**
 * lib/case-studies.ts — Devs by Thoth work catalog
 * © 2025 Thoth Of Codes. All rights reserved.
 *
 * Drop this file into apps/web/lib/case-studies.ts to replace the existing one.
 * All details below are accurate to the project record — version numbers,
 * test counts, security findings, and architectural decisions are real.
 *
 * Status key:
 *   production  — live, actively maintained
 *   delivered   — completed and delivered to spec, not ongoing
 *   active-dev  — in active development
 *   blueprint   — fully documented/designed, build phase not yet started
 */

export type CaseStudyStatus =
  | "production"
  | "delivered"
  | "active-dev"
  | "blueprint";

export type CaseStudyTag =
  | "Next.js" | "Node.js" | "React Native" | "Python" | "TypeScript"
  | "MongoDB" | "MongoDB CSFLE" | "M-Pesa" | "Socket.IO" | "Redis"
  | "Redis GEO" | "Africa's Talking" | "Fastify" | "Express.js"
  | "Cryptography" | "Post-Quantum" | "Kyber-1024" | "Ed25519" | "X25519"
  | "Double Ratchet" | "X3DH" | "AI/ML" | "VS Code" | "Ollama"
  | "USSD" | "DPA 2019" | "Zod" | "Auth.js" | "Stripe" | "Jest"
  | "Vitest" | "Turborepo" | "GitHub Actions" | "ESP32" | "LoRaWAN"
  | "Atlas Scientific" | "Voice AI" | "Long-term Memory"
  | "OpenStreetMap" | "Nominatim" | "RBAC" | "TOTP" | "MERN"
  | "Tailwind" | "shadcn/ui" | "Qwen2.5-Coder" | "Python CLI"
  | "Franchise Bible" | "Manga" | "Novel" | "Anime";

export type CaseStudy = {
  slug: string;
  title: string;
  tagline: string;
  category: string;
  status: CaseStudyStatus;
  statusLabel: string;
  year: number;
  description: string;
  challenge: string;
  solution: string;
  outcome: string;
  tags: CaseStudyTag[];
  metrics: { label: string; value: string }[];
  featured: boolean;
  githubUrl?: string;
  liveUrl?: string;
  /** highlight specific findings worth calling out on the card */
  highlights?: string[];
};

export const CASE_STUDIES: CaseStudy[] = [

  /* ════════════════════════════════════════════════════════════════
     PRODUCTION — live, actively maintained
  ════════════════════════════════════════════════════════════════ */

  {
    slug: "digi-campaign-254",
    title: "Digi-Campaign 254",
    tagline:
      "Multi-tenant Political Campaign-as-a-Service for Kenya's 2027 election cycle.",
    category: "Platform / SaaS",
    status: "production",
    statusLabel: "v2.0 — production-ready",
    year: 2026,
    description:
      "A multi-tenant political campaign management platform purpose-built for Kenya's 2027 general election. Each candidate HQ is provisioned as an isolated tenant with its own war room, M-Pesa donation rails, voter USSD engagement layer, and team collaboration tools — all from a single hardened platform with constitutional compliance baked in at the data model level.",
    challenge:
      "Kenyan campaign technology in 2026 is either a WhatsApp broadcast group or a $50 k international SaaS tool that has never heard of M-Pesa. The gap is a self-serve, multi-tenant platform that integrates with Safaricom Daraja, handles high-throughput SMS via Africa's Talking, and is opinionated enough about security to survive an adversarial political environment.",
    solution:
      "Next.js 15 frontend with role-scoped dashboards per tenant. Node.js/Express API layer with strict RBAC where every route is tenant-aware by default. Dual MongoDB architecture: a shared operational database for cross-tenant reporting and isolated per-tenant databases for campaign data. M-Pesa Daraja STK Push for donations, Africa's Talking for USSD voter engagement and bulk SMS. Redis for real-time war-room state via Socket.IO. Constitutional compliance — DPA 2019, NCIC Act, ECFA, CMCA, and the Constitution of Kenya 2010 — built into every data model decision, not retrofitted. Full client service agreement.",
    outcome:
      "172 passing backend tests at v2.0. Security audit caught and patched two real vulnerabilities before any code shipped to a client: a hardcoded fallback encryption key that would have exposed all tenant secrets in a predictable way, and an unauthenticated referral enumeration endpoint that would have let anyone walk the full voter registration dataset. A critical CVE in Next.js 14.2.3 was also identified and patched during the audit phase.",
    tags: [
      "Next.js", "Node.js", "TypeScript", "MongoDB", "M-Pesa",
      "Redis", "Socket.IO", "Africa's Talking", "RBAC", "DPA 2019", "Zod",
    ],
    metrics: [
      { label: "Backend tests", value: "172" },
      { label: "Vulnerabilities patched", value: "2" },
      { label: "Compliance frameworks", value: "5" },
    ],
    highlights: [
      "Hardcoded encryption key fallback — caught in security audit, patched before v2.0",
      "Unauthenticated referral enumeration endpoint — patched before any client access",
      "CVE in Next.js 14.2.3 — identified and mitigated during audit phase",
    ],
    featured: true,
  },

  {
    slug: "ruai-tech-solutions-platform",
    title: "Ruai Tech Solutions Platform",
    tagline:
      "Internal operations platform for a six-department technology business in Ruai Town Centre, Nairobi.",
    category: "Business Platform",
    status: "production",
    statusLabel: "Phases 9–10 complete",
    year: 2026,
    description:
      "The operations backbone of Ruai Tech Solutions — a six-department technology business: Web Development, Cybersecurity, Internet Distribution, Hardware Repair, PlayStation Arena, and Government Admin Assistance. Each department has its own scoped dashboard, RBAC access model, and department-specific tooling, while SUPER_ADMIN has unconditional cross-department visibility.",
    challenge:
      "A single web application that correctly scopes what each of six departments can see and do — without SUPER_ADMIN accidentally getting locked out by overzealous department-level scope checks. A forensic audit in Phase 9 uncovered a RBAC logic gap (SUPER_ADMIN bypass was conditional on role-check ordering, not unconditional), a Socket.IO reconnect race condition silently dropping real-time updates, and a multer vulnerability in the file-upload pipeline.",
    solution:
      "MERN stack with 26 Mongoose models and strict department-scoped RBAC. SUPER_ADMIN bypass is now unconditional — the check runs first, before any department scope filter, and cannot be short-circuited. Socket.IO reconnect bug fixed at the JWT refresh boundary. M-Pesa Daraja sandbox/production switching controlled by a single environment flag. Specialist modules: hardware job tracker with Africa's Talking SMS notifications, PlayStation Arena prepaid session timer, WhatsApp notification abstraction layer, and Ruai Pulse — a real-time department activity beacon board. Security hardening pass included the multer CVE patch. GitHub Actions CI/CD pipeline enforces the 250-test suite on every push.",
    outcome:
      "250 passing tests across all six department modules. All three Phase 9 forensic audit findings resolved. RBAC hardened so SUPER_ADMIN bypass is unconditional. M-Pesa correctly switches rails between sandbox and production based on env. Platform actively used across all six departments.",
    tags: [
      "Node.js", "MongoDB", "TypeScript", "M-Pesa", "Socket.IO",
      "Africa's Talking", "RBAC", "GitHub Actions", "MERN",
    ],
    metrics: [
      { label: "Test suite", value: "250" },
      { label: "Departments", value: "6" },
      { label: "Mongoose models", value: "26" },
    ],
    highlights: [
      "RBAC audit: SUPER_ADMIN bypass was conditional on ordering — hardened to unconditional",
      "Socket.IO reconnect race condition silently dropped real-time updates — fixed",
      "multer vulnerability patched in the file-upload pipeline",
    ],
    featured: false,
  },

  /* ════════════════════════════════════════════════════════════════
     DELIVERED — completed and closed
  ════════════════════════════════════════════════════════════════ */

  {
    slug: "ultraviolet",
    title: "UV — UltraViolet",
    tagline:
      "Zero-trust E2E encrypted communications with a post-quantum hybrid key exchange and a proprietary six-stage Channel Integrity Check protocol.",
    category: "Security / Cryptography",
    status: "delivered",
    statusLabel: "Delivered — 148 tests",
    year: 2026,
    description:
      "A zero-trust end-to-end encrypted communications platform built as a Node.js monorepo. The cryptographic stack is designed to be secure against both classical and quantum attack: Ed25519 for signing, X25519 for classical Diffie-Hellman, and Kyber-1024 (NIST PQC Level 5) as the post-quantum Key Encapsulation Mechanism — combined in a hybrid that requires breaking both simultaneously to break a session. A proprietary six-stage Channel Integrity Check (CIC) protocol verifies channel properties independently of the encryption layer.",
    challenge:
      "Most E2E-encrypted chat implementations stop at X25519 — secure against classical attack, broken the moment Shor's algorithm runs on a capable quantum computer. The challenge is layering in post-quantum resilience without sacrificing the performance or developer experience of the Signal Protocol primitives the rest of the stack is built on. The secondary challenge: implementing a suite of subtle cryptographic primitives (Double Ratchet, X3DH, Kyber encapsulation) without introducing the class of bugs — encoding errors, nonce mismatches, non-deterministic session IDs — that break protocol-level security while unit tests pass.",
    solution:
      "Hybrid key agreement: X25519 and Kyber-1024 run in parallel, their shared secrets combined via HKDF into a single session key. Both classical and post-quantum components must be broken simultaneously to recover the key. Double Ratchet with dual-cipher construction for forward secrecy. X3DH extended with a Kyber-1024 encapsulation for asynchronous key establishment. Sealed sender to prevent traffic analysis. CIC protocol validates six independent channel properties. Three subtle bugs were discovered and fixed during implementation: a base58 encoding error that corrupted key serialisation, a nonce ordering mismatch that caused decryption failures on resumed sessions, and a session ID non-determinism bug that produced different IDs for the same logical session across participants.",
    outcome:
      "148 passing tests across the full protocol stack — primitives, hybrid key exchange, Double Ratchet, X3DH, CIC, and the transport layer. NIST PQC Level 5 KEM (Kyber-1024 hybrid). Three subtle protocol bugs caught and fixed, each of which would have been invisible to standard unit testing without dedicated cross-party protocol simulation tests.",
    tags: [
      "Node.js", "TypeScript", "Cryptography", "Post-Quantum",
      "Kyber-1024", "Ed25519", "X25519", "Double Ratchet", "X3DH", "Jest",
    ],
    metrics: [
      { label: "Test suite", value: "148" },
      { label: "CIC protocol stages", value: "6" },
      { label: "NIST PQC level", value: "L5 KEM" },
    ],
    highlights: [
      "Base58 encoding error — corrupted key serialisation, silent until cross-party test",
      "Nonce ordering mismatch — decryption failures on resumed sessions",
      "Session ID non-determinism — divergent IDs across participants for same session",
    ],
    featured: true,
  },

  {
    slug: "do4me",
    title: "DO4ME",
    tagline:
      "Kenya-first freelance marketplace with dual M-Pesa/Stripe escrow, milestone management, and real-time chat.",
    category: "Marketplace",
    status: "delivered",
    statusLabel: "Delivered — 77 tests",
    year: 2025,
    description:
      "A two-sided freelance marketplace where buyers post work, freelancers bid, and payment flows through a dual-rail escrow — M-Pesa STK Push for KES transactions, Stripe for USD — with funds held in escrow and released only on buyer confirmation of delivery. Real-time bid notifications and a buyer-freelancer chat layer run over Socket.IO. Milestone management and a structured dispute resolution flow handle the edge cases that break most freelance platforms.",
    challenge:
      "Building a two-sided marketplace that works for both KES and USD transactions without forcing Kenyan freelancers through an international card flow, and without forcing international buyers through a mobile-money flow they've never used. The escrow state machine needs to be trustworthy enough that neither party reads the terms — it has to be obviously correct from the UI alone.",
    solution:
      "MERN stack with TypeScript strict mode throughout. M-Pesa Daraja STK Push for the KES rail, Stripe for USD. Five-state escrow state machine: funded → in_progress → delivered → released (or disputed → arbitration). Socket.IO for real-time bid notifications and buyer-freelancer chat. Milestone system allows partial fund release on agreed checkpoint delivery. Dispute resolution flow with a structured evidence submission period before arbitration.",
    outcome:
      "77-test suite covering the escrow state machine, both payment rails, milestone state transitions, and dispute flow. Clean MERN architecture in TypeScript strict mode, documented well enough to hand to another developer without a codebase tour.",
    tags: [
      "Node.js", "MongoDB", "TypeScript", "M-Pesa", "Stripe",
      "Socket.IO", "MERN", "Jest",
    ],
    metrics: [
      { label: "Test suite", value: "77" },
      { label: "Payment rails", value: "2 (M-Pesa + Stripe)" },
      { label: "Escrow states", value: "5" },
    ],
    featured: false,
  },

  {
    slug: "ultron-ai",
    title: "Ultron AI",
    tagline:
      "VS Code extension for local LLM-assisted coding — CPU-only, privacy-first, no API key required.",
    category: "Developer Tools / AI",
    status: "delivered",
    statusLabel: "v1.3.0 — 86 tests",
    year: 2026,
    description:
      "A VS Code extension that pairs with Ollama running Qwen2.5-Coder-3B-Instruct Q4_K_M for private, local-only AI code assistance. No data leaves the machine, no cloud account required, no per-query cost. Built and calibrated specifically for CPU-only inference on the HP EliteDesk 705 G5 (AMD Ryzen 5 PRO 3600, 16 GB DDR4, RX 550 GCN 4.0) — ROCm GPU acceleration is not available on GCN 4.0, so AVX2 via the CPU is the inference path.",
    challenge:
      "Running a capable coding LLM on CPU-only hardware without GPU acceleration: choosing the right quantisation level (Q4_K_M is the sweet spot on 16 GB RAM at Ryzen 5 speeds), and a VS Code extension bug that caused every webview interaction to silently fail. VS Code's content security policy blocks inline scripts in webviews unless every `<script>` tag carries a nonce generated at render time. When the nonce is missing, no error appears in the console — buttons simply do nothing. This is the hardest class of bug to debug because the failure is total silence.",
    solution:
      "Ollama for model serving. Q4_K_M quantisation of Qwen2.5-Coder-3B-Instruct selected after benchmarking against Q5_K_M and Q8_0 on the target hardware — Q4_K_M gives acceptable inference speed (14–18 tokens/second on the Ryzen 5 PRO) without saturating all 16 GB RAM. CSP nonce implementation fixed: the extension now generates a cryptographically random nonce per webview render and injects it into both the CSP header and every `<script>` tag. Vitest suite covers the full extension lifecycle.",
    outcome:
      "v1.3.0 shipped with 86 passing Vitest tests. CSP nonce bug resolved — all webview interactivity functional. 14–18 tokens/second on the target CPU. A 556-line upgrade prompt document was produced documenting the full architecture, the nonce fix, and the recommended model configuration for the hardware profile.",
    tags: [
      "TypeScript", "Node.js", "VS Code", "Ollama",
      "Qwen2.5-Coder", "Vitest", "AI/ML",
    ],
    metrics: [
      { label: "Vitest tests", value: "86" },
      { label: "Version", value: "v1.3.0" },
      { label: "Inference speed", value: "14–18 tok/s" },
    ],
    highlights: [
      "CSP nonce bug: VS Code webview scripts silently blocked, no console error — root-caused and fixed",
      "Q4_K_M quantisation selected after benchmarking three quantisation levels on target hardware",
      "556-line upgrade document produced for full architecture knowledge transfer",
    ],
    featured: false,
  },

  /* ════════════════════════════════════════════════════════════════
     ACTIVE DEVELOPMENT
  ════════════════════════════════════════════════════════════════ */

  {
    slug: "amani-guard",
    title: "Amani Guard",
    tagline:
      "GBV emergency response platform for Kenya — four offline tiers, USSD on feature phones, and Kenya DPA 2019 compliance throughout.",
    category: "Social Impact / Mobile",
    status: "active-dev",
    statusLabel: "Blueprint v1.0 complete — build phase",
    year: 2026,
    description:
      "A Kenya-focused gender-based violence emergency response platform designed around a hard constraint: it must work when the survivor has no smartphone, no data connection, and no way to speak aloud. The four-tier offline fallback — HTTPS app → SMS → panic code → USSD *384# — ensures a survivor on a 2009 Nokia in a rural area with GPRS can still trigger a response. Survivor data is among the most sensitive data that exists; the platform has zero tolerance for leakage and is compliant with Kenya DPA 2019 at the schema level.",
    challenge:
      "Existing GBV reporting tools assume smartphones and stable internet. Kenya's survivor population skews toward feature phones and USSD. Any data collected about survivors must never leave Kenya-sovereign infrastructure — DPA 2019 sensitive personal data rules apply to health status, location, and information that could reveal sexual orientation. The dispatch system must continue to operate even if the primary server is unreachable.",
    solution:
      "React Native bare workflow for the smartphone app. Node.js microservices architecture with isolated survivor-data service. MongoDB with Client-Side Field Level Encryption (CSFLE) — survivor records are encrypted at the application layer before they reach the database server. Redis GEO for real-time responder tracking. Socket.IO event contracts for dispatch coordination. Africa's Talking for SMS (tier 2) and USSD *384# (tier 4). A dead-man's switch dispatch state machine: if the primary dispatch server does not send a heartbeat within a configurable window, secondary nodes automatically promote and assume dispatch responsibilities. OpenStreetMap/Nominatim replaces Google Maps across the stack — Google Maps routes geocoding queries to US servers, which violates the data residency requirement for location data.",
    outcome:
      "Full technical blueprint v1.0 (19 sections), Kenya DPA 2019 compliance checklist, and USSD flow specification complete. USSD flow designed to complete an emergency report in under 90 seconds on a feature phone. Data model reviewed against the DPA 2019 sensitive personal data category list. Build phase in progress.",
    tags: [
      "React Native", "Node.js", "TypeScript", "MongoDB CSFLE",
      "Redis GEO", "Socket.IO", "Africa's Talking", "USSD", "DPA 2019",
      "OpenStreetMap", "Nominatim",
    ],
    metrics: [
      { label: "Blueprint sections", value: "19" },
      { label: "Offline fallback tiers", value: "4" },
      { label: "Target USSD flow time", value: "<90s" },
    ],
    highlights: [
      "Dead-man's switch dispatch: secondary nodes auto-promote if primary heartbeat fails",
      "MongoDB CSFLE: survivor records encrypted at application layer before hitting DB",
      "Google Maps replaced with OSM/Nominatim — geocoding to US servers violates DPA 2019",
    ],
    featured: true,
  },

  {
    slug: "african-security-guild",
    title: "The African Security Guild",
    tagline:
      "An original African-themed multimedia franchise — novel, manga, anime — centred on African historical rehabilitation and pre-colonial knowledge systems.",
    category: "Creative IP / Franchise",
    status: "active-dev",
    statusLabel: "Book 1 complete — manga production",
    year: 2026,
    description:
      "The African Security Guild (ASG) is a historically grounded multimedia franchise spanning novel, manga, and anime formats. The world is built around African historical rehabilitation: reclaiming and fictionalising pre-colonial African knowledge systems, military traditions, and philosophical frameworks as the foundation of a speculative narrative. Book One: The Forgetting (approximately 75,000 words) is complete and edited. The manga production bible and format adaptation are in progress. Two Python CLI tools — ASG MangaCLI and ASG AnimeCLI — support the production pipeline.",
    challenge:
      "Building a franchise-grade intellectual property from scratch requires consistent world-building, production documentation, and tooling that keeps art direction coherent across three very different formats (prose, sequential art, animation). Most independent African speculative fiction is published without franchise infrastructure; building that infrastructure alongside the creative work is the unusual challenge here.",
    solution:
      "Full Franchise Bible establishing world canon, character profiles, power systems, historical grounding, and format-specific adaptation notes. Novel written and edited to commercial standard. Manga production bible adapting the novel's story arc to sequential art format with panel notation conventions and artist direction. ASG MangaCLI: a Python CLI tool for script-to-panel outline generation, continuity tracking, and chapter export. ASG AnimeCLI: a Python CLI tool for episode planning, scene list generation, and production timeline management.",
    outcome:
      "Approximately 75,000-word edited novel (Book One: The Forgetting) complete. Full Franchise Bible complete. Manga production bible complete. Both Python CLI tools functional. Manga adaptation in active production.",
    tags: [
      "Python CLI", "Franchise Bible", "Manga", "Novel", "Anime",
    ],
    metrics: [
      { label: "Novel length", value: "~75,000 words" },
      { label: "Format tracks", value: "3 (novel / manga / anime)" },
      { label: "Production CLI tools", value: "2" },
    ],
    featured: false,
  },

  /* ════════════════════════════════════════════════════════════════
     BLUEPRINT — fully documented, build phase not yet started
  ════════════════════════════════════════════════════════════════ */

  {
    slug: "agrisense",
    title: "AgriSense",
    tagline:
      "Smart farming platform for smallholder East African farmers — soil intelligence, AI crop recommendations, and USSD delivery on feature phones.",
    category: "AgTech / AI",
    status: "blueprint",
    statusLabel: "Blueprint complete — seeking pilot partner",
    year: 2026,
    description:
      "A precision agriculture platform designed for the constraints of smallholder farming in East Africa — intermittent connectivity, affordable sensor hardware, and USSD as the delivery channel for millions of farmers who have never owned a smartphone. ESP32 microcontrollers with Atlas Scientific soil sensors (pH, NPK, moisture, temperature) feed readings over LoRaWAN to a Node.js ingestion service, which passes data to a Python ML layer that produces planting recommendations, irrigation schedules, and early pest/disease alerts. Africa's Talking delivers recommendations over USSD and SMS for feature-phone users; a React Native app serves farmers with smartphones.",
    challenge:
      "Most precision agriculture tools assume GPS-mapped fields, reliable internet, and expensive sensor hardware priced for commercial farming operations. Smallholder farming in East Africa needs recommendations that work with intermittent LoRa connectivity, sensors priced under $50 per node, and USSD as the fallback delivery channel.",
    solution:
      "Edge hardware: ESP32 microcontrollers with Atlas Scientific EZO sensor circuits for soil pH, NPK, dissolved oxygen, and temperature. LoRaWAN for long-range, low-power data transmission from field to gateway — LoRa covers 10+ km in open terrain, appropriate for rural deployments. Node.js ingestion service receives LoRa packets and writes to MongoDB time-series collections. Python ML service runs crop recommendation models on the time-series data and publishes alerts. Africa's Talking USSD/SMS for feature-phone delivery; React Native for smartphone users.",
    outcome:
      "Complete technical blueprint, hardware specification with component sourcing, ESP32/sensor wiring diagrams, and three professional documents: investor pitch deck (PPTX), hardware acquisition form (DOCX), and monetization/business plan (DOCX). Architecture validated against real smallholder farming constraints. Seeking pilot partner in Nairobi County for prototype hardware deployment.",
    tags: [
      "Node.js", "Python", "React Native", "Africa's Talking",
      "USSD", "ESP32", "LoRaWAN", "Atlas Scientific", "MongoDB", "AI/ML",
    ],
    metrics: [
      { label: "Sensor types", value: "4 (pH / NPK / moisture / temp)" },
      { label: "Investor documents", value: "3" },
      { label: "LoRa range", value: "10+ km open terrain" },
    ],
    featured: false,
  },

  {
    slug: "jarvis",
    title: "Jarvis",
    tagline:
      "A voice-first, ethically-governed personal AI assistant with long-term memory — local inference, no cloud dependency.",
    category: "Personal AI / Voice",
    status: "blueprint",
    statusLabel: "6-month roadmap complete",
    year: 2025,
    description:
      "A personal AI assistant built around three constraints: voice-first interaction (spoken input and output, no keyboard required for normal use), long-term memory (persistent recall of facts, preferences, and past conversations across sessions), and ethical governance (the assistant maintains a set of hard rules about what it will and will not do, not subject to override by user instruction). All inference runs locally — no query leaves the machine. Hardware is provisioned around a multi-GPU configuration for parallel model serving.",
    challenge:
      "Most personal AI assistant projects either rely on cloud APIs (privacy problem) or accept the inference speed of a single consumer GPU (capability problem). The ambitious original blueprint specified a configuration that would have required hardware not yet commercially available. The revised roadmap is grounded in available hardware and a six-month phased build schedule.",
    solution:
      "Phased roadmap over six months: voice I/O and basic task completion in phases 1–2, long-term memory integration in phases 3–4, ethical governance layer and multi-agent orchestration in phases 5–6. Hardware configuration evaluated: dual RTX 4090 (primary inference) + RTX 4070 (secondary inference / embedding) — three-GPU setup. ZimaCube Pro evaluated as a persistent orchestration node for ambient background processing. AMD RDNA 5 clarified as not yet commercially available at time of planning — removed from hardware spec. Local model serving via Ollama with model routing: large models on RTX 4090, embedding and classification on RTX 4070.",
    outcome:
      "Fully documented six-month phased roadmap. Hardware specification with sourcing estimates. Model routing architecture. Ethical governance framework with hard-rule taxonomy. Build phase pending hardware procurement.",
    tags: [
      "Voice AI", "Long-term Memory", "Python", "Node.js",
      "Ollama", "AI/ML",
    ],
    metrics: [
      { label: "Build phases", value: "6" },
      { label: "GPU configuration", value: "RTX 4090 × 2 + RTX 4070" },
      { label: "Inference", value: "Local — no cloud" },
    ],
    featured: false,
  },

];

/* ─── Helpers ──────────────────────────────────────────────────────── */

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((cs) => cs.slug === slug);
}

export function getCaseStudiesByStatus(status: CaseStudyStatus): CaseStudy[] {
  return CASE_STUDIES.filter((cs) => cs.status === status);
}

export const FEATURED_CASE_STUDIES = CASE_STUDIES.filter((cs) => cs.featured);

export const CASE_STUDY_STATS = {
  total: CASE_STUDIES.length,
  testsShipped: 172 + 148 + 77 + 250 + 86, // 733 across all delivered/production projects
  production: CASE_STUDIES.filter((cs) => cs.status === "production").length,
  delivered: CASE_STUDIES.filter((cs) => cs.status === "delivered").length,
  activeDev: CASE_STUDIES.filter((cs) => cs.status === "active-dev").length,
  blueprint: CASE_STUDIES.filter((cs) => cs.status === "blueprint").length,
} as const;
