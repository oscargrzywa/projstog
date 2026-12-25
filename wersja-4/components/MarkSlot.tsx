/** Miejsce na szklany znak ze sceny 3D. `picks`: kropki liczą wybrane usługi. */
export function MarkSlot({ kind = "still", className }: { kind?: "still" | "picks"; className?: string }) {
  return <div data-mark={kind} aria-hidden="true" className={`mark-slot ${className ?? ""}`} />;
}
