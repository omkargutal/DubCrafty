"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./AppShell.module.css";

const ITEMS = [{ href: "/projects", label: "My projects" }];

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Main" className={styles.nav}>
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={pathname?.startsWith(item.href) ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function CurrentPageNav() {
  return <NavLinks pathname={usePathname()} />;
}

/**
 * Top navigation. M3 has one destination; Dashboard, Models and Docs are added by their milestones.
 * The current page is only known at runtime, so the links render first (same layout) and the highlight follows.
 */
export function MainNav() {
  return (
    <Suspense fallback={<NavLinks pathname={null} />}>
      <CurrentPageNav />
    </Suspense>
  );
}
