"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { href } from "@/lib/i18n";
import { useLang } from "./LangProvider";

type NavLink = { slug: string; name: string };

/** Category links that mark the page you're on with aria-current. */
export function NavLinks({ links, linkClass = "", saleClass }: { links: NavLink[]; linkClass?: string; saleClass: string }) {
  const pathname = usePathname();
  const { lang } = useLang();
  return links.map((l) => {
    const to = href(lang, `/shop/${l.slug}`);
    return (
      <Link
        key={l.slug}
        href={to}
        aria-current={pathname === to ? "page" : undefined}
        className={`${linkClass} ${l.slug === "sale" ? saleClass : ""}`.trim() || undefined}
      >
        {l.name}
      </Link>
    );
  });
}
