/**
 * Panele ze strony (`.glass`, `.glass-pane`) jako prawdziwe szkło.
 *
 * Każdy panel to gruba płyta z zaokrąglonym brzegiem. Promień światła załamuje
 * się na jej powierzchni (prawo Snella, osobno dla czerwieni, zieleni i błękitu),
 * więc ścieżki ze sceny wyginają się i rozszczepiają przy krawędzi.
 * Środek jest matowy, żeby tekst dało się czytać.
 *
 * Obraz trafia do płótna wewnątrz panelu, a nie na wspólne tło: przy szybkim
 * przewijaniu szkło nie rozjeżdża się wtedy z tekstem.
 */

import {
  Color,
  DoubleSide,
  HalfFloatType,
  LinearMipmapLinearFilter,
  Mesh,
  type Object3D,
  type PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector4,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";

/** Rozdzielczość tła oglądanego przez szkło, względem ekranu. */
const BACK_SCALE = 0.75;

type Lens = {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  milk: boolean;
  pane: boolean;
  lamp: Color;
};

const LENS_VERTEX = `varying vec2 vAt; uniform vec4 uBox; uniform vec2 uView;
  void main(){
    vAt = uBox.xy + vec2(uv.x, 1.0 - uv.y) * uBox.zw;
    gl_Position = vec4(vAt.x / uView.x * 2.0 - 1.0, 1.0 - vAt.y / uView.y * 2.0, 0.0, 1.0);
  }`;

/* Jednostką są piksele strony, oś y idzie w dół. */
const LENS_FRAGMENT = `varying vec2 vAt;
  uniform sampler2D uBack; uniform vec4 uBox; uniform vec2 uView; uniform vec2 uLight;
  uniform float uRadius; uniform float uBevel; uniform float uDepth; uniform float uFrost; uniform float uMilk;
  uniform vec3 uLamp;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float field(vec2 p){
    vec2 q = abs(p) - uBox.zw * 0.5 + uRadius;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  }
  vec3 back(vec2 at, float blur){
    return textureLod(uBack, vec2(at.x, uView.y - at.y) / uView, blur).rgb;
  }
  float lamp(vec3 ray, vec3 where, float inner, float outer){
    return smoothstep(cos(outer), cos(inner), dot(ray, normalize(where)));
  }
  /* Lampy studia, te same strony co w scenie: biel z góry, zieleń z lewej, chłodna
     biel z prawej. Wąskie, więc na brzegu zostaje cienka kreska, a nie kolorowa rama. */
  vec3 studio(vec3 ray){
    return vec3(1.0) * 1.9 * lamp(ray, vec3(-0.35, -1.0, 0.75), 0.1, 0.34)
      + vec3(0.9, 1.0, 0.96) * 0.5 * lamp(ray, vec3(-0.2, -1.0, -0.25), 0.2, 0.6)
      + uLamp * 1.5 * lamp(ray, vec3(-1.0, 0.2, 0.55), 0.08, 0.3)
      + vec3(0.78, 0.92, 1.0) * 1.7 * lamp(ray, vec3(1.0, -0.15, 0.6), 0.08, 0.3)
      + vec3(0.8, 0.95, 0.9) * 0.55 * lamp(ray, vec3(0.3, 1.0, 0.6), 0.06, 0.3);
  }

  void main(){
    vec2 p = vAt - uBox.xy - uBox.zw * 0.5;
    float inside = max(0.0, -field(p));
    vec2 e = vec2(0.75, 0.0);
    vec2 slope = vec2(field(p + e.xy) - field(p - e.xy), field(p + e.yx) - field(p - e.yx));
    vec2 out2 = slope / max(length(slope), 1e-4);

    /* Przekrój brzegu: ćwiartka superelipsy, dalej płaska tafla. */
    float t = clamp(inside / uBevel, 0.0, 1.0);
    float u = 1.0 - t;
    float body = max(1.0 - u * u * u * u, 0.004);
    float rise = u * u * u / pow(body, 0.75) * uDepth / uBevel;
    float thick = uDepth * pow(body, 0.25);
    vec3 normal = normalize(vec3(out2 * rise, 1.0));
    vec3 eye = normalize(vec3((uView * 0.5 - vAt) / 1500.0, 1.0));
    float middle = smoothstep(0.55, 1.25, inside / uBevel);

    /* Załamanie, osobno dla każdej barwy. */
    vec3 seen = vec3(0.0);
    float blur = middle * uFrost;
    float grain = hash(gl_FragCoord.xy) * 6.2832;
    for (int c = 0; c < 3; c++) {
      float index = c == 0 ? 1.42 : c == 1 ? 1.5 : 1.6;
      vec3 ray = refract(vec3(0.0, 0.0, -1.0), normal, 1.0 / index);
      vec2 at = vAt + ray.xy / max(-ray.z, 0.2) * (thick + 34.0);
      if (middle * uFrost < 0.01) {
        seen[c] = back(at, 0.0)[c];
        continue;
      }
      float sum = 0.0;
      for (int k = 0; k < 12; k++) {
        float turn = float(k) * 2.39996 + grain;
        sum += back(at + vec2(cos(turn), sin(turn)) * sqrt(float(k) + 0.5) * 2.1 * blur, blur)[c];
      }
      seen[c] = sum / 12.0;
    }

    /* Ścieżki za taflą są cienkie i ciemne, więc szkło je wyostrza. */
    if (middle > 0.0 && uMilk < 0.5) {
      vec2 at = vAt + refract(vec3(0.0, 0.0, -1.0), normal, 0.667).xy * (thick + 34.0);
      seen += max(vec3(0.0), back(at, 1.0) - back(at, 5.0)) * 1.6 * middle;
    }

    /* Szkło lekko barwi i pochłania światło, na brzegu ma ciemną linię. */
    vec3 color = seen * mix(vec3(1.5, 1.6, 1.55), vec3(0.8, 0.92, 0.88), middle);
    color *= mix(0.3, 1.0, smoothstep(0.0, 0.34, t));
    /* Środek nie może przekroczyć jasności, przy której znika jasny tekst. */
    float glare = dot(color, vec3(0.2126, 0.7152, 0.0722));
    color = mix(color, color / (1.0 + glare / 0.1), middle);
    color += vec3(0.006, 0.0095, 0.0088) * middle;

    /* Światło skupione po stronie przeciwnej do lampy. */
    float focus = smoothstep(0.05, 0.4, t) * (1.0 - smoothstep(0.4, 1.0, t));
    color += mix(uLamp, vec3(1.0), 0.45) * 0.1 * focus * pow(max(dot(out2, normalize(vec2(0.55, 0.85))), 0.0), 2.0);

    if (uMilk > 0.0) {
      vec3 milk = mix(vec3(0.95, 0.985, 0.975), vec3(0.68, 0.84, 0.76), smoothstep(0.35, 1.0, (vAt.y - uBox.y) / uBox.w) * 0.55);
      milk *= mix(vec3(1.0), clamp(seen * 2.4 + 0.88, 0.0, 1.0), 0.8);
      color = mix(color, milk, uMilk * smoothstep(0.7, 1.2, inside / uBevel));
    }

    /* Odbicia: lampy na brzegu, miękkie światło z rogu, błysk od strony kursora. */
    float facing = max(dot(normal, eye), 0.0);
    float mirror = 0.06 + 0.94 * pow(1.0 - facing, 2.2);
    vec3 ray = reflect(-eye, normal);
    color += studio(ray) * mirror * (1.0 - middle);
    vec2 part = (vAt - uBox.xy) / uBox.zw;
    float sheen = smoothstep(0.9, 0.0, length(part * vec2(0.8, 1.15)));
    color += vec3(0.022, 0.031, 0.029) * sheen * sheen * (1.0 - uMilk);
    vec3 toLight = normalize(vec3(uLight - vAt, 260.0));
    float shine = pow(max(dot(normal, normalize(toLight + eye)), 0.0), 70.0);
    color += mix(vec3(1.0), uLamp, 0.25) * shine * mix(1.5, 0.02, middle);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
    gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 180.0;
  }`;

export function mountLenses(renderer: WebGLRenderer, scene: Scene, camera: PerspectiveCamera) {
  const plane = new PlaneGeometry(1, 1);
  const view = { value: new Vector2(1, 1) };
  const light = { value: new Vector2(-9999, -9999) };
  const behind = new WebGLRenderTarget(4, 4, {
    type: HalfFloatType,
    minFilter: LinearMipmapLinearFilter,
    generateMipmaps: true,
    depthBuffer: false,
  });
  const stage = new Scene();
  const lenses = new Map<HTMLElement, Lens>();

  const material = (glass: { radius: number; bevel: number; depth: number; frost: number; milk: number; lamp: Color }) =>
    new ShaderMaterial({
      uniforms: {
        uBack: { value: behind.texture },
        uView: view,
        uLight: light,
        uBox: { value: new Vector4() },
        uRadius: { value: glass.radius },
        uBevel: { value: glass.bevel },
        uDepth: { value: glass.depth },
        uFrost: { value: glass.frost },
        uMilk: { value: glass.milk },
        uLamp: { value: glass.lamp },
      },
      vertexShader: LENS_VERTEX,
      fragmentShader: LENS_FRAGMENT,
      depthTest: false,
      depthWrite: false,
      side: DoubleSide,
    });

  /* Wzór szkła zostaje na stałe, żeby jego shader nie wypadał z pamięci
     między podstronami. */
  const spare = new Mesh(plane, material({ radius: 1, bevel: 1, depth: 1, frost: 0, milk: 0, lamp: new Color() }));
  spare.frustumCulled = false;

  const create = (node: HTMLElement): Lens | null => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: false });
    if (!context) return null;
    canvas.className = "glass__lens";
    canvas.setAttribute("aria-hidden", "true");

    /* Kolor lampy z tokenu, bo na podstronie realizacji jest nim barwa klienta. */
    const probe = document.createElement("canvas").getContext("2d");
    const lamp = new Color("#34e12e");
    if (probe) {
      probe.fillStyle = getComputedStyle(node).getPropertyValue("--color-voltage").trim();
      probe.fillRect(0, 0, 1, 1);
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
      lamp.setRGB(r / 255, g / 255, b / 255, "srgb");
    }

    const style = getComputedStyle(node);
    const pane = node.classList.contains("glass-pane");
    const milk = node.classList.contains("glass--milk");
    const bevel = pane ? parseFloat(style.paddingLeft) * 1.35 : milk ? 34 : 28;
    const mesh = new Mesh(
      plane,
      material({
        radius: parseFloat(style.borderTopLeftRadius) || 0,
        bevel,
        depth: pane ? bevel * 1.5 : 40,
        frost: pane ? 0 : milk ? 4 : 1.6,
        milk: milk ? 1 : 0,
        lamp,
      })
    );
    mesh.frustumCulled = false;
    stage.add(mesh);
    node.prepend(canvas);
    node.dataset.lens = "";
    return { canvas, context, mesh, milk, pane, lamp };
  };

  const drop = (node: HTMLElement, lens: Lens) => {
    stage.remove(lens.mesh);
    lens.mesh.material.dispose();
    lens.canvas.remove();
    delete node.dataset.lens;
    lenses.delete(node);
  };

  /**
   * Rysuje szkło wszystkich widocznych paneli. Wołane przed właściwą klatką,
   * bo korzysta z tego samego płótna. `hide` to obiekty stojące przed szkłem.
   */
  function draw(
    width: number,
    height: number,
    ratio: number,
    cursor: Vector2,
    grain: { value: number },
    hide: Object3D[]
  ) {
    const seen: { lens: Lens; left: number; top: number; w: number; h: number }[] = [];

    for (const [node, lens] of lenses) if (!node.isConnected) drop(node, lens);
    lenses.forEach(({ mesh }) => (mesh.visible = false));

    view.value.set(width, height);
    light.value.copy(cursor);

    document.querySelectorAll<HTMLElement>(".glass, .glass-pane").forEach((node) => {
      const box = node.getBoundingClientRect();
      if (!box.width || box.bottom <= 0 || box.top >= height || box.right <= 0 || box.left >= width) return;
      let lens = lenses.get(node) ?? null;
      if (!lens) {
        lens = create(node);
        if (!lens) return;
        lenses.set(node, lens);
      }
      /* Do pełnych pikseli, żeby kopiowanie nie rozmywało krawędzi. */
      const left = Math.round(box.left * ratio);
      const top = Math.round(box.top * ratio);
      const w = Math.round(box.width * ratio);
      const h = Math.round(box.height * ratio);
      if (lens.canvas.width !== w || lens.canvas.height !== h) {
        lens.canvas.width = w;
        lens.canvas.height = h;
      }
      (lens.mesh.material.uniforms.uBox.value as Vector4).set(left / ratio, top / ratio, w / ratio, h / ratio);
      lens.mesh.visible = true;
      seen.push({ lens, left, top, w, h });
    });

    if (!seen.length) return;

    const backWidth = Math.round(width * ratio * BACK_SCALE);
    const backHeight = Math.round(height * ratio * BACK_SCALE);
    if (behind.width !== backWidth || behind.height !== backHeight) behind.setSize(backWidth, backHeight);

    const shown = hide.map((object) => object.visible);
    hide.forEach((object) => (object.visible = false));
    grain.value = 0;
    renderer.setRenderTarget(behind);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    grain.value = 1;
    hide.forEach((object, i) => (object.visible = shown[i]));

    renderer.render(stage, camera);
    const source = renderer.domElement;
    for (const { lens, left, top, w, h } of seen) {
      const x = Math.max(0, left);
      const y = Math.max(0, top);
      const wide = Math.min(left + w, source.width) - x;
      const tall = Math.min(top + h, source.height) - y;
      if (wide > 0 && tall > 0) lens.context.drawImage(source, x, y, wide, tall, x - left, y - top, wide, tall);
    }
  }

  return {
    draw,
    /** Rysuje raz wzór szkła i tło pod nim, żeby shadery były gotowe przed przewijaniem. */
    warm() {
      stage.add(spare);
      renderer.setRenderTarget(behind);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(stage, camera);
      stage.remove(spare);
    },
    dispose() {
      for (const [node, lens] of lenses) drop(node, lens);
      spare.material.dispose();
      plane.dispose();
      behind.dispose();
    },
  };
}
