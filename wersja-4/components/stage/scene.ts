/**
 * Kinowa scena za całą stroną: jeden świat 3D, jedna kamera.
 *
 * Scena niczego nie pamięta. W każdej klatce czyta z DOM-u:
 *   [data-mark]    miejsce, w którym stoi szklany znak <P/>
 *   [data-dive]    przewijanie tej sekcji przeprowadza kamerę przez znak
 *   [data-cinema]  realizacje jako ekrany; postęp z `lib/reel.ts`
 *   [data-tint]    kolor światła dla sekcji
 *   .glass         panele, które mają być ze szkła (./lens)
 *   [data-kadr]    zdjęcie na podstronie realizacji, cel klikniętego ekranu
 * Dzięki temu działa cofanie, odświeżenie w połowie i zmiana podstrony.
 */

import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  ImageBitmapLoader,
  InterleavedBuffer,
  InterleavedBufferAttribute,
  LineSegments,
  type Material,
  Mesh,
  type Object3D,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
  type WebGLRenderTarget,
  WireframeGeometry,
} from "three";
import { TessellateModifier } from "three/examples/jsm/modifiers/TessellateModifier.js";

import { clamp, reel, smooth } from "@/lib/reel";

import { circuit, CIRCUIT_GLOW, CIRCUIT_VERTEX } from "./circuit";
import { mountLenses } from "./lens";
import { at, bubbleShape, extrude, strokeShape } from "./mark";
import { pause } from "./start";
import { tintOnScreen } from "./tint";

const FOV = 26;
const SPREAD = 2 * Math.tan((FOV * Math.PI) / 360);
/** Odległość znaku od kamery i jego szerokość w jednostkach sceny. */
const MARK_Z = 520;
const MARK_WIDTH = 226;
const SCAN_SECONDS = 2.8;
const SCAN_REACH = 340;
const TUBES = [140, 176, 132];
const PANEL = { w: 320, h: 200 };

type Panel = { screen: Mesh; mirror: Mesh; uniforms: Record<string, { value: unknown }>; src: string };

/** Kliknięty ekran leci w miejsce zdjęcia na podstronie: najpierw w okolicę, potem dokładnie. */
type Pose = { position: Vector3; turn: Quaternion; scale: Vector3; round: number; edge: number };
type Flight = { mesh: Mesh; uniforms: Panel["uniforms"]; slug: string; from: Pose; since: number; landing: boolean; done: boolean };
const FLIGHT_Z = 900;
const APPROACH_MS = 520;
const LANDING_MS = 420;

/** Studio: ciemne pudło i kilka lamp. Odbija się w szkle i metalu. */
function studio() {
  const room = new Scene();
  const box = new BoxGeometry(1, 1, 1);
  const lamp = (color: string, power: number, position: number[], size: number[]) => {
    const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) });
    const mesh = new Mesh(box, material);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.scale.set(size[0], size[1], size[2]);
    room.add(mesh);
  };
  room.background = new Color("#04090a");
  lamp("#ffffff", 9, [0, 9, 2], [9, 0.2, 3]);
  lamp("#38f02f", 12, [-9, 1, 2], [0.2, 7, 1.6]);
  lamp("#bfe6ff", 10, [9, 2, 0], [0.2, 9, 1.2]);
  lamp("#ffffff", 5, [3.5, 1, 9], [0.7, 9, 0.2]);
  /* Szerokie, miękkie ekrany od frontu: metal ma co odbijać. */
  lamp("#dff5ee", 0.55, [-5, 3, 9], [7, 5, 0.2]);
  lamp("#cfe6f2", 0.3, [6, -3, 9], [6, 4, 0.2]);
  lamp("#38f02f", 3, [0, -8, 3], [10, 0.2, 2]);
  return { room, dispose: () => room.traverse((o) => o instanceof Mesh && (o.material as Material).dispose()) };
}

