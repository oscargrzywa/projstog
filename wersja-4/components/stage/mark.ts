/** Geometria znaku <P/> wyciągnięta w bryłę. Punkty 1:1 z pliku logo. */

import { ExtrudeGeometry, Shape, Vector2 } from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const CENTER = new Vector2(122, 66);
export const at = (x: number, y: number) => new Vector2(x - CENTER.x, CENTER.y - y);

/** Dymek P. */
export function bubbleShape() {
  const s = new Shape();
  const arc = (c1: [number, number], c2: [number, number], end: [number, number]) => {
    const [a, b, e] = [at(...c1), at(...c2), at(...end)];
    s.bezierCurveTo(a.x, a.y, b.x, b.y, e.x, e.y);
  };
  const line = (x: number, y: number) => {
    const p = at(x, y);
    s.lineTo(p.x, p.y);
  };
  const k = 24 * 0.4477;
  const start = at(88, 18);
  s.moveTo(start.x, start.y);
  line(134, 18);
  arc([158 - k, 18], [158, 18 + k], [158, 42]);
  line(158, 60);
  arc([158, 84 - k], [158 - k, 84], [134, 84]);
  line(100, 84);
  arc([95.6, 84], [92, 87.6], [92, 92]);
  line(92, 100);
  line(64, 116);
  line(64, 42);
  arc([64, 18 + k], [64 + k, 18], [88, 18]);
  return s;
}

/** Łamana o zadanej grubości, z kwadratowymi końcami i ostrym narożem. */
export function strokeShape(points: Vector2[], width: number) {
  const half = width / 2;
  const pts = points.map((p) => p.clone());
  const last = pts.length - 1;
  pts[0].add(pts[0].clone().sub(points[1]).setLength(half));
  pts[last].add(pts[last].clone().sub(points[last - 1]).setLength(half));

  const normal = (a: Vector2, b: Vector2) => {
    const d = b.clone().sub(a).normalize();
    return new Vector2(-d.y, d.x);
  };
  const side = (sign: number) =>
    pts.map((p, i) => {
      const before = i > 0 ? normal(pts[i - 1], p) : normal(p, pts[i + 1]);
      const after = i < last ? normal(p, pts[i + 1]) : before;
      const miter = before.clone().add(after).normalize();
      return p.clone().addScaledVector(miter, (sign * half) / miter.dot(before));
    });
  return new Shape([...side(1), ...side(-1).reverse()]);
}

export function extrude(shape: Shape, depth: number, bevel: number) {
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 10,
    curveSegments: 32,
  });
  geometry.translate(0, 0, -depth / 2);
  /* Gładkie zaokrąglenia: bez tego szkło załamuje światło schodkami. */
  const soft = toCreasedNormals(geometry, 0.7);
  geometry.dispose();
  return soft;
}
