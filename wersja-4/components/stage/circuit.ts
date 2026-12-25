/**
 * Tło: ścieżki układu, którymi biegną impulsy. Układ powstaje raz, jako gotowa
 * geometria, a karta graficzna w każdej klatce tylko przesuwa światło.
 * Korzysta z tego scena 3D (scene.ts) i lekka wersja na telefon (Circuit.tsx).
 */

const GRID = 22;
/** Najdalej, jak ścieżka odchodzi w pionie od swojego początku. */
const REACH = 420;
const STRIDE = 8;

type Point = [number, number];

/** Stałe ziarno, więc układ jest ten sam przy każdym wejściu. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Wierzchołek: przesunięcie x, y od początku ścieżki, początek w pionie,
 * droga wzdłuż ścieżki, bok (-1…1), długość całej ścieżki, los, rodzaj (0 linia, 1 pole).
 */
export function circuit(width: number, height: number) {
  const rnd = random(7);
  const cols = Math.ceil(width / GRID) + 2;
  const rows = Math.ceil(height / GRID);
  const taken = new Uint8Array(cols * rows);
  const cell = (x: number, y: number) => (((y % rows) + rows) % rows) * cols + x;
  const out: number[] = [];

  const quad = (corners: [number, number, number, number][], origin: number, length: number, seed: number, kind: number) => {
    for (const i of [0, 1, 2, 2, 1, 3]) {
      const [x, y, dist, side] = corners[i];
      out.push(x, y, origin, dist, side, length, seed, kind);
    }
  };
  const trace = (points: Point[], seed: number) => {
    const origin = points[0][1] * GRID;
    const spots = points.map(([x, y]) => [x * GRID, y * GRID - origin]);
    let length = 0;
    for (let i = 1; i < spots.length; i++) length += Math.hypot(spots[i][0] - spots[i - 1][0], spots[i][1] - spots[i - 1][1]);
    let dist = 0;
    for (let i = 1; i < spots.length; i++) {
      const [ax, ay] = spots[i - 1];
      const [bx, by] = spots[i];
      const part = Math.hypot(bx - ax, by - ay);
      const nx = (-(by - ay) / part) * 2;
      const ny = ((bx - ax) / part) * 2;
      quad(
        [
          [ax + nx, ay + ny, dist, 1],
          [ax - nx, ay - ny, dist, -1],
          [bx + nx, by + ny, dist + part, 1],
          [bx - nx, by - ny, dist + part, -1],
        ],
        origin,
        length,
        seed,
        0
      );
      dist += part;
    }
    /* Pola lutownicze na końcach. `bok` niesie tu x, a rodzaj 1 + y. */
    for (const [end, at] of [
      [spots[0], 0],
      [spots[spots.length - 1], length],
    ] as const) {
      const corners = [-1, 1].flatMap((v) => [-1, 1].map((u) => ({ u, v })));
      for (const i of [0, 1, 2, 2, 1, 3]) {
        const { u, v } = corners[i];
        out.push(end[0] + u * 7, end[1] + v * 7, origin, at, u, length, seed, 3 + v);
      }
    }
  };

  /* Wiązki po kilka równoległych ścieżek, skręty zawsze pod 45°. */
  for (let attempt = 0; attempt < 1500; attempt++) {
    const flat = rnd() < 0.62;
    const lanes = 1 + Math.floor(rnd() * rnd() * 6);
    let x = Math.floor(rnd() * cols);
    let y = Math.floor(rnd() * rows);
    const way = rnd() < 0.5 ? -1 : 1;
    const runs: [number, number, number][] = [];
    const turns = 1 + Math.floor(rnd() * 3);
    for (let i = 0; i <= turns; i++) {
      runs.push([flat ? way : 0, flat ? 0 : way, 4 + Math.floor(rnd() * (flat ? 12 : 5))]);
      if (i < turns) {
        const slant = rnd() < 0.5 ? -1 : 1;
        runs.push([flat ? way : slant, flat ? slant : way, 1 + Math.floor(rnd() * 4)]);
      }
    }
    const main: Point[] = [[x, y]];
    const steps: Point[] = [[x, y]];
    for (const [dx, dy, n] of runs) {
      for (let i = 0; i < n; i++) steps.push([(x += dx), (y += dy)]);
      main.push([x, y]);
    }
    const shift = (k: number, [px, py]: Point): Point => (flat ? [px, py + k] : [px + k, py]);
    const cells: Point[] = [];
    for (let k = 0; k < lanes; k++) cells.push(...steps.map((step) => shift(k, step)));
    const ok = cells.every(
      ([cx, cy]) => cx >= 0 && cx < cols && Math.abs(cy - steps[0][1]) * GRID < REACH - GRID && !taken[cell(cx, cy)]
    );
    if (!ok) continue;
    cells.forEach(([cx, cy]) => (taken[cell(cx, cy)] = 1));
    for (let k = 0; k < lanes; k++) {
      const points = main.map((point) => shift(k, point));
      /* Końce w wiązce kończą się schodkowo, jak przy złączu. */
      const last = points.length - 1;
      const trim = Math.min(k % 3, runs[last - 1][2] - 1);
      points[last] = [points[last][0] - runs[last - 1][0] * trim, points[last][1] - runs[last - 1][1] * trim];
      trace(points, rnd());
    }
  }
  return { data: new Float32Array(out), stride: STRIDE, period: rows * GRID };
}

export const CIRCUIT_VERTEX = `
  attribute vec4 aSpot;
  attribute vec4 aFlow;
  uniform vec2 uSize;
  uniform float uShift;
  uniform float uPeriod;
  varying vec4 vFlow;
  varying float vDist;
  varying vec2 vAt;
  void main() {
    float top = mod(aSpot.z - uShift + ${REACH}.0, uPeriod) - ${REACH}.0;
    vAt = vec2(aSpot.x, top + aSpot.y);
    vFlow = aFlow;
    vDist = aSpot.w;
    gl_Position = vec4(vAt.x / uSize.x * 2.0 - 1.0, 1.0 - vAt.y / uSize.y * 2.0, 1.0, 1.0);
  }`;

/** Zwraca jasność: x to sama ścieżka, y to impuls. */
export const CIRCUIT_GLOW = `
  uniform vec2 uCursor;
  uniform float uClock;
  varying vec4 vFlow;
  varying float vDist;
  varying vec2 vAt;
  vec2 circuit() {
    float seed = vFlow.z;
    float pad = step(1.5, vFlow.w);
    float far = length(vec2(vFlow.x, vFlow.w - 3.0)) * 7.0;
    float line = 1.0 - smoothstep(0.35, 1.0, abs(vFlow.x) * 2.0 - 0.1);
    float disc = 1.0 - smoothstep(0.5, 1.4, abs(far - 3.6));
    float ink = mix(line, disc, pad);

    /* Spokojnie: impuls ma co szósta ścieżka, biegnie wolno i z długimi przerwami. */
    float alive = step(fract(seed * 31.7), 0.17);
    float span = vFlow.y + 500.0 + seed * 900.0;
    float head = mod(uClock * (34.0 + 22.0 * fract(seed * 7.3)) + seed * 5000.0, span);
    float behind = head - vDist;
    float pulse = step(0.0, behind) * exp(-behind / 90.0);
    pulse = mix(pulse, step(0.0, behind) * exp(-behind / 90.0), pad);

    vec2 c = vAt - uCursor;
    float near = exp(-dot(c, c) / 36000.0);
    return ink * vec2(0.15 + 0.13 * pad + 0.3 * near, pulse * alive * 0.4);
  }`;
