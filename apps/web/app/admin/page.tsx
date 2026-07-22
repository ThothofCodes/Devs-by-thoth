import Link from "next/link";

/**
 * Deliberately minimal — Case Study and Blog managers land with Keeper
 * of the Archive (see .qoder/specs/02-keeper-of-the-archive.md), which
 * depends on Hall of Records' data models and hasn't been built yet.
 * This dashboard only links to what actually exists today.
 */
export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-papyrus">Dashboard</h1>
      <p className="mt-2 text-sm text-papyrus-dim">
        Manage services, blog posts, shop products, and transactions.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/admin/service-requests"
          className="rounded-lg border border-papyrus-dim/20 p-6 transition-colors hover:border-gold-bright/60"
        >
          <h2 className="font-display text-lg font-bold text-papyrus">
            Service requests
          </h2>
          <p className="mt-2 text-sm text-papyrus-dim">
            Registration and design requests submitted through /services.
          </p>
        </Link>
        <Link
          href="/admin/transactions"
          className="rounded-lg border border-papyrus-dim/20 p-6 transition-colors hover:border-gold-bright/60"
        >
          <h2 className="font-display text-lg font-bold text-papyrus">
            Transactions
          </h2>
          <p className="mt-2 text-sm text-papyrus-dim">
            M-Pesa payment confirmations and transaction history.
          </p>
        </Link>
        <Link
          href="/admin/services"
          className="rounded-lg border border-papyrus-dim/20 p-6 transition-colors hover:border-gold-bright/60"
        >
          <h2 className="font-display text-lg font-bold text-papyrus">
            Services
          </h2>
          <p className="mt-2 text-sm text-papyrus-dim">
            Add and manage the services catalog.
          </p>
        </Link>
        <Link
          href="/admin/commodities"
          className="rounded-lg border border-papyrus-dim/20 p-6 transition-colors hover:border-gold-bright/60"
        >
          <h2 className="font-display text-lg font-bold text-papyrus">
            Shop Products
          </h2>
          <p className="mt-2 text-sm text-papyrus-dim">
            Add and manage digital products for <span className="underline">/shop</span>.
          </p>
        </Link>
        <Link
          href="/admin/blog"
          className="rounded-lg border border-papyrus-dim/20 p-6 transition-colors hover:border-gold-bright/60"
        >
          <h2 className="font-display text-lg font-bold text-papyrus">
            Blog
          </h2>
          <p className="mt-2 text-sm text-papyrus-dim">
            Write and publish blog posts for <span className="underline">/blog</span>.
          </p>
        </Link>
        <Link
          href="/admin/settings/security"
          className="rounded-lg border border-papyrus-dim/20 p-6 transition-colors hover:border-gold-bright/60"
        >
          <h2 className="font-display text-lg font-bold text-papyrus">Security</h2>
          <p className="mt-2 text-sm text-papyrus-dim">
            Authentication status and session settings.
          </p>
        </Link>
      </div>
    </div>
  );
}
