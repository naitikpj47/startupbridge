"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/dashboard", label: "Ask" },
  { href: "/dashboard/problems", label: "Past asks" },
  { href: "/dashboard/queue", label: "Review queue" },
  { href: "/dashboard/startups", label: "Startups" },
  { href: "/dashboard/config", label: "Scoring config" },
  { href: "/dashboard/import", label: "CSV import" },
];

/** "/dashboard" is only current on itself; the others own their subtree. */
function isCurrent(pathname: string, href: string) {
  return href === "/dashboard"
    ? pathname === "/dashboard"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks({ layout }: { layout: "rail" | "bar" }) {
  const pathname = usePathname();
  return (
    <>
      {NAV.map((item) => {
        const current = isCurrent(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={
              layout === "rail"
                ? `block px-2.5 py-1.5 text-sm transition-colors duration-150 ${
                    current
                      ? "bg-surface font-medium text-ink"
                      : "text-ink-secondary hover:bg-surface/60 hover:text-ink"
                  }`
                : `shrink-0 whitespace-nowrap px-2.5 py-1 text-xs transition-colors duration-150 ${
                    current
                      ? "bg-surface font-medium text-ink"
                      : "text-ink-secondary hover:text-ink"
                  }`
            }
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}
