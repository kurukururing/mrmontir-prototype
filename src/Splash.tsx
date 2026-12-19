import { useLayoutEffect, useRef } from "react";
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
    ...rep(11, [445, 557, 1, 0, 0]),
    [445, 557, 1, 0, 1],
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
const TEXT_COLOR = (stage: number) => (stage <= 12 ? "#ffffff" : "#2449c7");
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
const EASE = {
  gentle: spring(SPRINGS.gentle),
  quick: spring(SPRINGS.quick),
  easeIn: "cubic-bezier(0.3, 0, 0.8, 0.15)",
  linear: "linear",
} as const;
// Menuju frame ke-n: durasi (ms) dan easing, dari interaksi Figma.
const TIMING: Record<number, [number, keyof typeof EASE]> = {
  2: [1022, "gentle"],
  3: [558, "quick"],
  4: [558, "quick"],
  5: [558, "quick"],
  6: [558, "quick"],
  7: [558, "quick"],
  8: [558, "quick"],
  9: [992, "quick"],
  10: [744, "quick"],
  11: [300, "easeIn"],
  12: [744, "quick"],
  13: [1022, "gentle"],
  14: [2044, "gentle"],
  15: [715, "linear"],
};

const css = (name: Name, stage: number) => {
  const [x, y, s, r, o] = STATES[name][stage - 1];
  const extra: Record<string, string> = {};
  if (name === "text") extra.color = TEXT_COLOR(stage);
  if (name === "home") extra.backgroundColor = HOME_COLOR(stage);
  return {
    transform: `translate(${x}px, ${y}px) rotate(${-r}deg) scale(${s})`,
    opacity: o,
    ...extra,
  };
};

let last = 0;
export const stageOf = (id: string) => Number(id.slice(3));

export function Splash({
  stage,
  scale,
  animate,
}: {
  stage: number;
  scale: number;
  animate: boolean;
}) {
  const from = useRef(
    animate && stage > 1 && last === stage - 1 ? stage - 1 : stage,
  );
  const els = useRef<Partial<Record<Name, HTMLElement | null>>>({});
  const names = Object.keys(STATES) as Name[];

  useLayoutEffect(() => {
    const play = from.current !== stage;
    const anims: Animation[] = [];
    if (play) {
      const [ms, ease] = TIMING[stage];
      for (const n of names) {
        const el = els.current[n];
        if (!el) continue;
        el.style.zIndex = String(zOf(n, stage));
        const a = css(n, from.current);
        const b = css(n, stage);
        if (JSON.stringify(a) === JSON.stringify(b)) continue;
        const anim = el.animate([a, b], {
          duration: ms,
          easing: EASE[ease],
          fill: "forwards",
        });
        anim.onfinish = () => {
          Object.assign(el.style, b, { opacity: String(b.opacity) });
          anim.cancel();
        };
        anims.push(anim);
      }
    }
    last = stage;
    return () => anims.forEach((a) => a.cancel());
  }, [stage]);

  const ref = (n: Name) => (el: HTMLElement | null) => {
    els.current[n] = el;
  };
  const style = (n: Name) => ({
    ...css(n, from.current),
    zIndex: zOf(n, from.current),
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
      <div ref={ref("brand")} className="sp brand" style={style("brand")}>
        <b className="mr">mr.</b>
        <b className="montir">montir</b>
      </div>
      <p ref={ref("text")} className="sp tagline" style={style("text")}>
        Satu bahasa antara pemilik
        <br />
        motor dan bengkel.
      </p>
      <i ref={ref("r4")} className="sp shine" style={style("r4")} />
      <div ref={ref("bar")} className="sp bar" style={style("bar")}>
        <img src="/splash/button.svg" alt="" draggable="false" />
      </div>
    </div>
  );
}
