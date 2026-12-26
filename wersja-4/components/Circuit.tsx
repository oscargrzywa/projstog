"use client";

/**
 * Tło tam, gdzie nie ma sceny 3D, czyli głównie na telefonie: to samo światło
 * i te same ścieżki co w `stage/scene.ts`. Sam WebGL, bez three.js.
 *
 * Kolor nie zależy od WebGL: `--light` ustawia zwykłe tło tego płótna, więc
 * widać go od pierwszej klatki i tam, gdzie WebGL nie działa. Ścieżki dochodzą
 * po wczytaniu strony i tylko tam, gdzie rysuje je karta graficzna.
 */

import { useEffect, useRef } from "react";

import { PAGE_LIGHT } from "@/content/scene-colors";

import { circuit, CIRCUIT_GLOW, CIRCUIT_VERTEX } from "./stage/circuit";
import { isSoftware, pause, REAL_GPU, whenQuiet } from "./stage/start";
import { lightOnScreen } from "./stage/tint";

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
  vec3 color = vec3(0.0015, 0.0034, 0.0042) + uTint * spread(vUv, 1.15);
  gl_FragColor = vec4(screen(color) + (hash(gl_FragCoord.xy) - 0.5) / 180.0, 1.0);
}`;
const TRACE_FRAGMENT = `${LIGHT}
${CIRCUIT_GLOW}
void main() {
  vec2 glow = circuit();
  float light = 0.35 + 0.65 * spread(vec2(vAt.x, uSize.y - vAt.y) / uSize, 1.6);
  vec3 hot = uTint * min(14.0, 1.0 / max(uTint.r, max(uTint.g, uTint.b))) + 0.04;
  /* Ścieżki dodają się do tła już po zamianie barw, stąd słabsze niż w scenie. */
  gl_FragColor = vec4(screen(uTint * 1.4 * light) * glow.x * 0.22 + screen(hot) * glow.y * 0.45, 1.0);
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
    if (!shader) continue;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return program;
}

type Paint = (tint: number[], clock: number, shift: number) => void;

type Board = { paint: Paint; resize: () => void };

/** Przygotowuje płótno. Bez WebGL oddaje null i zostaje samo tło z CSS. */
async function painter(node: HTMLCanvasElement): Promise<Board | null> {
  const gl = node.getContext("webgl", { ...REAL_GPU, alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl || isSoftware(gl)) return null;
  const wall = build(gl, WALL_VERTEX, WALL_FRAGMENT);
  const traces = build(gl, CIRCUIT_VERTEX, TRACE_FRAGMENT);
  /* Karta buduje shadery obok strony, pytanie o wynik przed czasem by ją zatrzymało. */
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const done = (program: WebGLProgram) => !parallel || gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR);
  while (!done(wall) || !done(traces)) await pause(16);
  if (![wall, traces].every((program) => gl.getProgramParameter(program, gl.LINK_STATUS))) return null;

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
  const aim = () => traceAt.forEach((at, i) => gl.vertexAttribPointer(at, 4, gl.FLOAT, false, stride * 4, i * 16));
  aim();
  const spot = (program: WebGLProgram, name: string) => gl.getUniformLocation(program, name);
  const wallTint = spot(wall, "uTint");
  const wallSize = spot(wall, "uSize");
  const [tintSpot, size, shiftSpot, cycle, cursor, clockSpot] = ["uTint", "uSize", "uShift", "uPeriod", "uCursor", "uClock"].map(
    (name) => spot(traces, name)
  );
  gl.useProgram(traces);
  gl.uniform1f(cycle, period);
  gl.uniform2f(cursor, -9999, -9999);
  gl.blendFunc(gl.ONE, gl.ONE);

  return {
    resize() {
      const ratio = Math.min(devicePixelRatio, 2);
      node.width = node.clientWidth * ratio;
      node.height = node.clientHeight * ratio;
      gl.viewport(0, 0, node.width, node.height);
    },
    paint(tint, clock, shift) {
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
      aim();
      gl.uniform3f(tintSpot, tint[0], tint[1], tint[2]);
      gl.uniform2f(size, node.clientWidth, node.clientHeight);
      gl.uniform1f(clockSpot, clock);
      gl.uniform1f(shiftSpot, shift);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / stride);
    },
  };
}

export function Circuit() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const scene = matchMedia("(min-width: 64rem) and (prefers-reduced-motion: no-preference)");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    /* Płótno powstaje dopiero, gdy jest potrzebne: także po zwężeniu okna. */
    let board: Board | null | undefined;
    let gone = false;
    let name: string = PAGE_LIGHT.green;
    let tint = linear(name);
    let goal = tint;
    let frame = 0;
    let timer = 0;
    let quiet = false;

    const still = () => {
      tint = goal;
      board?.paint(tint, 4, 0);
    };
    const look = () => {
      const seen = lightOnScreen(innerHeight) ?? PAGE_LIGHT.green;
      if (seen === name) return;
      name = seen;
      goal = linear(seen);
      node.style.setProperty("--light", seen);
      if (calm.matches) still();
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      tint = tint.map((value, i) => value + (goal[i] - value) * 0.06);
      board?.paint(tint, now / 1000, scrollY * 0.08);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      if (document.hidden || scene.matches) return;
      look();
      if (quiet && board === undefined) {
        board = null;
        void painter(node).then((made) => {
          if (gone || !made) return;
          board = made;
          run();
        });
      }
      board?.resize();
      timer = window.setInterval(look, 150);
      if (!board) return;
      if (calm.matches) still();
      else frame = requestAnimationFrame(loop);
    };
    const resize = () => {
      if (!board || scene.matches) return;
      board.resize();
      board.paint(tint, calm.matches ? 4 : performance.now() / 1000, calm.matches ? 0 : scrollY * 0.08);
    };
    /* System zabrał płótno: dalej świeci tło z CSS. */
    const lost = () => {
      board = null;
      cancelAnimationFrame(frame);
    };

    const sizes = new ResizeObserver(resize);
    sizes.observe(node);
    document.addEventListener("visibilitychange", run);
    node.addEventListener("webglcontextlost", lost);
    scene.addEventListener("change", run);
    calm.addEventListener("change", run);
    run();
    const cancel = whenQuiet(() => {
      quiet = true;
      run();
    });
    return () => {
      gone = true;
      cancel();
      cancelAnimationFrame(frame);
      clearInterval(timer);
      sizes.disconnect();
      document.removeEventListener("visibilitychange", run);
      node.removeEventListener("webglcontextlost", lost);
      scene.removeEventListener("change", run);
      calm.removeEventListener("change", run);
    };
  }, []);

  return <canvas ref={canvas} className="stage circuit" aria-hidden="true" />;
}
