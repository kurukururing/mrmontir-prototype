import { useLayoutEffect, useRef } from "react";
import { screens, pad } from "./model";
import { WRENCH_L, WRENCH_S } from "./splashShapes";

/*
 * Splash Mr.Montir dibangun ulang dari 15 frame Figma (A1 Splash 01-15).
 * Setiap layer punya posisi, skala, rotasi, dan opasitas per frame, lalu
 * berpindah antarframe seperti Smart Animate: durasi, jeda, dan easing diambil
 * dari interaksi Figma (spring Gentle/Quick, Ease in, Linear).
 */

type St = [x: number, y: number, scale: number, rot: number, opacity: number];
type Name =
  | "bolt1"
  | "bolt2"
  | "r1"
  | "logo"
  | "brand"
  | "r5"
  | "text"
  | "r4"
  | "bar"
  | "status"
  | "home";

const rep = (n: number, s: St): St[] => Array.from({ length: n }, () => s);
const BOLT = (d: number) => d / 100;
// Rotasi dalam derajat versi Figma (positif = berlawanan arah jarum jam).
const A = 46.14185617245394;
const B = 21.103672361617917;

const STATES: Record<Name, St[]> = {
  bolt1: [
    [-276, -49, BOLT(942), 0, 1],
    ...rep(8, [175, 402, BOLT(40), 0, 1]),
    [70, 388, BOLT(68), 0, 1],
    [292, 402, BOLT(40), 0, 1],
    [-9, 820, BOLT(40), 0, 1],
    ...rep(3, [-300, 529, BOLT(622), 0, 1]),
  ],
  bolt2: [
    ...rep(11, [484, -170, BOLT(382), 0, 0]),
    [484, -170, BOLT(382), 0, 1],
    ...rep(3, [308, -170, BOLT(382), 0, 1]),
  ],
  r1: [
    [133.87, 953.95, 1, A, 0],
    [133.87, 953.95, 1, A, 1],
    [121, 427.95, 1, A, 1],
    [124, 395.42, 1, B, 1],
    [121, 427.95, 1, A, 1],
    [124, 395.42, 1, B, 1],
    [121, 427.95, 1, A, 1],
    [124, 395.42, 1, B, 1],
    ...rep(7, [443, 964.42, 1, B, 1]),
  ],
  logo: [
    ...rep(2, [111, -209, 1, 0, 0]),
    [111, -209, 1, 0, 1],
    ...rep(2, [111, -129, 1, 0, 1]),
    ...rep(2, [111, 25, 1, 0, 1]),
    ...rep(8, [111, 197, 1, 0, 1]),
  ],
  brand: [...rep(10, [0, 398, 1, 0, 0]), ...rep(5, [0, 398, 1, 0, 1])],
  r5: [
    ...rep(11, [9, 995.99, 1, B, 0]),
    [9, 995.99, 1, B, 1],
    ...rep(3, [9, 595.99, 1, B, 1]),
  ],
  text: [
    ...rep(11, [486, 547, 1, 0, 0]),
    [486, 547, 1, 0, 1],
    ...rep(3, [78, 458, 1, 0, 1]),
  ],
  r4: [
    ...rep(12, [348.53, -512, 1, -37.169240248315404, 0]),
    [348.53, -512, 1, -37.169240248315404, 1],
    [665.53, 403, 1, -37.169240248315404, 1],
    [804.53, 394, 1, -37.169240248315404, 1],
  ],
  bar: [...rep(13, [0, 810, 1, 0, 0]), [0, 810, 1, 0, 1], [0, 617, 1, 0, 1]],
  status: rep(15, [0, 0, 1, 0, 1]),
  home: rep(15, [0, 810, 1, 0, 1]),
};

const HOME_COLOR = (stage: number) => (stage <= 14 ? "#0e1424" : "#ffffff");

