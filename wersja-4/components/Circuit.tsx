"use client";

/** Tło tam, gdzie nie ma sceny 3D. Sam WebGL, bez three.js. */

import { useEffect, useRef } from "react";

import { circuit, CIRCUIT_GLOW, CIRCUIT_VERTEX } from "./stage/circuit";

const FRAGMENT = `precision highp float;
${CIRCUIT_GLOW}
void main() {
  vec2 glow = circuit();
  gl_FragColor = vec4(vec3(0.07, 0.34, 0.22) * glow.x + vec3(0.3, 0.9, 0.36) * glow.y, 1.0);
}`;

export function Circuit() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    if (!node || matchMedia("(min-width: 64rem) and (prefers-reduced-motion: no-preference)").matches) return;
    const gl = node.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const ratio = Math.min(devicePixelRatio, 2);
    const { data, stride, period } = circuit(Math.max(screen.width, innerWidth), Math.max(screen.height, innerHeight) + 900);

    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, CIRCUIT_VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    ["aSpot", "aFlow"].forEach((name, i) => {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 4, gl.FLOAT, false, stride * 4, i * 16);
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0.02, 0.045, 0.045, 1);

    const [size, shift, cycle, cursor, clock] = ["uSize", "uShift", "uPeriod", "uCursor", "uClock"].map((name) =>
      gl.getUniformLocation(program, name)
    );
    gl.uniform1f(cycle, period);
    gl.uniform2f(cursor, -9999, -9999);
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const draw = (now: number) => {
      gl.uniform1f(clock, calm.matches ? 4 : now / 1000);
      gl.uniform1f(shift, calm.matches ? 0 : scrollY * 0.08);
      gl.clear(gl.COLOR_BUFFER_BIT);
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
    const resize = () => {
      node.width = node.clientWidth * ratio;
      node.height = node.clientHeight * ratio;
      gl.viewport(0, 0, node.width, node.height);
      gl.uniform2f(size, node.clientWidth, node.clientHeight);
      draw(performance.now());
    };

    const sizes = new ResizeObserver(resize);
    sizes.observe(node);
    document.addEventListener("visibilitychange", run);
    calm.addEventListener("change", run);
    resize();
    run();
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      document.removeEventListener("visibilitychange", run);
      calm.removeEventListener("change", run);
    };
  }, []);

  return <canvas ref={canvas} className="stage circuit" aria-hidden="true" />;
}
