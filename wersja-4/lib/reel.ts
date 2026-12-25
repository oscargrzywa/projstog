/** Postęp realizacji liczony z pozycji strony. Wspólny dla sceny 3D i tekstu. */

/** Część każdego odcinka, w której ekran stoi w miejscu. */
const DWELL = 0.42;

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const smooth = (value: number) => value * value * (3 - 2 * value);

export function reel(section: Element, count: number) {
  const box = section.getBoundingClientRect();
  const u = clamp(-box.top / Math.max(1, box.height - innerHeight)) * (count - 1);
  const enters = Array.from({ length: count }, (_, k) =>
    k === 0 ? 1 : smooth(clamp((u - (k - 1) - DWELL / 2) / (1 - DWELL)))
  );
  return { enters, position: enters.reduce((sum, value) => sum + value, -1) };
}
