/**
 * Znak <P/> jako bryła: dymek i nawiasy wyciągnięte z geometrii logo.
 *
 * Wejście: fala skanu idzie z lewego dolnego rogu. Najpierw rysuje siatkę,
 * za nią zostaje gotowa powierzchnia. Po skanie siatka jest usuwana.
 * Ładowane leniwie z Mark3D, więc three.js nie obciąża pierwszego widoku.
 */

import {
  BufferGeometry,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  LineSegments,
  Mesh,
  MeshPhysicalMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  Shape,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  WireframeGeometry,
  NormalBlending,
  NeutralToneMapping,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { TessellateModifier } from "three/examples/jsm/modifiers/TessellateModifier.js";

const CENTER = new Vector2(122, 66);
const SCAN_SECONDS = 2.6;
const SCAN_REACH = 330;

const at = (x: number, y: number) => new Vector2(x - CENTER.x, CENTER.y - y);

/** Dymek P — ta sama ścieżka co w logo. */
function bubbleShape() {
  const s = new Shape();
  const go = (x: number, y: number) => at(x, y);
  const arc = (c1: number[], c2: number[], end: number[]) => {
    const [a, b, e] = [go(c1[0], c1[1]), go(c2[0], c2[1]), go(end[0], end[1])];
    s.bezierCurveTo(a.x, a.y, b.x, b.y, e.x, e.y);
  };
  const line = (x: number, y: number) => s.lineTo(go(x, y).x, go(x, y).y);
  const k = 24 * 0.4477;
  s.moveTo(go(88, 18).x, go(88, 18).y);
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
function strokeShape(points: Vector2[], width: number) {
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

function extrude(shape: Shape, depth: number, bevel: number) {
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 8,
    curveSegments: 20,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

export function mountMark(canvas: HTMLCanvasElement, onReady: () => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  /* Neutralne odwzorowanie: zieleń z logo zostaje zielenią z logo. */
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.03);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.75;

  const camera = new PerspectiveCamera(26, 1, 10, 2000);
  camera.position.set(0, 0, 420);

  const sun = new DirectionalLight(0xffffff, 2.6);
  sun.position.set(-130, 210, 260);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -190, right: 190, top: 170, bottom: -170, near: 50, far: 700 });
  sun.shadow.radius = 9;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 1.2;
  scene.add(sun);

  const uniforms = {
    uOrigin: { value: new Vector3(-150, -110, 40) },
    uRadius: { value: 0 },
    uWire: { value: 0 },
    uColor: { value: new Color("#0b2318") },
  };

  const material = (color: string, roughness: number) => {
    const m = new MeshPhysicalMaterial({ color, roughness, clearcoat: 1, clearcoatRoughness: 0.12 });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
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
    return m;
  };

  const green = material("#14b80e", 0.3);
  const white = material("#ffffff", 0.22);
  const dark = material("#0b2318", 0.3);

  const tilt = new Group();
  const float = new Group();
  float.add(tilt);
  scene.add(float);

  const solids: BufferGeometry[] = [];
  const add = (geometry: BufferGeometry, m: MeshPhysicalMaterial) => {
    const mesh = new Mesh(geometry, m);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    solids.push(geometry);
    tilt.add(mesh);
    return mesh;
  };

  add(extrude(bubbleShape(), 30, 7), white);
  add(extrude(strokeShape([at(48, 34), at(20, 64), at(48, 94)], 15), 20, 5), green);
  add(extrude(strokeShape([at(182, 16), at(160, 112)], 15), 20, 5), green);
  add(extrude(strokeShape([at(196, 34), at(224, 64), at(196, 94)], 15), 20, 5), green);

  /* Trzy kropki „piszą" jak w komunikatorze. */
  const dots = [106, 123, 140].map((x) => {
    const geometry = new SphereGeometry(7, 32, 24);
    geometry.scale(1, 1, 0.75);
    geometry.translate(at(x, 51).x, at(x, 51).y, 23);
    return add(geometry, dark);
  });

  /* Ściana za znakiem widoczna tylko tam, gdzie pada cień. */
  const wallMaterial = new ShadowMaterial({ color: "#0b2318", opacity: 0 });
  const wall = new Mesh(new PlaneGeometry(900, 700), wallMaterial);
  wall.position.z = -62;
  wall.receiveShadow = true;
  scene.add(wall);

  const cageMaterial = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    vertexShader: `varying vec3 vScan;
      void main(){ vScan = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vScan; uniform vec3 uOrigin; uniform vec3 uColor; uniform float uRadius; uniform float uWire;
      void main(){
        float d = distance(vScan, uOrigin);
        float rim = exp(-pow((d - uRadius) / 26.0, 2.0));
        float trail = smoothstep(uRadius + 4.0, uRadius - 60.0, d) * 0.35;
        gl_FragColor = vec4(uColor, (rim + trail) * uWire);
      }`,
  });
  let cage: Group | null = null;

  const pointer = new Vector2();
  const eased = new Vector2();
  let scanAt = -1;
  let clock = 0;
  let last = 0;
  let frame = 0;
  let visible = true;
  let ready = false;

  function buildCage() {
    if (cage) return;
    cage = new Group();
    const tessellate = new TessellateModifier(16, 4);
    for (const geometry of solids) {
      const dense = tessellate.modify(geometry.clone());
      const lines = new LineSegments(new WireframeGeometry(dense), cageMaterial);
      dense.dispose();
      cage.add(lines);
    }
    tilt.add(cage);
  }

  function dropCage() {
    if (!cage) return;
    cage.children.forEach((line) => (line as LineSegments).geometry.dispose());
    tilt.remove(cage);
    cage = null;
  }

  function replay() {
    buildCage();
    scanAt = clock;
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000 || 0, 1 / 30);
    last = now;
    clock += dt;

    if (scanAt >= 0) {
      const p = Math.min(1, (clock - scanAt) / SCAN_SECONDS);
      const e = 1 - Math.pow(1 - p, 1.35);
      uniforms.uRadius.value = e * SCAN_REACH + 20;
      const fade = Math.min(1, Math.max(0, (p - 0.72) / 0.28));
      uniforms.uWire.value = Math.min(1, p / 0.06) * (1 - fade * fade * (3 - 2 * fade));
      wallMaterial.opacity = 0.3 * Math.max(0, (p - 0.35) / 0.65);
      if (p === 1) {
        scanAt = -1;
        uniforms.uRadius.value = 9999;
        dropCage();
      }
    }

    eased.lerp(pointer, 1 - Math.exp(-dt * 5));
    tilt.rotation.y = -0.42 + eased.x * 0.55 + Math.sin(clock * 0.5) * 0.05;
    tilt.rotation.x = 0.12 + eased.y * 0.32;
    tilt.rotation.z = Math.sin(clock * 0.4) * 0.02;
    float.position.y = Math.sin(clock * 0.9) * 3;
    dots.forEach((dot, i) => {
      const beat = (clock * 0.55 - i * 0.09) % 1;
      dot.position.y = beat < 0.28 ? Math.sin((beat / 0.28) * Math.PI) * 6 : 0;
    });

    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    /* Znak zawsze mieści się w kadrze, także w wąskim. */
    camera.position.z = Math.max(420, 588 / camera.aspect);
    camera.updateProjectionMatrix();
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  const onPointer = (event: PointerEvent) => {
    pointer.set((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1);
  };
  const sizes = new ResizeObserver(resize);
  const views = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });

  sizes.observe(canvas);
  views.observe(canvas);
  addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", sync);
  resize();
  replay();

  return {
    replay,
    dispose() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
      removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", sync);
      dropCage();
      solids.forEach((geometry) => geometry.dispose());
      wall.geometry.dispose();
      [green, white, dark, wallMaterial, cageMaterial].forEach((m) => m.dispose());
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
