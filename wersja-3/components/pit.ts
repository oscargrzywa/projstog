/**
 * Fizyka klocków (matter-js). Ciała są odbiciem przycisków z DOM-u:
 * silnik liczy pozycje, a my ustawiamy im `transform`.
 */

import { Bodies, Body, Composite, Constraint, Engine, Sleeping } from "matter-js";

export type PitHandle = { sync: (picked: string[]) => void; dispose: () => void };

const WALL = 400;
const DRAG_SLOP = 6;
const STEP = 1000 / 60;

export function mountPit(
  pit: HTMLElement,
  tray: HTMLElement,
  events: { onDrop: (id: string) => void; onOver: (over: boolean) => void }
): PitHandle {
  const engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1.25 } });
  const world = engine.world;
  let width = pit.clientWidth;
  const height = pit.clientHeight;

  const pieces = [...pit.querySelectorAll<HTMLElement>(".block-piece")].map((node, index) => {
    const w = node.offsetWidth;
    const h = node.offsetHeight;
    const body = Bodies.rectangle(0, 0, w, h, {
      chamfer: { radius: 12 },
      restitution: 0.22,
      friction: 0.55,
      frictionAir: 0.012,
      density: 0.0012,
    });
    return { node, body, w, h, index, inside: false };
  });

  const still = { isStatic: true, friction: 0.8 };
  const floor = Bodies.rectangle(0, height + WALL / 2, 8000, WALL, still);
  const left = Bodies.rectangle(-WALL / 2, 0, WALL, 8000, still);
  const right = Bodies.rectangle(width + WALL / 2, 0, WALL, 8000, still);
  Composite.add(world, [floor, left, right]);

  /* Klocki spadają po kolei, w różnych miejscach i pod różnym kątem. */
  const drop = (piece: (typeof pieces)[number], order: number) => {
    const room = Math.max(0, width - piece.w);
    const x = piece.w / 2 + room * ((piece.index * 0.618) % 1);
    Body.setPosition(piece.body, { x, y: -piece.h - order * 70 });
    Body.setAngle(piece.body, (((piece.index * 37) % 21) - 10) / 45);
    Body.setVelocity(piece.body, { x: 0, y: 0 });
    Body.setAngularVelocity(piece.body, 0);
    Sleeping.set(piece.body, false);
    Composite.add(world, piece.body);
    piece.inside = true;
  };

  const paint = () => {
    for (const { node, body, w, h, inside } of pieces) {
      if (!inside) continue;
      node.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
    }
  };

  /* Mocno przechylony klocek prostuje się w locie, żeby napis dało się czytać. */
  const upright = () => {
    for (const { body, inside } of pieces) {
      if (!inside || body.isSleeping || Math.cos(body.angle) > 0.88) continue;
      Body.setAngularVelocity(body, body.angularVelocity * 0.93 - Math.sin(body.angle) * 0.008);
    }
  };

  pit.dataset.live = "true";

  let frame = 0;
  let last = performance.now();
  let pending = 0;
  let visible = true;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    /* Stały krok: szybkość spadania nie zależy od odświeżania ekranu,
       a silnik nie dostaje resztek czasu, na których gubi prędkość. */
    pending += Math.min(now - last, 60);
    last = now;
    while (pending >= STEP) {
      upright();
      Engine.update(engine, STEP);
      pending -= STEP;
    }
    paint();
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  /* --- Rzucanie myszą ---------------------------------------------------- */
  let grab: { piece: (typeof pieces)[number]; hook: Constraint; x: number; y: number; moved: boolean } | null = null;
  let blockClick = false;

  const local = (event: PointerEvent) => {
    const box = pit.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const overTray = (event: PointerEvent) => {
    const box = tray.getBoundingClientRect();
    return event.clientX > box.left && event.clientX < box.right && event.clientY > box.top && event.clientY < box.bottom;
  };

  const down = (event: PointerEvent) => {
    blockClick = false;
    if (event.pointerType === "touch" || event.button !== 0) return;
    const piece = pieces.find((item) => item.node === event.target);
    if (!piece?.inside) return;
    const point = local(event);
    const offset = { x: point.x - piece.body.position.x, y: point.y - piece.body.position.y };
    const hook = Constraint.create({ pointA: point, bodyB: piece.body, pointB: offset, length: 0, stiffness: 0.16, damping: 0.12 });
    Composite.add(world, hook);
    grab = { piece, hook, x: event.clientX, y: event.clientY, moved: false };
  };
  const move = (event: PointerEvent) => {
    if (!grab) return;
    if (!grab.moved && Math.hypot(event.clientX - grab.x, event.clientY - grab.y) > DRAG_SLOP) {
      grab.moved = true;
      grab.piece.node.dataset.held = "true";
      /* Niesiony klocek przechodzi nad innymi i przez ściankę do dymka. */
      grab.piece.body.collisionFilter.mask = 0;
    }
    Sleeping.set(grab.piece.body, false);
    grab.hook.pointA = local(event);
    if (grab.moved) events.onOver(overTray(event));
  };
  const up = (event: PointerEvent) => {
    if (!grab) return;
    const { piece, hook, moved } = grab;
    grab = null;
    Composite.remove(world, hook);
    delete piece.node.dataset.held;
    piece.body.collisionFilter.mask = 0xffffffff;
    events.onOver(false);
    if (!moved) return;
    blockClick = true;
    if (event.type === "pointerup" && overTray(event)) {
      events.onDrop(piece.node.dataset.id ?? "");
      return;
    }
    /* Puszczony poza skrzynią wraca do niej od góry. */
    const { x, y } = piece.body.position;
    if (x < 0 || x > width || y > height) {
      Composite.remove(world, piece.body);
      drop(piece, 0);
    }
  };
  const click = (event: MouseEvent) => {
    if (!blockClick) return;
    blockClick = false;
    event.preventDefault();
    event.stopPropagation();
  };

  pit.addEventListener("pointerdown", down);
  addEventListener("pointermove", move);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
  addEventListener("click", click, true);

  const sizes = new ResizeObserver(() => {
    if (pit.clientWidth === width) return;
    width = pit.clientWidth;
    Body.setPosition(right, { x: width + WALL / 2, y: 0 });
    pieces.forEach(({ body, w }) => {
      Sleeping.set(body, false);
      if (body.position.x > width - w / 2) Body.setPosition(body, { x: Math.max(w / 2, width - w / 2), y: body.position.y });
    });
  });
  sizes.observe(pit);
  const views = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  });
  views.observe(pit);
  document.addEventListener("visibilitychange", run);

  pieces.filter((p) => p.node.dataset.picked !== "true").forEach((piece, order) => drop(piece, order));
  paint();
  run();

  return {
    sync(picked) {
      for (const piece of pieces) {
        const out = picked.includes(piece.node.dataset.id ?? "");
        if (out && piece.inside) {
          Composite.remove(world, piece.body);
          piece.inside = false;
          pieces.forEach(({ body }) => Sleeping.set(body, false));
        } else if (!out && !piece.inside) {
          drop(piece, 0);
        }
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
      pit.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      removeEventListener("click", click, true);
      document.removeEventListener("visibilitychange", run);
      delete pit.dataset.live;
      pieces.forEach(({ node }) => node.removeAttribute("style"));
      Composite.clear(world, false);
      Engine.clear(engine);
    },
  };
}