// Urutan tumpukan (bawah ke atas) per frame, mengikuti urutan layer di Figma.
const ORDER: [number, Name[]][] = [
  [1, ["status", "home", "bolt1"]],
  [2, ["status", "home", "r1", "bolt1"]],
  [3, ["status", "home", "bolt1", "r1", "logo"]],
  [11, ["status", "home", "r1", "logo", "brand", "bolt1"]],
  [
    12,
    ["status", "home", "r1", "logo", "brand", "bolt1", "bolt2", "text", "r5"],
  ],
  [
    13,
    [
      "bolt2",
      "status",
      "home",
      "r1",
      "logo",
      "brand",
      "bolt1",
      "r4",
      "text",
      "r5",
    ],
  ],
  [
    14,
    [
      "bolt2",
      "status",
      "home",
      "r1",
      "logo",
      "brand",
      "bolt1",
      "r4",
      "bar",
      "text",
      "r5",
    ],
  ],
  [
    15,
    [
      "bolt2",
      "status",
      "r1",
      "logo",
      "brand",
      "bolt1",
      "r5",
      "bar",
      "r4",
      "home",
      "text",
    ],
  ],
];
const zOf = (name: Name, stage: number) => {
  let list = ORDER[0][1];
  for (const [from, names] of ORDER) if (stage >= from) list = names;
  return list.indexOf(name) + 1;
};

// Spring Figma (stiffness, damping, mass), dinormalisasi ke durasi interaksi.
const SPRINGS = {
  gentle: [100, 15, 1],
  quick: [300, 20, 1],
} as const;
function spring([k, c, m]: readonly [number, number, number]) {
  const dt = 1 / 1000;
  const xs: number[] = [];
  let x = 0;
  let v = 0;
  let settle = 0;
  for (let i = 0; i < 6000; i++) {
    const a = (-k * (x - 1) - c * v) / m;
    v += a * dt;
    x += v * dt;
    xs.push(x);
    if (Math.abs(x - 1) > 0.001 || Math.abs(v) > 0.01) settle = i;
  }
  const n = Math.min(xs.length - 1, settle + 1);
  const steps = 64;
  const pts = Array.from({ length: steps + 1 }, (_, i) => {
    const v = i === steps ? 1 : xs[Math.round((i / steps) * n)];
    return +v.toFixed(4);
  });
  return "linear(" + pts.join(", ") + ")";
}
// Use the same exported transition as navigation, including its duration.
const EASE: Record<string, string> = {
  GENTLE: spring(SPRINGS.gentle),
  QUICK: spring(SPRINGS.quick),
  EASE_IN: "cubic-bezier(0.3, 0, 0.8, 0.15)",
  LINEAR: "linear",
};
const fallback: Record<string, string> = {
  GENTLE: "cubic-bezier(.22,.8,.32,1.05)",
  QUICK: "cubic-bezier(.2,.88,.3,1.15)",
};

const css = (name: Name, stage: number) => {
  const [x, y, s, r, o] = STATES[name][stage - 1];
  const extra: Record<string, string> = {};
  if (name === "text")
    extra.filter =
      stage <= 12 ? "brightness(0) invert(1)" : "brightness(1) invert(0)";
  if (name === "home") extra.backgroundColor = HOME_COLOR(stage);
  return {
    transform: `translate(${x}px, ${y}px) rotate(${-r}deg) scale(${s})`,
    opacity: o,
    ...extra,
  };
};

export const stageOf = (id: string) => Number(id.slice(3));

type Props = {
  stage: number;
  scale: number;
  transition: number;
  paused: boolean;
  serial: number;
  onSettled: (serial: number) => void;
};

