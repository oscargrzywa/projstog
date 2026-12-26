"use client";

/**
 * Tło tam, gdzie nie ma sceny 3D, czyli głównie na telefonie: to samo światło
 * i te same ścieżki co w `stage/scene.ts`. Sam WebGL, bez three.js.
 */

import { useEffect, useRef } from "react";

import { circuit, CIRCUIT_GLOW, CIRCUIT_VERTEX } from "./stage/circuit";
import { tintOnScreen } from "./stage/tint";

const HOME = "#0c5b3a";

/* Te same wzory co w scenie. Tam barwy zamienia three.js, tu `screen()`. */
const LIGHT = `precision highp float;
uniform vec3 uTint;
uniform vec2 uSize;
vec3 screen(vec3 c) { return pow(c, vec3(0.4545)); }
float spread(vec2 at, float fall) {
  vec2 d = (at - vec2(0.62, 0.56)) * vec2(max(uSize.x / uSize.y, 0.8), 1.35);
  return exp(-dot(d, d) * fall);
}
`;
const WALL_VERTEX = `attribute vec2 aAt; varying vec2 vUv;
void main() { vUv = aAt * 0.5 + 0.5; gl_Position = vec4(aAt, 0.0, 1.0); }`;
const WALL_FRAGMENT = `${LIGHT}
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 color = vec3(0.0015, 0.0034, 0.0042) + uTint * spread(vUv, 2.1) * 0.3;
  gl_FragColor = vec4(screen(color) + (hash(gl_FragCoord.xy) - 0.5) / 180.0, 1.0);
}`;
const TRACE_FRAGMENT = `${LIGHT}
${CIRCUIT_GLOW}
void main() {
  vec2 glow = circuit();
  float light = 0.35 + 0.65 * spread(vec2(vAt.x, uSize.y - vAt.y) / uSize, 1.6);
  vec3 hot = uTint * min(3.7, 1.0 / max(uTint.r, max(uTint.g, uTint.b))) + 0.04;
  /* Ścieżki dodają się do tła już po zamianie barw, stąd słabsze niż w scenie. */
  gl_FragColor = vec4(screen(uTint * 0.4 * light) * glow.x * 0.34 + screen(hot) * glow.y * 0.6, 1.0);
}`;

/** Barwa z zapisu #rrggbb w skali liniowej, w jakiej liczy się światło. */
const linear = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);

function build(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export function Circuit() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    if (!node || matchMedia("(min-width: 64rem) and (prefers-reduced-motion: no-preference)").matches) return;
    const gl = node.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const wall = build(gl, WALL_VERTEX, WALL_FRAGMENT);
    const traces = build(gl, CIRCUIT_VERTEX, TRACE_FRAGMENT);
    if (!wall || !traces) return;

    const ratio = Math.min(devicePixelRatio, 2);
    const { data, stride, period } = circuit(Math.max(screen.width, innerWidth), Math.max(screen.height, innerHeight) + 900);
    const fill = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, fill);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const board = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, board);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

    const wallAt = gl.getAttribLocation(wall, "aAt");
    const traceAt = ["aSpot", "aFlow"].map((name) => gl.getAttribLocation(traces, name));
    [wallAt, ...traceAt].forEach((at) => gl.enableVertexAttribArray(at));
    const spot = (program: WebGLProgram, name: string) => gl.getUniformLocation(program, name);
    const wallTint = spot(wall, "uTint");
    const wallSize = spot(wall, "uSize");
    const [tintSpot, size, shift, cycle, cursor, clock] = ["uTint", "uSize", "uShift", "uPeriod", "uCursor", "uClock"].map(
      (name) => spot(traces, name)
    );
    gl.useProgram(traces);
    gl.uniform1f(cycle, period);
    gl.uniform2f(cursor, -9999, -9999);
    gl.blendFunc(gl.ONE, gl.ONE);

    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let tint = linear(HOME);
    let goal = tint;
    let count = 0;
    let frame = 0;

    const draw = (now: number) => {
      if (count++ % 10 === 0 || calm.matches) goal = linear(tintOnScreen(innerHeight) ?? HOME);
      tint = calm.matches ? goal : tint.map((value, i) => value + (goal[i] - value) * 0.06);

      gl.disable(gl.BLEND);
      gl.useProgram(wall);
      gl.bindBuffer(gl.ARRAY_BUFFER, fill);
      gl.vertexAttribPointer(wallAt, 2, gl.FLOAT, false, 0, 0);
      gl.uniform3f(wallTint, tint[0], tint[1], tint[2]);
      gl.uniform2f(wallSize, node.clientWidth, node.clientHeight);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.useProgram(traces);
      gl.bindBuffer(gl.ARRAY_BUFFER, board);
      traceAt.forEach((at, i) => gl.vertexAttribPointer(at, 4, gl.FLOAT, false, stride * 4, i * 16));
      gl.uniform3f(tintSpot, tint[0], tint[1], tint[2]);
      gl.uniform2f(size, node.clientWidth, node.clientHeight);
      gl.uniform1f(clock, calm.matches ? 4 : now / 1000);
      gl.uniform1f(shift, calm.matches ? 0 : scrollY * 0.08);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / stride);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      draw(now);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      if (calm.matches) draw(0);
      else frame = requestAnimationFrame(loop);
    };
    /* Bez ruchu tło stoi, ale kolor nadal zależy od sekcji. */
    const onScroll = () => {
      if (calm.matches) draw(0);
    };
    const resize = () => {
      node.width = node.clientWidth * ratio;
      node.height = node.clientHeight * ratio;
      gl.viewport(0, 0, node.width, node.height);
      draw(performance.now());
    };

    const sizes = new ResizeObserver(resize);
    sizes.observe(node);
    document.addEventListener("visibilitychange", run);
    addEventListener("scroll", onScroll, { passive: true });
    calm.addEventListener("change", run);
    resize();
    run();
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      document.removeEventListener("visibilitychange", run);
      removeEventListener("scroll", onScroll);
      calm.removeEventListener("change", run);
    };
  }, []);

  return <canvas ref={canvas} className="stage circuit" aria-hidden="true" />;
}
