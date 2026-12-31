import { TAU, clamp, mix, smooth } from "./moon";
import { bake, scene, vertex } from "./shaders";

/**
 * One moon for the whole site. It flies between `.slot` elements as they pass mid-screen.
 * A slot describes the moon it wants with data attributes:
 *   data-k        what kind of slot it is
 *   data-age      phase, 0 to 1 (0.5 is full)
 *   data-lo/la    which part faces us, in degrees
 *   data-label    record label image; turns the moon into vinyl
 *   data-playing  spins the record
 */

export type Frame = {
  time: number;
  calm: boolean;
  /** Pointer position, 0 to 1. `moved` is 0 until a mouse has been used. */
  pointer: { x: number; y: number; moved: number };
  moon: { x: number; y: number; r: number; lo: number; la: number };
  /** Kind of the slot the moon is resting in, or null while it travels. */
  at: string | null;
};

type Listener = (frame: Frame) => void;
type Look = { age: number; lo: number; la: number; g: number; q: number };
type Place = { x: number; y: number; r: number };
type State = Look & Place & { a: number };

const RAD = Math.PI / 180;
const LOOK_KEYS = ["age", "lo", "la", "g", "q"] as const;
const listeners = new Set<Listener>();
let wakeEngine = () => {};
let flyEngine = () => {};

/**
 * Runs on every drawn frame. Returns an unsubscribe function.
 * Use it in a layout effect: those clean up before the next frame, so a listener never outlives its elements.
 */
export function onFrame(listener: Listener) {
  listeners.add(listener);
  wakeEngine();
  return () => void listeners.delete(listener);
}

/** Call after a page change so the moon travels to its new place instead of jumping. */
export const flyMoon = () => flyEngine();

type View = { night: number; time: number; scroll: number; spin: number };

