import Image from "next/image";

/**
 * Miejsce na szklany znak ze sceny 3D. `picks`: kropki liczą wybrane usługi.
 * `still`: tam, gdzie sceny nie ma, stoi ten sam znak jako obraz.
 */
export function MarkSlot({
  kind = "still",
  still = false,
  className = "",
}: {
  kind?: "still" | "picks";
  still?: boolean;
  className?: string;
}) {
  return (
    <div data-mark={kind} aria-hidden="true" className={`mark-slot ${className}`}>
      {still && <Image src="/img/kadr-otwarcie.webp" alt="" width={1400} height={1100} sizes="100vw" />}
    </div>
  );
}
