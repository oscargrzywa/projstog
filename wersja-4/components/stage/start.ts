/**
 * Kiedy i gdzie wolno ruszyć grafice. Wspólne dla sceny 3D i tła na telefonie.
 */

/**
 * Bez karty graficznej WebGL liczy procesor i zacina całą stronę. Część
 * przeglądarek tego nie zgłasza, ale podaje nazwę zastępcy.
 */
const CHECK = `(canvas) => {
  const gl = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|basic render|software/i.test(name);
}`;

let answer: Promise<boolean> | undefined;

/**
 * Czy jest karta graficzna. Pyta w osobnym wątku, bo pierwszy WebGL w przeglądarce
 * potrafi zatrzymać stronę na 0,3 s. Potem płótno na stronie powstaje od ręki.
 */
export function hasGpu() {
  answer ??= new Promise<boolean>((resolve) => {
    if (typeof OffscreenCanvas === "undefined") return resolve(true);
    const code = `postMessage((${CHECK})(new OffscreenCanvas(1, 1)))`;
    const url = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
    const worker = new Worker(url);
    const end = (gpu: boolean) => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(gpu);
    };
    worker.onmessage = ({ data }) => end(data);
    worker.onerror = () => end(false);
  });
  return answer;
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
