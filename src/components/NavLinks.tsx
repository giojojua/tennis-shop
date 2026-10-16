"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLink = { slug: string; name: string };

/** Category links that mark the page you're on with aria-current. */
export function NavLinks({ links, linkClass = "", saleClass }: { links: NavLink[]; linkClass?: string; saleClass: string }) {
  const pathname = usePathname();
  return links.map((l) => {
    const href = `/shop/${l.slug}`;
    return (
      <Link
        key={l.slug}
        href={href}
        aria-current={pathname === href ? "page" : undefined}
        className={`${linkClass} ${l.slug === "sale" ? saleClass : ""}`.trim() || undefined}
      >
        {l.name}
      </Link>
    );
  });
}
