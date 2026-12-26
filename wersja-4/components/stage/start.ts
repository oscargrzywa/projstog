/**
 * Kiedy i gdzie wolno ruszyć grafice. Wspólne dla sceny 3D i tła na telefonie.
 */

/** Bez karty graficznej WebGL liczy procesor i zacina całą stronę. */
export const REAL_GPU: WebGLContextAttributes = { failIfMajorPerformanceCaveat: true };

/** Część przeglądarek nie zgłasza braku karty, ale podaje nazwę zastępcy. */
export function isSoftware(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  return /swiftshader|llvmpipe|softpipe|basic render|software/i.test(name);
}

let gpu: boolean | undefined;

export function hasGpu() {
  if (gpu === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2", REAL_GPU);
    gpu = !!gl && !isSoftware(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return gpu;
}

export const pause = (ms = 0) => new Promise<void>((done) => setTimeout(done, ms));

/** Najpierw treść i klikanie, potem ozdoby: po wczytaniu strony, w wolnej chwili. */
export function whenQuiet(run: () => void) {
  let idle = 0;
  let timer = 0;
  const wait = () => {
    if (typeof requestIdleCallback === "function") idle = requestIdleCallback(run, { timeout: 1200 });
    else timer = window.setTimeout(run, 120);
  };
  if (document.readyState === "complete") wait();
  else addEventListener("load", wait, { once: true });
  return () => {
    removeEventListener("load", wait);
    if (idle) cancelIdleCallback(idle);
    clearTimeout(timer);
  };
}