export function Splash({
  stage,
  scale,
  transition,
  paused,
  serial,
  onSettled,
}: Props) {
  const els = useRef<Partial<Record<Name, HTMLElement | null>>>({});
  const playing = useRef<Animation[]>([]);
  const ready = useRef<Promise<unknown> | null>(null);

  // Keep all nodes mounted. The target style also serves as the static fallback.
  useLayoutEffect(() => {
    let active = true;
    const list: Animation[] = [];
    playing.current = list;
    const previous =
      stage > 1 ? screens["A1." + pad(stage - 1)].zones[0].a[0] : undefined;
    const from =
      previous && transition && transition === previous.ms ? stage - 1 : stage;
    const curve = previous?.ease ?? "LINEAR";
    const easing = CSS.supports("animation-timing-function", EASE[curve])
      ? EASE[curve]
      : (fallback[curve] ?? "linear");
    if (!ready.current) {
      const images = Object.values(els.current).filter(
        (n): n is HTMLImageElement => n instanceof HTMLImageElement,
      );
      ready.current = Promise.allSettled(images.map((img) => img.decode()));
    }
    if (from !== stage) {
      for (const name of Object.keys(STATES) as Name[]) {
        const el = els.current[name];
        if (!el) continue;
        const a = css(name, from),
          b = css(name, stage);
        if (JSON.stringify(a) === JSON.stringify(b)) continue;
        const motion = el.animate([a, b], {
          duration: transition,
          easing,
          fill: "backwards",
        });
        motion.pause();
        list.push(motion);
      }
    }
    // Resolve only after every moving layer has finished, then begin the hold.
    Promise.all([ready.current, ...list.map((anim) => anim.finished)])
      .then(() => {
        if (active) onSettled(serial);
      })
      .catch(() => {
        /* Navigation cancels the old animations. */
      });
    return () => {
      active = false;
      list.forEach((anim) => anim.cancel());
    };
  }, [stage, serial, transition, onSettled]);
  useLayoutEffect(() => {
    let active = true;
    const sync = () => {
      if (!active) return;
      for (const anim of playing.current) {
        if (anim.playState === "finished") continue;
        if (paused || document.hidden) anim.pause();
        else anim.play();
      }
    };
    ready.current?.then(sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", sync);
    };
  }, [serial, paused]);

  const ref = (n: Name) => (el: HTMLElement | null) => {
    els.current[n] = el;
  };
  const style = (n: Name) => ({
    ...css(n, stage),
    zIndex: zOf(n, stage),
  });
  const wrench = (w: { w: number; h: number; d: string }) => (
    <svg width={w.w} height={w.h} viewBox={`0 0 ${w.w} ${w.h}`} aria-hidden>
      <path d={w.d} fill="#2f5bea" />
    </svg>
  );
  return (
    <div
      className="splash"
      aria-hidden
      style={{ transform: `scale(${scale})` }}
    >
      <img
        ref={ref("status")}
        className="sp status"
        src="/splash/status.svg"
        alt=""
        draggable="false"
        style={style("status")}
      />
      <i ref={ref("home")} className="sp home" style={style("home")} />
      <i ref={ref("bolt2")} className="sp bolt b2" style={style("bolt2")} />
      <i ref={ref("bolt1")} className="sp bolt b1" style={style("bolt1")} />
      <div ref={ref("r1")} className="sp wrench" style={style("r1")}>
        {wrench(WRENCH_S)}
      </div>
      <div ref={ref("r5")} className="sp wrench" style={style("r5")}>
        {wrench(WRENCH_L)}
      </div>
      <img
        ref={ref("logo")}
        className="sp logo"
        src="/splash/logo.svg"
        alt=""
        draggable="false"
        style={style("logo")}
      />
      <img
        ref={ref("brand")}
        className="sp wordmark"
        style={style("brand")}
        src="/splash/2238-7615.webp"
        alt=""
      />
      <img
        ref={ref("text")}
        className="sp tagline"
        style={style("text")}
        src="/splash/2238-7848.webp"
        alt=""
      />
      <i ref={ref("r4")} className="sp shine" style={style("r4")} />
      <img
        ref={ref("bar")}
        className="sp bar"
        style={style("bar")}
        src="/splash/2238-7622.webp"
        alt=""
      />
    </div>
  );
}
