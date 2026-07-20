/**
 * lib/blog.ts — Devs by Thoth blog posts
 * © 2025 Thoth Of Codes. All rights reserved.
 *
 * Static-first: posts are versioned with the codebase and deploy
 * automatically on every push. To publish a new post, add an entry
 * to BLOG_POSTS, set featured: true to surface it on the homepage,
 * and push. No database, no CMS, no extra deployment step.
 *
 * The body field uses a simple markdown-ish format supported by the
 * inline BlogBody renderer in app/blog/[slug]/page.tsx:
 *   ## heading      → <h2>
 *   ### heading     → <h3>
 *   `inline code`   → <code>
 *   ```...```       → <pre><code>
 *   blank line      → paragraph break
 *   - item          → bullet point
 */

export type BlogPost = {
  slug: string;
  title: string;
  tagline: string;
  category: string;
  publishedAt: string;
  readingMinutes: number;
  body: string;
  tags: string[];
  featured: boolean;
};

export const BLOG_POSTS: BlogPost[] = [

  /* ─── 1. Flagship positioning piece ─────────────────────────────────── */
  {
    slug: "writing-software-that-works-in-africa",
    title: "Writing software that works in Africa",
    tagline:
      "M-Pesa is not Stripe. USSD is not a fallback. Data residency is an architecture decision. Here is what building for East African users actually requires.",
    category: "Engineering",
    publishedAt: "2025-07-01",
    readingMinutes: 11,
    featured: true,
    tags: ["M-Pesa", "USSD", "DPA 2019", "Africa's Talking", "Kenya"],
    body: `
When I tell people what I build, the technical stack sounds familiar: Node.js, MongoDB, TypeScript. What they don't expect is the next sentence: "with M-Pesa payment rails, USSD fallback for feature phones, and Kenya Data Protection Act 2019 compliance baked into the schema."

The stack is global. The constraints are specific.

This post is about what those constraints are, why they matter, and why building under them produces software that's more resilient than software built without them.

## The payment problem nobody tells you about

M-Pesa is not "Stripe but for Kenya." This comparison sounds useful and is misleading in exactly the ways that will cost you two sprints of rework.

Stripe charges a card. The user enters numbers, presses submit, Stripe calls your webhook, done. The user experience is: wait three seconds, see a confirmation.

M-Pesa STK Push sends a PIN prompt to the user's phone. The user receives a push notification, opens their M-Pesa app (or a native modal on newer devices), enters their PIN, and only then does a payment event flow back to your callback URL. The user experience is: wait for a notification, switch apps, enter PIN, switch back.

These are different interaction flows, not equivalent ones with different logos. The implications:

**Your callback URL must be live from day one.** Not "we'll deploy before launch." Day one of integration. M-Pesa validates it synchronously on the first API call, and localhost is not an address Safaricom can reach. You need ngrok, a deployed Railway instance, or a VPS — before you write a single line of business logic.

**Timeout ≠ failure.** A \`timeout\` response from the Daraja API means Safaricom did not get a response from the user's phone within 30 seconds — not that the payment was declined. The user may still pay. If your code treats timeout as a failed transaction and immediately marks it cancelled, you will receive payment confirmations for "cancelled" orders. This is the single most common M-Pesa integration bug, and it bites people in production with real money.

**Amounts are integers in Kenyan shillings.** No floats. No cents. If your internal model stores monetary amounts as floating-point, convert before the Daraja call. \`1500\` not \`1500.00\`, not \`1499.99\` from floating-point arithmetic.

These aren't edge cases. They're the first three things that go wrong.

## The USSD user is not an edge case

USSD — the \*143# menu system that runs on every phone including 2007 Nokia handsets — is commonly described as a "fallback channel for low-end users." This framing is wrong and will lead you to deprioritize something that shouldn't be.

In East Africa, USSD is a primary channel. Not a fallback. Not an accessibility accommodation. The primary channel for a portion of your users that varies by product and demographic but is never zero.

What this means architecturally: any flow that matters — emergency response, loan application, health status check, payment confirmation — should have a USSD implementation. Africa's Talking's USSD API handles the session model: user dials, your server receives a POST with the session state and the user's input, you return a text menu with a \`CON\` (continue) or \`END\` prefix.

The constraint that makes USSD design harder than app design: every screen is 182 characters maximum. This is not a limitation you design around — it's a constraint you design *to*. The flows it produces are often cleaner than the equivalent app UI, because ambiguity is expensive in 182 characters.

## Data residency is an architectural decision, not a compliance checkbox

Kenya's Data Protection Act 2019 restricts cross-border transfer of personal data to countries without an adequacy finding, or without explicit user consent to the transfer. This applies to any personal data about Kenyan residents — name, email, phone number, ID number, and any combination of data that identifies a person when combined.

The practical consequence: if your database is on AWS us-east-1, you are likely processing Kenyan personal data outside Kenya without either an adequacy finding or user consent. This is the default state for most developer projects that use the cheapest or most familiar cloud region.

The fix isn't a consent banner (though you need one of those too). The fix is choosing your infrastructure region before you write your data model, not after. AWS eu-west-1 (Ireland) has an EU adequacy decision from Kenya's Data Commissioner. An African AWS/GCP/Azure region works. A Kenyan-sovereign provider works. Retrofitting data residency is expensive. Designing for it from day one is a schema decision and a deployment region selection.

## The constraint-first argument

Here's what building under these constraints produces: more resilient software. Not because constraints are intrinsically valuable, but because these specific constraints force engineering decisions that generalise well.

Designing for USSD forces you to think about session state and idempotency, because USSD sessions drop and reconnect. That thinking carries over into your API design and you end up with a more robust API. Designing for M-Pesa callbacks forces you to think about asynchronous payment confirmation and what happens when your server never receives a callback at all. That thinking produces better payment reconciliation logic. Designing for Kenya DPA 2019 forces data minimisation and the erasure path from day one. That thinking produces a cleaner data model.

The developers who have built seriously for African constraints produce better software than developers who haven't, when they turn to build for any other market. The constraints are the training.
    `.trim(),
  },

  /* ─── 2. Process / methodology piece ────────────────────────────────── */
  {
    slug: "building-with-an-ai-agent-i-directed",
    title: "I built this portfolio with an AI agent I directed, not one that wrote itself",
    tagline:
      "What spec-driven agentic development actually looks like when applied to a real project — what I specified, what the agent produced, and what I caught in review.",
    category: "Process",
    publishedAt: "2025-06-15",
    readingMinutes: 9,
    featured: false,
    tags: ["Qoder", "Agentic AI", "Process", "Spec-driven", "Qwen3-Coder"],
    body: `
The tagline on the homepage says "built with an agent I directed, not one that wrote itself." People ask what that distinction actually means. This is the answer.

## The claim that needs unpacking

"AI wrote my code" is a claim that ranges from meaningful to almost meaningless depending on what actually happened. At one end: a developer wrote careful specifications, reviewed every diff against them, caught the edge cases the agent missed, and made every architectural decision. At the other end: a developer typed "build me a portfolio site" and accepted whatever came out.

Both produce a site. They produce different sites, and they represent different skills.

What I built here is closer to the first. The specific tool is Qoder — Alibaba's agentic coding platform, powered by Qwen3-Coder — but the approach applies to any capable agentic system. The approach is: write a spec, run the agent, review the diff.

## What a spec actually looks like

Before any significant build, I write a Quest spec. Here's the one for the authentication system:

\`\`\`
## Quest: Gatekeeper
Goal: Credentials + mandatory TOTP 2FA for /admin. Single admin account.

Context: Auth.js v5 (beta). No public sign-up. Admin panel for managing
leads and service requests. Next.js App Router.

Acceptance criteria:
- Signing in without 2FA enrolled redirects to /admin/setup-2fa
  and blocks all other /admin routes
- Lost-device recovery via backup codes (bcrypt-hashed, one-use,
  regenerate invalidates all previous)
- Middleware (proxy.ts) enforces the gate, not page-level checks

Files in scope: lib/auth.ts, app/admin/*, app/api/admin/totp/*
Out of scope: OAuth, magic links, multiple users, role hierarchies

Done when: lint clean, typecheck passes, diff reviewed manually
\`\`\`

The spec does two things that prompting alone doesn't. First, it forces me to think through the acceptance criteria before any code exists — which catches design problems early, when they're cheap. Second, it gives the agent a bounded scope. The "out of scope" section is not documentation. It is a real constraint. The agent did not try to add OAuth.

## What the agent produces and what it doesn't

The Gatekeeper Quest produced: Auth.js v5 integration with the Credentials provider, the TOTP enrollment flow with QR code generation, bcrypt-hashed backup codes with one-use semantics, and the middleware that gates all \`/admin\` routes.

What it didn't produce: anything I hadn't specified. The agent is spec-following, not speculative.

What I produced: the spec, the review, the decision to use middleware rather than page-level checks, and the catch that the initial rate-limiter implementation wouldn't hold across multiple Vercel serverless instances. The agent wrote correct code for a single-process Node.js server. The deployment target is Vercel — a serverless platform where multiple function instances run in parallel and don't share memory. A rate limiter that counts in-process doesn't hold a hard limit across instances. Technically correct, wrong for the context.

Catching that requires understanding both what the code does and where it runs. The agent doesn't have that context by default. The spec can give it some — "rate limiter must work across serverless instances" — but only if you know to include it, which requires understanding the problem.

## The review discipline is the job

Every Quest diff went through a fixed review process before merging: green CI plus a manual diff read. For auth-related diffs, I required my own approval — not just a CI pass.

This caught real issues beyond the rate-limiter gap. One early diff generated a contact form that stored submitted data client-side before posting to the API — fine for UX, but would have meant data loss if the post failed silently. Caught in review, fixed before it shipped.

The review process is not optional overhead. It is the actual job. The agent accelerates the production of code; it does not replace the judgment about whether that code is correct for the context.

## The honest assessment

What this workflow actually accelerates: the production of correct, well-structured code that matches a clear specification. What it doesn't accelerate: knowing what to specify. The spec for Gatekeeper took forty minutes to write because I already had a clear mental model of what a single-admin TOTP-gated panel should look like. If I hadn't, the spec would have been vague, and the output would have been vague.

The correct framing: this workflow compresses implementation time for problems you understand well. It is not a shortcut for problems you don't.
    `.trim(),
  },

  /* ─── 3. Tactical engineering deep-dive ─────────────────────────────── */
  {
    slug: "mpesa-daraja-production-decisions",
    title: "Six M-Pesa Daraja decisions that break in production",
    tagline:
      "The Daraja API is well-documented. The documentation does not tell you where it hurts. Six decisions, in the order you will encounter them, that commonly fail once real money is involved.",
    category: "Engineering",
    publishedAt: "2025-05-01",
    readingMinutes: 8,
    featured: false,
    tags: ["M-Pesa", "Kenya", "Payments", "Daraja", "Node.js"],
    body: `
Building a working M-Pesa integration locally is straightforward. Building one that holds up in production, handles edge cases correctly, and doesn't cause customer service incidents is a different problem.

Here are six decisions, in the order you'll encounter them, that commonly go wrong.

## 1. Your callback URL must be live before you write business logic

Safaricom validates your callback URL when you register it, and again on every API call. Localhost is not a valid URL from Safaricom's perspective. Your callback handler needs to be publicly accessible over HTTPS before you can test a single payment flow.

The correct development setup: a deployed staging server, or a tunnelling tool like ngrok. Set this up before you write the STK Push handler, not when you wonder why your test calls are timing out.

One more thing: your callback URL must return a 200 response on Safaricom's validation request. Add a GET handler to the callback endpoint that returns 200 immediately, separate from your POST handler that processes actual payment confirmations.

## 2. Timeout is not failure

A timeout response from the STK Push API means Safaricom sent the PIN prompt to the user's phone and didn't receive a response within 30 seconds. The user may still pay — they may have been in a low-signal area, or their phone was slow, or they dismissed the notification and will re-initiate manually.

If your code treats timeout as a cancelled transaction and moves on, you will receive payment confirmation callbacks for orders you've already marked cancelled. The customer paid; your system says they didn't. This is the M-Pesa integration bug that causes the most customer service incidents.

The correct model: on timeout, mark the transaction as \`pending_confirmation\`, not \`failed\`. Only move to \`failed\` after explicit confirmation that no payment was received.

## 3. STK Push vs C2B vs B2C — know which flow you need

**STK Push:** You initiate, Safaricom sends a PIN prompt to the customer's phone. Use this for e-commerce checkout where the customer is present and active.

**C2B (Customer to Business):** The customer initiates by sending money to your paybill or till number via their phone's M-Pesa menu. Use this for walk-in payments and manual transfers.

**B2C (Business to Customer):** You initiate a payout to a customer's phone number. Use this for payouts, refunds, marketplace seller disbursements.

These are not interchangeable. Most web applications want STK Push. Picking the wrong one means rearchitecting the payment flow after you've already wired it into your UI.

## 4. Amounts must be integers

The Daraja API accepts payment amounts as integers representing Kenyan shillings. No decimal places. No floats.

This is straightforward until your internal pricing model uses floats — very common with discounts or pro-rata calculations — and you pass the result directly to the API. \`1499.9999999\` from floating-point arithmetic is not \`1500\`, and Daraja will reject it.

The fix: \`Math.round(amountKes)\` before the Daraja call. The rounding decision (floor, ceil, or round) is a business decision. Make it explicitly and document it.

## 5. Sandbox and production credentials are completely separate

The consumer key, consumer secret, and business shortcode are different between sandbox and production. The base URLs are different. The OAuth token endpoints are different.

It is easy to build against sandbox, verify it works, deploy, and forget to rotate credentials in production. The symptom is 400 errors that look like auth failures, which sends you down the wrong debugging path.

The correct setup: two explicit sets of environment variables (\`MPESA_CONSUMER_KEY_SANDBOX\`, \`MPESA_CONSUMER_KEY_PRODUCTION\`) and a single env-based switch that selects the right set. Never interpolate sandbox credentials into production, even temporarily.

## 6. Build idempotency into the callback handler from day one

Safaricom's documentation states that callback notifications may be sent more than once. In practice this is rare but not impossible. If your callback handler processes a payment confirmation and creates an order, and the same callback arrives twice, you will create two orders for one payment.

The fix is straightforward: before processing a callback, check whether the \`CheckoutRequestID\` (the unique identifier Safaricom assigns to each STK Push request) already exists in your transaction records. If it does, return 200 immediately without processing. This idempotency pattern belongs in the callback handler from day one, not added after your first duplicate order incident.
    `.trim(),
  },

  /* ─── 4. Security / cryptography authority piece ─────────────────────── */
  {
    slug: "post-quantum-cryptography-nodejs",
    title: "What happens to your encrypted data when quantum computers arrive",
    tagline:
      "The threat is not hypothetical — it is happening right now. A practical explanation of post-quantum cryptography, the Kyber-1024 hybrid, and when you need to care.",
    category: "Security",
    publishedAt: "2025-03-15",
    readingMinutes: 12,
    featured: false,
    tags: ["Cryptography", "Post-Quantum", "Node.js", "Kyber-1024", "Security"],
    body: `
This is not a post about when quantum computers will arrive. That question has a range of estimates from "five years" to "never for the relevant threat model," and the experts disagree. This is a post about a threat that exists today, regardless of when quantum compute matures: harvest now, decrypt later.

## The threat that already exists

Governments and well-resourced adversaries collect encrypted network traffic. They do this now, with classical computers, storing the ciphertext. Their expectation: when a capable quantum computer exists, Shor's algorithm runs against the key exchange and the historical traffic is decrypted.

The window for this attack is any communication that was encrypted with a classical key exchange (X25519, ECDH, RSA) and that needs to remain private for longer than the time until a capable quantum computer exists. For communications that only need to be private for 48 hours, this is not your problem. For communications that might be sensitive for 10 or 20 years — legal records, medical data, sensitive business negotiations — this is already your problem.

## What post-quantum actually means

NIST finalised its post-quantum cryptography standards in 2024. The relevant one for key exchange is ML-KEM — also known as CRYSTALS-Kyber — a Key Encapsulation Mechanism based on the hardness of the Learning With Errors problem. Unlike ECDH, Kyber's security does not depend on the discrete logarithm problem, which Shor's algorithm solves efficiently.

Kyber-1024 is the highest security level: NIST Level 5, targeting security equivalent to AES-256 against both classical and quantum attack.

## Why hybrid, not pure post-quantum

A pure Kyber deployment trades the classical security of X25519 for post-quantum security of Kyber. If there's an as-yet-unknown attack on Kyber's lattice structure — a real concern for any new primitive — you've traded a known strong guarantee for an unknown one.

The hybrid approach combines both: run X25519 and Kyber-1024 in parallel, combine the shared secrets via HKDF, and use the result as the session key. An attacker needs to break both simultaneously. This is strictly harder than breaking either alone.

This is the approach in UV (UltraViolet), the zero-trust communications platform I built. The key exchange extends X3DH with a parallel Kyber-1024 encapsulation:

\`\`\`
const x25519Shared = x25519.sharedSecret(
  ephemeralPrivate,
  recipientIdentityPublic
);

const { ciphertext, sharedSecret: kyberShared } =
  kyber1024.encapsulate(recipientKyberPublicKey);

// Hybrid: both must be broken to break the session
const sessionKey = hkdf(
  sha512,
  concat(x25519Shared, kyberShared),
  salt,
  info,
  32
);
\`\`\`

The Kyber ciphertext travels alongside the classical ephemeral public key in the initial handshake. The recipient decapsulates to recover the Kyber shared secret and performs the same HKDF derivation to arrive at an identical session key.

## The test strategy

Every cryptographic primitive in UV has its own test file with cross-compatibility checks: generate a key pair, encapsulate, decapsulate, verify the shared secrets match. For the hybrid, there's an additional test that verifies that a corrupted Kyber ciphertext produces a different decapsulated secret, preventing the HKDF from arriving at the same session key.

This sounds obvious but it's worth testing explicitly: the failure mode for a KEM with a corrupted ciphertext should be "different secret" (silent failure, session setup fails) not "error thrown" (observable failure, timing attack). Kyber's spec requires the former, but testing it confirms your implementation actually delivers it.

## What this doesn't solve

Post-quantum key exchange addresses one attack vector: the key exchange itself. It doesn't protect against a compromised endpoint. It doesn't protect against metadata analysis — who communicated with whom, when, and how often — even if the content is perfectly encrypted. It doesn't protect against weak implementations of the symmetric cipher protecting the data after key exchange.

The 148 tests in UV's test suite cover the full stack: the primitives individually, the hybrid key exchange, the Double Ratchet message encryption, and the six-stage Channel Integrity Check protocol that validates channel properties independently of encryption. Quantum resistance is one layer in a defence-in-depth architecture, not a complete solution.

## When you should care

If you're building a messaging system where messages need to remain private for more than a few years: now. If you're building a system that stores encrypted sensitive data (health records, legal documents, financial records): now. If you're building consumer web authentication that doesn't persist beyond a session: the threat model probably doesn't apply.

The cost of adding Kyber-1024 to an existing X25519 implementation is modest — it's additive, not a replacement. The cost of retrofitting quantum resistance into a deployed protocol that has accumulated historical traffic is very high. Get it right at design time.
    `.trim(),
  },

  /* ─── 5. Kenya DPA 2019 compliance guide ─────────────────────────────── */
  {
    slug: "kenya-dpa-2019-for-developers",
    title: "Kenya DPA 2019 for developers: what the Act actually requires you to build",
    tagline:
      "A developer's reading of the Data Protection Act 2019 — the three requirements with real architectural teeth, and what they mean for your schema, your infrastructure, and your API.",
    category: "Compliance",
    publishedAt: "2025-02-01",
    readingMinutes: 8,
    featured: false,
    tags: ["DPA 2019", "Kenya", "Compliance", "Data Residency", "Privacy"],
    body: `
The Kenya Data Protection Act 2019 (DPA 2019) has been in force since 2021, but most software developers in Kenya treat it as a legal concern rather than a technical one. That's a mistake — several of its requirements have direct architectural implications that are much cheaper to get right at design time than to retrofit.

This isn't legal advice. It's a developer's reading of the technical requirements, informed by implementing DPA 2019 compliance across multiple projects including Amani Guard and Digi-Campaign 254.

## The three requirements with real architectural teeth

### 1. Data residency is implicit, not explicit

The DPA 2019 restricts cross-border transfer of personal data without either the subject's explicit consent or a finding of adequacy by the Data Commissioner. This doesn't say "your servers must be in Kenya" — but if your database is on AWS us-east-1 and you're processing personal data about Kenyan residents without explicit consent to a US transfer, you're likely in breach.

The practical implication: if you're building for Kenyan personal data — which includes anything that can identify a person (name, email, phone number, ID number) — your default architecture should be a Kenyan-sovereign cloud provider or at minimum an African AWS/GCP/Azure region. Not "we'll add a consent banner later."

### 2. Sensitive personal data has a higher bar

The DPA 2019 defines a category of sensitive personal data that includes race, health, biometric, genetic, sexual orientation, and economic data, and gives it a higher protection standard requiring explicit (not just implied) consent for collection and processing.

For Amani Guard — which collects data about GBV survivors — this means every field in the data model was evaluated against this category list before a line of code was written. Health data, location data, and data that could reveal sexual orientation all require explicit consent at the point of collection, stored with a timestamp and mechanism record. This isn't a checkbox — it's a schema decision.

### 3. Data subject rights must be technically implementable

The right to access, correct, and erase personal data isn't just a policy — it has to be technically possible. A system where personal data is scattered across unindexed free-text fields or baked into non-reversible aggregates is legally non-compliant regardless of what the privacy policy says.

This means: index your personal data fields, build soft-delete before hard-delete, and design the erasure path before you design the ingestion path. The erasure path is always harder to add than to plan for.

## What to actually do

**At design time:**
- Identify every field that could identify a person. Not just the obvious ones — also combinations that identify when combined (date of birth + county + profession can identify someone even without a name).
- Classify each against the sensitive categories list. If it's sensitive, the consent flow needs to be explicit and the storage needs to be auditable.
- Choose an infrastructure region before you write any data model code. Retrofitting is expensive.

**In your schema:**
- Add \`consentGivenAt\` and \`consentMechanism\` fields alongside any sensitive data collection.
- Build a \`deletedAt\` soft-delete pattern before building any report or analytics that queries on deletion status.

**In your audit trail:**
- Log data access, not just writes. The DPA gives subjects the right to know who accessed their data, which is only satisfiable if you logged it.

## The honest summary

DPA 2019 compliance adds real work. The data residency requirement means you may not be able to use the cheapest or most familiar cloud provider. The sensitive data requirements add schema complexity. The data subject rights add surface area to your API.

But the technical requirements are knowable, designable-for, and much cheaper to get right the first time than to retrofit. Build for them from day one.
    `.trim(),
  },

];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export const FEATURED_BLOG_POSTS = BLOG_POSTS.filter((p) => p.featured);