/**
 * Numer telefonu, który po najechaniu „wybiera się" sam: cyfry przeskakują
 * kolejno w rytmie, w jakim się je dyktuje, a na końcu dzwoni słuchawka.
 *
 * Czytniki dostają cały numer z `aria-label`, bo cyfry stoją osobno.
 */

import type { CSSProperties, ReactNode } from "react";

import "./phone-link.css";

import { SITE } from "@/content/site";

const DIGIT_MS = 30;
const PAUSE_MS = 70;

export function PhoneLink({ className = "", children }: { className?: string; children?: ReactNode }) {
  const groups = SITE.phone.split(" ");

  return (
    <a href={`tel:${SITE.phoneRaw}`} aria-label={SITE.phone} className={`phone-link ${className}`}>
      {children}
      <span aria-hidden="true" className="dial tabular">
        {groups.map((group, g) => {
          const before = groups.slice(0, g).join("").length;
          return [
            g > 0 && " ",
            ...group.split("").map((digit, i) => (
              <span
                key={`${g}-${i}`}
                data-digit={digit}
                style={{ "--at": `${(before + i) * DIGIT_MS + g * PAUSE_MS}ms` } as CSSProperties}
              >
                {digit}
              </span>
            )),
          ];
        })}
      </span>
    </a>
  );
}
