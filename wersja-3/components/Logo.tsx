/**
 * Logotyp PROJSTOG w wersji na jasne tło — kolory z karty logo właściciela
 * (`public/brand/projstog-logo-horizontal-light.svg`). Nie zmieniać geometrii.
 */

import Image from "next/image";

export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/projstog-logo-horizontal-light.svg"
      alt="PROJSTOG"
      width={604}
      height={124}
      unoptimized
      className={className}
    />
  );
}
