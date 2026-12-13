import Link from "next/link";
import { requireOfficer } from "@/lib/server/auth";
import { signOut } from "./actions";
import { NavLinks } from "./nav-links";

export const dynamic = "force-dynamic";


export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { email } = await requireOfficer();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Mobile: a compact top bar with horizontally scrolling nav. */}
      <header className="border-b border-line bg-well lg:hidden">
        <div className="flex items-center justify-between px-5 py-3">
          <Link href="/dashboard" className="text-sm font-semibold tracking-tight">
            StartupBridge
          </Link>
          <form action={signOut}>
            <button className="text-xs text-ink-secondary underline-offset-2 hover:text-ink hover:underline">
              Sign out
            </button>
          </form>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2">
          <NavLinks layout="bar" />
        </nav>
      </header>

      {/* Desktop: the persistent sidebar. */}
      <aside className="hidden w-56 shrink-0 border-r border-line bg-well lg:block">
        <div className="sticky top-0 flex h-screen flex-col p-5">
          <Link href="/dashboard" className="text-sm font-semibold tracking-tight">
            StartupBridge
          </Link>
          <p className="mt-0.5 text-xs uppercase tracking-wider text-ink-faint">
            Internal
          </p>
          <nav className="-mx-2.5 mt-8 space-y-0.5">
            <NavLinks layout="rail" />
          </nav>
          <div className="mt-auto space-y-2 border-t border-line pt-4">
            <p className="truncate text-xs text-ink-faint" title={email}>
              {email}
            </p>
            <div className="flex items-center gap-3">
              <Link href="/" className="text-xs text-ink-secondary hover:text-ink">
                Public site
              </Link>
              <Link href="/status" className="text-xs text-ink-secondary hover:text-ink">
                Status
              </Link>
              <form action={signOut}>
                <button className="text-xs text-ink-secondary underline-offset-2 hover:text-ink hover:underline">
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
