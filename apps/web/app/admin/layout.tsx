import Link from "next/link";
import { AdminProviders } from "./providers";

/**
 * proxy.ts middleware gates access to everything under /admin
 * (redirecting to /admin/login if no session).
 * This layout provides the session/query context and a minimal shell
 * for pages that already know they're allowed to render.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminProviders>
      <div className="mx-auto max-w-5xl px-6 py-10">
        <nav className="mb-10 flex items-center gap-6 border-b border-papyrus-dim/15 pb-4 font-mono text-xs uppercase tracking-widest text-papyrus-dim">
          <Link href="/admin" className="hover:text-papyrus">
            Dashboard
          </Link>
          <Link href="/admin/service-requests" className="hover:text-papyrus">
            Service requests
          </Link>
          <Link href="/admin/services" className="hover:text-papyrus">
            Services
          </Link>
          <Link href="/admin/commodities" className="hover:text-papyrus">
            Shop Products
          </Link>
          <Link href="/admin/blog" className="hover:text-papyrus">
            Blog
          </Link>
          <Link href="/admin/transactions" className="hover:text-papyrus">
            Transactions
          </Link>
          <Link href="/admin/settings/security" className="hover:text-papyrus">
            Security
          </Link>
        </nav>
        {children}
      </div>
    </AdminProviders>
  );
}