function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl || gl.isContextLost()) return null;

  const program = (fragment: string) => {
    const p = gl.createProgram()!;
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
    }
    gl.bindAttribLocation(p, 0, "a");
    gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  };

  const texture = (unit: number, w: number, h: number) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };

  const bakeProgram = program(bake);
  const sceneProgram = program(scene);
  if (!bakeProgram || !sceneProgram) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const large = innerWidth > 640 && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096;
  const [w, h] = large ? [4096, 2048] : [2048, 1024];
  const surface = texture(0, w, h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, surface, 0);
  texture(1, 1, 1);

  // Only the near side is ever seen, so bake just that, in strips to keep each GPU job short.
  gl.useProgram(bakeProgram);
  gl.viewport(0, 0, w, h);
  gl.enable(gl.SCISSOR_TEST);
  for (let i = 0; i < 8; i++) {
    gl.scissor(w * 0.12, (h * i) / 8, w * 0.76, h / 8);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.flush();
  }
  gl.disable(gl.SCISSOR_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.activeTexture(gl.TEXTURE0);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

  gl.useProgram(sceneProgram);
  const u = (name: string) => gl.getUniformLocation(sceneProgram, name);
  const at = {
    R: u("R"), M: u("M"), P: u("P"), N: u("N"), T: u("T"), G: u("G"),
    A: u("A"), S: u("S"), D: u("D"), Q: u("Q"), W: u("W"),
  };
  gl.uniform1i(u("X"), 0);
  gl.uniform1i(u("L"), 1);

  return {
    label(image: HTMLImageElement) {
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    },
    draw(s: State, view: View) {
      const d = Math.min(devicePixelRatio || 1, innerWidth > 1500 ? 1.5 : 2);
      const width = Math.round(innerWidth * d);
      const height = Math.round(innerHeight * d);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(at.R, width, height);
      gl.uniform3f(at.M, s.x * d, height - s.y * d, s.r * d);
      gl.uniform3f(at.P, s.age, s.lo, s.la);
      gl.uniform1f(at.N, view.night);
      gl.uniform1f(at.T, view.time);
      gl.uniform1f(at.G, s.g);
      gl.uniform1f(at.A, s.a);
      gl.uniform1f(at.S, view.scroll);
      gl.uniform1f(at.D, d);
      gl.uniform1f(at.Q, s.q);
      gl.uniform1f(at.W, view.spin % TAU);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/** Starts the sky on a canvas. Returns a function that stops it. */
export function startSky(canvas: HTMLCanvasElement) {
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const slots = document.getElementsByClassName("slot") as HTMLCollectionOf<HTMLElement>;
  const jobs = document.getElementsByClassName("job") as HTMLCollectionOf<HTMLElement>;
  const stopper = new AbortController();
  const { signal } = stopper;

  let renderer = createRenderer(canvas);
  root.classList.toggle("nogl", !renderer);

  let raf = 0;
  let last = 0;
  let current: Look | null = null;
  let shown: State | null = null;
  /** Where the moon is along the page: slot index, plus how far it has gone towards the next one. */
  let way: number | null = null;
  let flight: (State & { start: number }) | null = null;
  let spin = 0.6;
  let speed = 0;
  let label = "";
  const pointer = { x: 0.3, y: 0.4, moved: 0 };

  const isDark = () => root.dataset.theme === "dark";
  let night = isDark() ? 1 : 0;
  let nightFrom = night;
  let nightTo = night;
  let nightStart = -1;

  const wake = () => {
    if (!raf && !signal.aborted) raf = requestAnimationFrame(frame);
  };

  const showLabel = (src: string) => {
    if (src === label) return;
    label = src;
    const image = new Image();
    image.onload = () => {
      if (label !== src) return;
      renderer?.label(image);
      wake();
    };
    image.src = src;
  };

  /** While Work is on screen the moon wanes from one job to the next. */
  const workAge = () => {
    const middle = innerHeight / 2;
    const list = [...jobs].map((el) => {
      const box = el.getBoundingClientRect();
      return { age: Number(el.dataset.age), y: box.top + box.height / 2 - middle };
    });
    if (!list.length) return 0.5;
    const i = list.findLastIndex((job) => job.y <= 0);
    if (i < 0) return list[0].age;
    if (i === list.length - 1) return list[i].age;
    const [a, b] = [list[i], list[i + 1]];
    return mix(a.age, b.age, smooth(0.25, 0.75, -a.y / (b.y - a.y)));
  };

  const lookOf = ({ dataset: d }: HTMLElement): Look => ({
    age: d.k === "work" ? workAge() : Number(d.age ?? 0.5),
    lo: Number(d.lo ?? 0) * RAD,
    la: Number(d.la ?? 0) * RAD,
    g: d.label ? 1 : 0,
    q: 0,
  });

  function frame(ms: number) {
    raf = 0;
    const still = calm.matches;
    const dt = Math.min(0.1, (ms - last) / 1000 || 0.016);
    last = ms;

    const nightT = nightStart < 0 ? 1 : clamp((ms - nightStart) / 1700);
    night = mix(nightFrom, nightTo, nightT * nightT * (3 - 2 * nightT));

    const places = [...slots]
      .map((el) => ({ el, box: el.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 0)
      .map(({ el, box }) => ({
        el,
        x: box.left + box.width / 2,
        y: box.top + box.height / 2,
        r: box.width / 2,
      }));

    let far = 0;
    let at: string | null = null;
    let state: State;

    if (places.length) {
      // Near the end of the page the focus line drops, so the last slot always gets its turn.
      const toEnd = root.scrollHeight - innerHeight - scrollY;
      const focus = (innerHeight / 2) * (1 + 0.8 * smooth(innerHeight * 0.6, 0, toEnd));
      const i = Math.max(0, places.findLastIndex((p) => p.y - focus <= 2));
      const next = places[i + 1];
      let goal = i;
      let swap = false;
      if (next && places[i].y - focus <= 2) {
        const gap = next.y - places[i].y;
        const gone = (focus - places[i].y) / gap;
        // Far apart, it sets with one slot and rises with the next, changing over while out of sight.
        swap = gap > innerHeight * 2.2;
        goal += swap ? Math.round(gone) : smooth(0.18, 0.82, gone);
      }
      if (way === null || still || swap) way = goal;
      way = mix(clamp(way, goal - 1, goal + 1), goal, 1 - Math.exp(-dt * 9));
      if (Math.abs(goal - way) < 0.0005) way = goal;
      far += Math.abs(goal - way);

      const leg = clamp(Math.floor(way), 0, places.length - 1);
      const a = places[leg];
      const b = places[Math.min(leg + 1, places.length - 1)];
      const q = a === b ? 0 : way - leg;

      const from = lookOf(a.el);
      const to = lookOf(b.el);
      const want = { ...from };
      for (const key of LOOK_KEYS) want[key] = mix(from[key], to[key], q);
      if (a.el.dataset.k === "read" || b.el.dataset.k === "read") {
        const end = document.querySelector(".fin")?.getBoundingClientRect().top ?? Infinity;
        want.q = 1 - smooth(innerHeight * 1.15, innerHeight * 0.6, end);
      }
      want.lo += (pointer.x - 0.5) * 0.16 * pointer.moved;
      want.la += (pointer.y - 0.5) * 0.12 * pointer.moved;

      current ??= { ...want };
      // Dragging past new moon should carry on round, not rewind the whole month.
      const turn = want.age - current.age;
      if (a.el.dataset.k === "hero" && q < 0.01 && Math.abs(turn) > 0.5) current.age += Math.sign(turn);
      const ease = still ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of LOOK_KEYS) {
        far += Math.abs(want[key] - current[key]);
        current[key] = mix(current[key], want[key], ease);
      }

      // The moon sets and rises again while day turns to night.
      const dip = nightT < 1 ? Math.sin(Math.PI * nightT) ** 2 * innerHeight * 0.95 : 0;
      const crossing = innerWidth <= 640 || Math.abs(a.x - b.x) > innerWidth * 0.3;
      state = {
        ...current,
        x: mix(a.x, b.x, q),
        y: mix(a.y, b.y, q) + dip,
        r: mix(a.r, b.r, q),
        a: crossing ? 1 - 0.9 * Math.sin(Math.PI * q) : 1,
      };
      if (!dip) at = (q < 0.12 ? a.el.dataset.k : q > 0.88 ? b.el.dataset.k : null) ?? null;

      if (flight) {
        const t = smooth(0, 1, (ms - flight.start) / 1000);
        if (t >= 1 || still) flight = null;
        else {
          at = null;
          for (const key of ["x", "y", "r"] as const) state[key] = mix(flight[key], state[key], t);
        }
      }

      const record = places.find((p) => p.el.dataset.label)?.el;
      if (record?.dataset.label) showLabel(record.dataset.label);
      const playing = record?.dataset.playing === "true" && !still;
      speed = mix(speed, playing ? 1 : 0, 1 - Math.exp(-dt * 2.4));
      spin += dt * 3.49 * speed;
    } else {
      state = { age: 0.5, lo: 0, la: 0, g: 0, q: 0, x: 0, y: 0, r: 1, a: 0 };
    }

    shown = state;
    const time = still ? 0 : ms / 1000;
    renderer?.draw(state, { night, time, scroll: scrollY, spin });
    if (!document.hidden && (!still || far > 0.001 || nightT < 1)) wake();
    for (const listener of listeners) listener({ time, calm: still, pointer, moon: state, at });
  }

  wakeEngine = wake;
  flyEngine = () => {
    if (shown?.a) flight = { ...shown, start: performance.now() };
    way = null;
    wake();
  };

  const observer = new MutationObserver(() => {
    const target = isDark() ? 1 : 0;
    if (target !== nightTo) {
      nightFrom = night;
      nightTo = target;
      nightStart = calm.matches ? -1 : performance.now();
    }
    wake();
  });
  observer.observe(root, {
    subtree: true,
    attributes: true,
    attributeFilter: ["data-theme", "data-age", "data-lo", "data-label", "data-playing"],
  });

  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      pointer.moved = 1;
      pointer.x = e.clientX / innerWidth;
      pointer.y = e.clientY / innerHeight;
      wake();
    },
    { signal, passive: true },
  );
  addEventListener("scroll", wake, { signal, passive: true });
  addEventListener("resize", wake, { signal });
  document.addEventListener("visibilitychange", wake, { signal });
  calm.addEventListener("change", wake, { signal });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); renderer = null; }, { signal });
  canvas.addEventListener("webglcontextrestored", () => { renderer = createRenderer(canvas); label = ""; wake(); }, { signal });

  wake();
  return () => {
    stopper.abort();
    observer.disconnect();
    cancelAnimationFrame(raf);
    wakeEngine = () => {};
    flyEngine = () => {};
  };
}