export function mountStage(canvas: HTMLCanvasElement, onReady: () => void) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  let ratio = Math.min(devicePixelRatio, 1.5);
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.transmissionResolutionScale = 0.5;
  /* Sprawdzanie błędów shaderów czeka na kartę, więc tylko przy pracy nad stroną. */
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 1, 6000);
  const pmrem = new PMREMGenerator(renderer);
  const { room, dispose: disposeRoom } = studio();
  let environment: WebGLRenderTarget | null = null;

  /* --- Ściana ze światłem ------------------------------------------------- */
  const wall = {
    uTint: { value: new Color("#0c5b3a") },
    uGlow: { value: 1 },
    /** Szum w ścianie. Zero w obrazie oglądanym przez szkło, bo szkło by go powiększyło. */
    uGrain: { value: 1 },
    uSize: { value: new Vector2(1, 1) },
    uCursor: { value: new Vector2(-9999, -9999) },
    uClock: { value: 0 },
    uShift: { value: 0 },
    uPeriod: { value: 1 },
    uLight: { value: new Vector2(0.62, 0.56) },
    uAspect: { value: 1 },
  };
  const wallMesh = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms: wall,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
      /* Szum rzędu jednego odcienia usuwa pasy w ciemnym przejściu. */
      fragmentShader: `varying vec2 vUv; uniform vec3 uTint; uniform float uGlow; uniform float uGrain; uniform vec2 uLight; uniform float uAspect;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec2 d = (vUv - uLight) * vec2(uAspect, 1.35);
          float light = exp(-dot(d, d) * 2.1) * uGlow;
          vec3 color = vec3(0.0015, 0.0034, 0.0042) + uTint * light * 0.62;
          gl_FragColor = vec4(color, 1.0);
          #include <colorspace_fragment>
          gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 180.0 * uGrain;
        }`,
    })
  );
  wallMesh.frustumCulled = false;
  wallMesh.renderOrder = -10;
  scene.add(wallMesh);

  /* --- Ścieżki układu z impulsami, w kolorze światła ------------------------ */
  const board = circuit(Math.max(screen.width, innerWidth), Math.max(screen.height, innerHeight) + 900);
  wall.uPeriod.value = board.period;
  const boardBuffer = new InterleavedBuffer(board.data, board.stride);
  const boardGeometry = new BufferGeometry();
  boardGeometry.setAttribute("position", new InterleavedBufferAttribute(boardBuffer, 3, 0));
  boardGeometry.setAttribute("aSpot", new InterleavedBufferAttribute(boardBuffer, 4, 0));
  boardGeometry.setAttribute("aFlow", new InterleavedBufferAttribute(boardBuffer, 4, 4));
  const boardMesh = new Mesh(
    boardGeometry,
    new ShaderMaterial({
      uniforms: wall,
      depthTest: false,
      depthWrite: false,
      side: DoubleSide,
      /* Nieprzezroczysty dla three.js, żeby szkło miało go w załamaniu. */
      transparent: false,
      blending: AdditiveBlending,
      vertexShader: CIRCUIT_VERTEX,
      fragmentShader: `uniform vec3 uTint; uniform vec2 uLight; uniform float uAspect;
        uniform vec2 uSize;
        ${CIRCUIT_GLOW}
        void main(){
          vec2 glow = circuit();
          vec2 d = (vec2(vAt.x, uSize.y - vAt.y) / uSize - uLight) * vec2(uAspect, 1.35);
          float light = 0.35 + 0.65 * exp(-dot(d, d) * 1.6);
          /* Impuls to jaśniejszy odcień światła, bez prześwietlenia. */
          vec3 hot = uTint * min(3.7, 1.0 / max(uTint.r, max(uTint.g, uTint.b))) + 0.04;
          gl_FragColor = vec4((uTint * 0.55 + vec3(0.002, 0.006, 0.005)) * glow.x * light + hot * glow.y, 1.0);
          #include <colorspace_fragment>
        }`,
    })
  );
  boardMesh.frustumCulled = false;
  boardMesh.renderOrder = -9;
  scene.add(boardMesh);

  /* --- Znak --------------------------------------------------------------- */
  const scan = {
    uOrigin: { value: new Vector3(-150, -110, 40) },
    uRadius: { value: 0 },
    uWire: { value: 0 },
    uColor: { value: new Color("#c9ffd0") },
  };
  const revealed = <T extends MeshStandardMaterial>(material: T) => {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, scan);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vScan;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvScan = position;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vScan;\nuniform vec3 uOrigin;\nuniform float uRadius;")
        .replace(
          "#include <clipping_planes_fragment>",
          `#include <clipping_planes_fragment>
          float wobble = sin(vScan.y * 0.06 + vScan.x * 0.04) * 6.0;
          if (distance(vScan, uOrigin) > uRadius - 46.0 + wobble) discard;`
        );
    };
    return material;
  };
  const glass = revealed(
    new MeshPhysicalMaterial({
      color: "#ffffff",
      transmission: 1,
      roughness: 0.02,
      ior: 1.42,
      thickness: 34,
      dispersion: 3,
      attenuationColor: new Color("#7dffa0"),
      attenuationDistance: 420,
      envMapIntensity: 1.1,
    })
  );
  const metal = revealed(new MeshStandardMaterial({ color: "#dfe9e6", metalness: 1, roughness: 0.2, envMapIntensity: 1.7 }));

  const mark = new Group();
  const tilt = new Group();
  mark.add(tilt);
  scene.add(mark);

  const solids: BufferGeometry[] = [];
  const add = (geometry: BufferGeometry, material: Material) => {
    const mesh = new Mesh(geometry, material);
    solids.push(geometry);
    tilt.add(mesh);
    return mesh;
  };
  add(extrude(bubbleShape(), 26, 8), glass);
  add(extrude(strokeShape([at(48, 34), at(20, 64), at(48, 94)], 13), 14, 4), metal);
  add(extrude(strokeShape([at(182, 16), at(160, 112)], 13), 14, 4), metal);
  add(extrude(strokeShape([at(196, 34), at(224, 64), at(196, 94)], 13), 14, 4), metal);

  const lit = new Color("#17c911");
  const unlit = new Color("#0d2b16");
  const dots = [106, 123, 140].map((x) => {
    const geometry = new SphereGeometry(6.4, 72, 48);
    geometry.translate(at(x, 51).x, at(x, 51).y, 26);
    const material = new MeshPhysicalMaterial({
      color: "#0f2a17",
      emissive: unlit.clone(),
      emissiveIntensity: 1.5,
      roughness: 0.25,
      clearcoat: 1,
    });
    const mesh = new Mesh(geometry, material);
    tilt.add(mesh);
    return { mesh, material, geometry };
  });

  /* Świetlówki równoległe do ukośnika. Szkło ma co załamywać. */
  const tubes = new Group();
  const tubeGeometry = new CylinderGeometry(1.3, 1.3, 1, 12);
  const tubeMaterials = ["#34e12e", "#e9fff0", "#34e12e"].map(
    (color) => new MeshBasicMaterial({ color, toneMapped: false })
  );
  [
    [-60, 4, TUBES[0]],
    [-2, 22, TUBES[1]],
    [56, 8, TUBES[2]],
  ].forEach(([x, y, length], i) => {
    const tube = new Mesh(tubeGeometry, tubeMaterials[i]);
    tube.position.set(x, y, -92);
    tube.scale.y = length;
    tube.rotation.z = -Math.atan2(22, 96);
    tubes.add(tube);
  });
  tilt.add(tubes);

  const cageMaterial = new ShaderMaterial({
    uniforms: scan,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec3 vScan; void main(){ vScan = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vScan; uniform vec3 uOrigin; uniform vec3 uColor; uniform float uRadius; uniform float uWire;
      void main(){
        float d = distance(vScan, uOrigin);
        float rim = exp(-pow((d - uRadius) / 26.0, 2.0));
        float trail = smoothstep(uRadius + 4.0, uRadius - 60.0, d) * 0.22;
        gl_FragColor = vec4(uColor, (rim * 0.8 + trail) * uWire);
      }`,
  });
  let cage: Group | null = null;
  const addCage = (geometry: BufferGeometry) => {
    const dense = new TessellateModifier(16, 4).modify(geometry.clone());
    if (!cage) tilt.add((cage = new Group()));
    cage.add(new LineSegments(new WireframeGeometry(dense), cageMaterial));
    dense.dispose();
  };
  const dropCage = () => {
    cage?.children.forEach((line) => (line as LineSegments).geometry.dispose());
    if (cage) tilt.remove(cage);
    cage = null;
  };

  /* --- Ekrany realizacji -------------------------------------------------- */
  /* Zdjęcia rozpakowuje przeglądarka w tle, od razu w układzie karty. */
  const loader = new ImageBitmapLoader().setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none" });
  const textures = new Map<string, Texture>();
  const screenGeometry = new PlaneGeometry(PANEL.w, PANEL.h, 40, 1);
  /* Lekki łuk, jak ekran kinowy. */
  const spots = screenGeometry.attributes.position;
  for (let i = 0; i < spots.count; i++) spots.setZ(i, (spots.getX(i) / PANEL.w) ** 2 * 46);
  const reelGroup = new Group();
  scene.add(reelGroup);
  let panels: Panel[] = [];
  let panelsFor: Element | null = null;

  const panelMaterial = (uniforms: Record<string, { value: unknown }>, mirror: boolean) =>
    new ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: !mirror,
      side: DoubleSide,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec2 vUv; uniform sampler2D uMap; uniform float uOpacity; uniform float uDim; uniform float uRound; uniform float uEdge;
        void main(){
          vec2 size = vec2(${PANEL.w.toFixed(1)}, ${PANEL.h.toFixed(1)});
          vec2 q = abs((vUv - 0.5) * size) - size * 0.5 + uRound;
          float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRound;
          float aa = fwidth(edge);
          float shape = 1.0 - smoothstep(-aa, aa, edge);
          vec3 color = texture2D(uMap, vUv).rgb * uDim;
          ${
            mirror
              ? "shape *= 0.2 * pow(1.0 - vUv.y, 2.2);"
              : "color += vec3(uEdge) * smoothstep(-1.4, 0.0, edge) * uDim;"
          }
          gl_FragColor = vec4(color, shape * uOpacity);
          #include <colorspace_fragment>
        }`,
    });

  const clearPanels = () => {
    panels.forEach(({ screen, mirror }) => {
      reelGroup.remove(screen, mirror);
      (screen.material as Material).dispose();
      (mirror.material as Material).dispose();
    });
    panels = [];
  };
  const buildPanels = (section: Element) => {
    clearPanels();
    panelsFor = section;
    panels = [...section.querySelectorAll<HTMLElement>("[data-screen]")].map((node) => {
      const src = node.dataset.screen ?? "";
      const uniforms = {
        uMap: { value: textures.get(src) ?? null },
        uOpacity: { value: 0 },
        uDim: { value: 1 },
        uRound: { value: 7 },
        uEdge: { value: 0.35 },
      };
      const screen = new Mesh(screenGeometry, panelMaterial(uniforms, false));
      const mirror = new Mesh(screenGeometry, panelMaterial(uniforms, true));
      reelGroup.add(screen, mirror);
      if (!textures.has(src)) {
        loader.load(src, (image) => {
          if (gone) return;
          const texture = new Texture(image);
          texture.flipY = false;
          texture.needsUpdate = true;
          texture.colorSpace = SRGBColorSpace;
          texture.anisotropy = 8;
          textures.set(src, texture);
          panels.filter((p) => p.src === src).forEach((p) => (p.uniforms.uMap.value = texture));
          renderer.initTexture(texture);
        });
      }
      return { screen, mirror, uniforms, src };
    });
  };

  /* Wzory ekranu i odbicia trzymają shadery, gdy strona nie ma realizacji. */
  const spares = [false, true].map((mirrored) => {
    const uniforms = { uMap: { value: null }, uOpacity: { value: 0 }, uDim: { value: 1 }, uRound: { value: 7 }, uEdge: { value: 0.35 } };
    return new Mesh(screenGeometry, panelMaterial(uniforms, mirrored));
  });

  /**
   * Zanim scena się pokaże, rysuje raz wszystko, co ma, żeby nic nie powstawało
   * dopiero w trakcie przewijania.
   */
  const warm = () => {
    const changed: { object: Object3D; visible: boolean; culled: boolean }[] = [];
    scene.add(...spares);
    scene.traverse((object) => {
      changed.push({ object, visible: object.visible, culled: object.frustumCulled });
      object.visible = true;
      object.frustumCulled = false;
    });
    lenses.warm();
    renderer.render(scene, camera);
    changed.forEach(({ object, visible, culled }) => {
      object.visible = visible;
      object.frustumCulled = culled;
    });
    scene.remove(...spares);
  };

  /**
   * Klatka na sucho: zamiast rysować, zleca karcie shadery i czeka, aż będą
   * gotowe. Karta liczy je obok strony, więc treść dalej przewija się i klika.
   */
  const compiled = async (draw: () => void) => {
    const { render } = renderer;
    renderer.render = (what, eye) => void renderer.compile(what, eye);
    try {
      draw();
    } finally {
      renderer.render = render;
    }
    /* `isReady` jest w three.js, brakuje go tylko w typach. */
    const programs = () => (renderer.info.programs ?? []) as unknown as { isReady(): boolean }[];
    while (!gone && !programs().every((program) => program.isReady())) await pause(16);
  };

  /** Start w krótkich krokach, każdy mieści się między klatkami. */
  const prepare = async () => {
    await pause();
    if (gone) return;
    await compiled(() => pmrem.fromScene(room, 0.015).dispose());
    if (gone) return;
    environment = pmrem.fromScene(room, 0.015);
    scene.environment = environment.texture;
    for (const geometry of solids) {
      await pause();
      if (gone) return;
      addCage(geometry);
    }
    await pause();
    if (!gone) await compiled(warm);
    if (gone) return;
    warm();
    await pause();
    prepared = true;
    if (!gone) run();
  };

  /* --- Lot klikniętego ekranu na podstronę --------------------------------- */
  let flight: Flight | null = null;

  const endFlight = () => {
    if (!flight) return;
    scene.remove(flight.mesh);
    (flight.mesh.material as Material).dispose();
    flight = null;
    delete document.documentElement.dataset.opening;
  };

  /** Znacznik `data-opening` mówi stronie, że scena przejęła kliknięcie (Cinema.tsx). */
  const onOpen = (event: Event) => {
    const { index, slug } = (event as CustomEvent<{ index: number; slug: string }>).detail;
    const panel = panels[index];
    if (flight || document.hidden || !panel?.screen.visible) return;
    const uniforms = Object.fromEntries(Object.entries(panel.uniforms).map(([name, { value }]) => [name, { value }]));
    uniforms.uOpacity.value = 1;
    const mesh = new Mesh(screenGeometry, panelMaterial(uniforms, false));
    panel.screen.updateWorldMatrix(true, false);
    panel.screen.matrixWorld.decompose(mesh.position, mesh.quaternion, mesh.scale);
    mesh.renderOrder = 5;
    scene.add(mesh);
    flight = { mesh, uniforms, slug, from: pose(mesh, uniforms), since: performance.now(), landing: false, done: false };
    document.documentElement.dataset.opening = slug;
  };

  const pose = (mesh: Mesh, uniforms: Panel["uniforms"]): Pose => ({
    position: mesh.position.clone(),
    turn: mesh.quaternion.clone(),
    scale: mesh.scale.clone(),
    round: uniforms.uRound.value as number,
    edge: uniforms.uEdge.value as number,
  });

  function drawFlight(now: number) {
    if (!flight) return;
    const { mesh, uniforms, slug } = flight;
    const image = document.querySelector<HTMLImageElement>(`[data-kadr="${slug}"] img`);
    const box = image?.getBoundingClientRect();
    if (box?.width && !flight.landing) Object.assign(flight, { landing: true, from: pose(mesh, uniforms), since: now });
    if ((flight.landing && !box?.width) || now - flight.since > 5000) return endFlight();

    /* Zanim podstrona się pojawi, cel jest przybliżony: szerokość treści,
       wysokość taka, jaką zwykle ma nagłówek realizacji. */
    const side = Math.max(width * 0.045, (width - 1600) / 2) + 16;
    const goal = box?.width
      ? { left: box.left, top: box.top, w: box.width, h: box.height }
      : { left: side, top: 430 + width * 0.17, w: width - side * 2, h: (width - side * 2) / 1.6 };
    const unit = (FLIGHT_Z * SPREAD) / height;
    const p = clamp((now - flight.since) / (flight.landing ? LANDING_MS : APPROACH_MS));
    const k = p * p * p * (p * (p * 6 - 15) + 10);
    const { from } = flight;
    mesh.position
      .set((goal.left + goal.w / 2 - width / 2) * unit, -(goal.top + goal.h / 2 - height / 2) * unit, -FLIGHT_Z)
      .lerpVectors(from.position, mesh.position, k);
    mesh.quaternion.identity().slerpQuaternions(from.turn, mesh.quaternion, k);
    /* Łuk ekranu prostuje się po drodze. */
    mesh.scale.set((goal.w * unit) / PANEL.w, (goal.h * unit) / PANEL.h, 0.001).lerpVectors(from.scale, mesh.scale, k);
    const round = ((image ? parseFloat(getComputedStyle(image).borderTopLeftRadius) || 0 : 8) * PANEL.w) / goal.w;
    uniforms.uRound.value = from.round + (round - from.round) * k;
    uniforms.uEdge.value = from.edge * (1 - k);

    /* Prawdziwe zdjęcie pojawia się na wierzchu dopiero, gdy jest wczytane. */
    if (p === 1 && image?.complete && !flight.done) {
      flight.done = true;
      delete document.documentElement.dataset.opening;
      setTimeout(endFlight, 320);
    }
  }

  const lenses = mountLenses(renderer, scene, camera);

  /* --- Klatka ------------------------------------------------------------- */
  const pointer = new Vector2();
  const cursor = new Vector2(-9999, -9999);
  const eased = new Vector2();
  const tint = new Color();
  const next = new Color();
  const HOME = "#0c5b3a";
  let width = 1;
  let height = 1;
  let clock = 0;
  let last = 0;
  let frame = 0;
  let scanAt = 0;
  let picks = -1;
  let ready = false;
  let prepared = false;
  let gone = false;
  const full = ratio;
  let pace = 16;
  let before = 0;
  let watched = 0;
  let settled = false;

  function drawReel(section: HTMLElement | null, arrival: number, dt: number) {
    if (section !== panelsFor) {
      if (section) buildPanels(section);
      else {
        clearPanels();
        panelsFor = null;
      }
    }
    reelGroup.visible = false;
    if (!section) return false;
    const box = section.getBoundingClientRect();
    const leaving = Math.max(0, height - box.bottom);
    if (arrival <= 0 || leaving >= height) return false;
    reelGroup.visible = true;

    const { position, enters } = reel(section, panels.length);
    const aspect = width / height;
    const seen = Math.max(PANEL.h / 0.56, PANEL.w / (0.56 * aspect));
    const distance = seen / SPREAD;
    const reach = 1 - arrival;
    reelGroup.position.set(
      seen * aspect * 0.17,
      seen * 0.075 + (leaving / height) * seen,
      -distance - reach * reach * 2400
    );
    panels.forEach(({ screen, mirror, uniforms }, k) => {
      const d = k - position;
      const near = Math.min(1.6, Math.abs(d));
      const shown = near < 1.5 && uniforms.uMap.value !== null;
      screen.visible = mirror.visible = shown;
      if (!shown) return;
      const x = d * seen * aspect * 1.2;
      const z = -near * 210;
      const turn = -Math.max(-1.2, Math.min(1.2, d)) * 0.75 - 0.13 + eased.x * 0.09;
      screen.position.set(x, 0, z);
      screen.rotation.set(eased.y * 0.05, turn, 0);
      mirror.position.set(x, -PANEL.h - 5, z);
      mirror.rotation.set(-eased.y * 0.05, turn, 0);
      mirror.scale.y = -1;
      const left = flight ? 1 - clamp((performance.now() - flight.since) / 260) : 1;
      uniforms.uOpacity.value = smooth(clamp(arrival * 1.6 - 0.3)) * clamp((1.5 - near) * 3) * left;
      if (flight && near < 0.5) screen.visible = false;
      uniforms.uDim.value = 1 - near * 0.45;
    });

    /* Światło w kolorze klienta. */
    const nodes = section.querySelectorAll<HTMLElement>("[data-screen]");
    next.set(HOME);
    nodes.forEach((node, k) => {
      const weight = k === 0 ? arrival : enters[k];
      if (weight > 0) next.lerp(tint.set(node.dataset.tint ?? HOME), weight);
    });
    next.lerp(tint.set(HOME), smooth(clamp((leaving / height) * 1.4)));
    wall.uTint.value.lerp(next, 1 - Math.exp(-dt * 9));
    wall.uGlow.value += (0.5 - wall.uGlow.value) * (1 - Math.exp(-dt * 6));
    return true;
  }

  function quality(pixels: number, glassScale: number) {
    ratio = pixels;
    renderer.transmissionResolutionScale = glassScale;
    renderer.setPixelRatio(ratio);
    resize();
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000 || 0, 1 / 20);
    /* Słabsza karta dostaje mniej pikseli. Gdy to nic nie daje, klatki ogranicza
       system (np. oszczędzanie baterii w Macu do 30 na sekundę), więc ostrość wraca. */
    pace += (Math.min(now - last, 100) - pace) * 0.06;
    last = now;
    clock += dt;
    if (!settled && ++watched > 60) {
      watched = 0;
      if (before && pace > before * 0.85) {
        settled = true;
        quality(full, 0.5);
      } else if (pace > 20 && ratio > 0.8) {
        before = pace;
        quality(Math.max(0.8, ratio * 0.7), 0.35);
      } else before = 0;
    }

    /* Znak: najbliższe środka miejsce, które widać. */
    let slot: HTMLElement | null = null;
    let best = Infinity;
    document.querySelectorAll<HTMLElement>("[data-mark]").forEach((node) => {
      const box = node.getBoundingClientRect();
      if (!box.width || box.bottom < -height * 0.4 || box.top > height * 1.4) return;
      const off = Math.abs(box.top + box.height / 2 - height / 2);
      if (off < best) {
        best = off;
        slot = node;
      }
    });
    const diveNode = document.querySelector<HTMLElement>("[data-dive]");
    let dive = 0;
    if (diveNode) {
      const box = diveNode.getBoundingClientRect();
      dive = clamp(-box.top / Math.max(1, box.height - height));
    }

    eased.lerp(pointer, 1 - Math.exp(-dt * 4));

    wall.uClock.value = clock;
    wall.uShift.value = scrollY * 0.08;
    wall.uCursor.value.lerp(cursor, 1 - Math.exp(-dt * 3));
    const cinema = document.querySelector<HTMLElement>("[data-cinema]");
    const showing = drawReel(cinema, smooth(clamp((dive - 0.42) / 0.58)), dt);

    drawFlight(now);

    const place = slot as HTMLElement | null;
    const inDive = Boolean(place && diveNode?.contains(place));
    mark.visible = Boolean(place) && !(inDive && dive > 0.97);
    if (place && mark.visible) {
      const box = place.getBoundingClientRect();
      const unit = (MARK_Z * SPREAD) / height;
      const scale = (box.width * unit) / MARK_WIDTH;
      const rush = inDive ? dive * dive * (1.6 - 0.6 * dive) : 0;
      mark.scale.setScalar(scale);
      mark.position.set(
        (box.left + box.width / 2 - width / 2) * unit * (1 - rush) + 11 * scale * rush,
        -(box.top + box.height / 2 - height / 2) * unit * (1 - rush) - 15 * scale * rush + Math.sin(clock * 0.8) * 2.4 * (1 - rush),
        -MARK_Z + rush * (MARK_Z + 60)
      );
      const calm = 1 - rush;
      tilt.rotation.y = (-0.4 + eased.x * 0.5 + Math.sin(clock * 0.45) * 0.07) * calm;
      tilt.rotation.x = (0.1 + eased.y * 0.28) * calm;
      tilt.rotation.z = Math.sin(clock * 0.35) * 0.02 * calm;
      const counts = place.dataset.mark === "picks" && picks >= 0;
      dots.forEach(({ mesh, material }, i) => {
        const beat = (((clock * 0.5 - i * 0.1) % 1) + 1) % 1;
        const wave = beat < 0.3 ? Math.sin((beat / 0.3) * Math.PI) : 0;
        mesh.position.y = counts ? 0 : wave * 4;
        const power = counts ? (picks > i ? 1 : 0) : 0.35 + wave * 0.65;
        material.emissive.lerp(tint.copy(unlit).lerp(lit, power), 1 - Math.exp(-dt * 10));
      });
    }

    if (scanAt >= 0) {
      const p = Math.min(1, (clock - scanAt) / SCAN_SECONDS);
      scan.uRadius.value = (1 - Math.pow(1 - p, 1.35)) * SCAN_REACH + 20;
      scan.uWire.value = Math.min(1, p / 0.06) * (1 - smooth(clamp((p - 0.7) / 0.3)));
      tubes.children.forEach((tube, i) => {
        const on = smooth(clamp((p - 0.45 - i * 0.12) / 0.25));
        tube.scale.y = Math.max(0.001, on * TUBES[i]);
      });
      dots.forEach(({ mesh }) => (mesh.visible = p > 0.62));
      if (p === 1) {
        scanAt = -1;
        scan.uRadius.value = 99999;
        dropCage();
      }
    }

    if (!showing) {
      const tinted = tintOnScreen(height);
      next.set(tinted ?? HOME);
      const drift = 1 - Math.exp(-dt * 4);
      wall.uTint.value.lerp(next, drift);
      /* Podstrona realizacji świeci tak samo jak jej kadr na głównej. */
      const glow = tinted ? 0.5 : place ? 0.85 : 0.4;
      wall.uGlow.value += (glow - wall.uGlow.value) * drift;
    }

    lenses.draw(width, height, ratio, wall.uCursor.value, wall.uGrain, flight ? [mark, reelGroup, flight.mesh] : [mark, reelGroup]);
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
  }

  function resize() {
    width = canvas.clientWidth || innerWidth;
    height = canvas.clientHeight || innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    wall.uAspect.value = width / height;
    wall.uSize.value.set(width, height);
  }
  const run = () => {
    cancelAnimationFrame(frame);
    if (document.hidden || !prepared) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const onPointer = (event: PointerEvent) => {
    if (cursor.x < -999) wall.uCursor.value.set(event.clientX, event.clientY);
    cursor.set(event.clientX, event.clientY);
    pointer.set((event.clientX / width) * 2 - 1, (event.clientY / height) * 2 - 1);
  };
  const onPicks = (event: Event) => {
    picks = (event as CustomEvent<number>).detail;
  };

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  addEventListener("pointermove", onPointer, { passive: true });
  addEventListener("stage:picks", onPicks);
  addEventListener("stage:open", onOpen);
  document.addEventListener("visibilitychange", run);
  resize();
  void prepare();

  return () => {
    gone = true;
    cancelAnimationFrame(frame);
    sizes.disconnect();
    removeEventListener("pointermove", onPointer);
    removeEventListener("stage:picks", onPicks);
    removeEventListener("stage:open", onOpen);
    document.removeEventListener("visibilitychange", run);
    dropCage();
    endFlight();
    clearPanels();
    lenses.dispose();
    spares.forEach(({ material }) => material.dispose());
    textures.forEach((texture) => texture.dispose());
    solids.forEach((geometry) => geometry.dispose());
    dots.forEach(({ geometry, material }) => {
      geometry.dispose();
      material.dispose();
    });
    [glass, metal, cageMaterial, ...tubeMaterials, wallMesh.material, boardMesh.material].forEach((m) => m.dispose());
    [tubeGeometry, screenGeometry, wallMesh.geometry, boardGeometry].forEach((g) => g.dispose());
    disposeRoom();
    environment?.dispose();
    pmrem.dispose();
    renderer.dispose();
  };
}
