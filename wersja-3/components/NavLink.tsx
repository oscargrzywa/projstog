"use client";

/** Link nawigacji z oznaczeniem aktywnej podstrony. */

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

export function NavLink({
  href,
  label,
  segment,
  variant = "bar",
}: {
  href: string;
  label: string;
  /** Wewnętrzny segment (nazwa folderu), np. "oferta". */
  segment: string;
  variant?: "bar" | "overlay";
}) {
  const active = useSelectedLayoutSegment() === segment;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={variant === "overlay" ? "menu-link tall" : "nav-link"}
    >
      {label}
    </Link>
  );
}
