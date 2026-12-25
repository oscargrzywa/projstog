/**
 * Dane realizacji: branża, miejscowość, technologie, adres.
 * Server Component — czysty tekst obok opisu projektu.
 */

import type { ReactNode } from "react";

export function CaseFacts({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid content-start gap-6 sm:grid-cols-2 lg:grid-cols-1">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-sm text-ink-70">{item.label}</dt>
          <dd className="mt-1">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
