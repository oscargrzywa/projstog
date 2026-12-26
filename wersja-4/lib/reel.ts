/** Postęp realizacji liczony z pozycji strony. Wspólny dla sceny 3D i tekstu. */

/** Część każdego odcinka, w której ekran stoi w miejscu. */
const DWELL = 0.42;

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const smooth = (value: number) => value * value * (3 - 2 * value);

/** Odwrotność `reel`: ułamek przewinięcia sekcji, przy którym kamera jest w `position`. */
export function unreel(position: number, count: number) {
  const step = Math.floor(position);
  const part = position - step;
  const eased = part > 0 ? 0.5 - Math.sin(Math.asin(1 - 2 * part) / 3) : 0;
  const u = part > 0 ? step + DWELL / 2 + eased * (1 - DWELL) : step;
  return u / (count - 1);
}

export function reel(section: Element, count: number) {
  const box = section.getBoundingClientRect();
  const u = clamp(-box.top / Math.max(1, box.height - innerHeight)) * (count - 1);
  const enters = Array.from({ length: count }, (_, k) =>
    k === 0 ? 1 : smooth(clamp((u - (k - 1) - DWELL / 2) / (1 - DWELL)))
  );
  return { enters, position: enters.reduce((sum, value) => sum + value, -1) };
}
