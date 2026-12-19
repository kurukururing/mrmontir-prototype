import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { asset, screens, variants, screenTitle, isIntro } from "./model";
import type { Box, Zone, Command } from "./model";
import { RefreshCcw } from "lucide-react";
import { Splash, stageOf } from "./Splash";

type Props = {
  id: string;
  serial: number;
  hints: boolean;
  paused: boolean;
  jump: (key: string, ms?: number) => void;
  back: () => void;
  y: number;
  remember: (y: number) => void;
  transition: number;
};
type Patch = {
  box: Box;
  image?: string;
  chip?: boolean;
  focus?: boolean;
  text?: string;
  duration?: number;
};
const preload = (src: string) => {
  const img = new Image();
  img.src = src;
};
const place = ([x, y, w, h]: Box, height: number, width = 390) => ({
  left: (x / width) * 100 + "%",
  top: (y / height) * 100 + "%",
  width: (w / width) * 100 + "%",
  height: (h / height) * 100 + "%",
});
function nextLabel(z: Zone) {
  const move = z.a.find((t) => t.to || t.back);
  return (
    (z.label === "Button" && move?.to ? screenTitle(move.to) : z.label) ||
    "Kontrol"
  );
}
const vars = new Map<string, boolean>();
export function Player({
  id,
  serial,
  hints,
  paused,
  jump,
  back,
  y,
  remember,
  transition,
}: Props) {
  const s = screens[id],
    [loaded, setReady] = useState(false),
    [error, setError] = useState(false);
  const view = useRef<HTMLDivElement>(null);
  const [patches, setPatches] = useState<Record<string, Patch>>({});
  const [flash, setFlash] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [below, setBelow] = useState(false);
  const [size, setSize] = useState(390);
  const fired = useRef(new Set<string>());
  const press = useRef<[number, number]>([0, 0]);

  const nav = s.nav && s.height > 844 ? s.nav : 0;
  const bodyH = nav || s.height;
  const lastSource = useRef("");
  const preloaded = useRef(false);
  const intro = isIntro(id);
  const [settled, setSettled] = useState(0);
  const ready = intro ? settled === serial : loaded;
  useLayoutEffect(() => {
    fired.current.clear();
    preloaded.current = false;
  }, [serial]);
  const trigger = useCallback(
    (z: Zone, cmds: Command[], parent?: string) => {
      const target = cmds.find((a) => a.to || a.url || a.back);
      for (const a of cmds) if (a.set) vars.set(a.set, !!a.value);
      if (target?.to) {
        jump(target.to, target.ms);
        return;
      }
      if (target?.back) {
        back();
        return;
      }
      if (target?.url) {
        if (target.url.startsWith("mailto:")) location.href = target.url;
        else window.open(target.url, "_blank", "noopener,noreferrer");
        return;
      }
      const change =
        cmds.find((a) => a.variant || a.single) ||
        cmds.find((a) => a.chip !== undefined || a.focus);
      if (!change) return;
      setPatches((old) => {
        const key = parent || z.group || z.id;
        const prior = old[key];
        const next = { ...old };
        if (change.chip !== undefined) {
          const selected = old[z.id];
          if (change.single && z.group) {
            for (const m of s.zones.filter(
              (m) => m.group === z.group && m.text,
            )) {
              next[m.id] = { box: m.b, chip: m.id === z.id, text: m.text };
            }
          } else if (selected) delete next[z.id];
          else next[z.id] = { box: z.b, chip: change.chip, text: z.text };
        } else if (change.focus) {
          next[key] = { box: z.b, focus: true };
        } else if (change.variant) {
          const v = variants[change.variant];
          if (!v) return old;
          const [l, t, w, h] = prior?.box || z.anchor || z.b;
          const scaled = (v.h * w) / v.w;
          const height = Math.abs(h - scaled) < 12 ? h : scaled;
          next[key] = {
            box: [l, t, w, height],
            image: change.variant,
            duration: change.ms,
          };
        }
        return next;
      });
    },
    [s, jump, back],
  );
  const onAction = useRef(trigger);
  useLayoutEffect(() => {
    onAction.current = trigger;
  });
  useLayoutEffect(() => {
    const el = view.current;
    if (!el) return;
    const measure = () => {
      setSize(el.getBoundingClientRect().width);
      setBelow(el.scrollHeight - el.scrollTop - el.clientHeight > 9);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    el.scrollTop = (y * el.clientWidth) / 390;

    return () => {
      ro.disconnect();
    };
  }, []);
  useEffect(() => {
    if (!ready || preloaded.current) return;
    preloaded.current = true;
    const targets = new Set<string>();
    if (id === "A1.15") targets.add(s.img);
    for (const z of s.zones)
      for (const a of z.a) {
        if (a.to && screens[a.to] && !isIntro(a.to))
          targets.add(screens[a.to].img);
        if (a.variant) targets.add(a.variant);
      }
    [...targets].slice(0, 6).forEach((k) => preload(asset(k)));
  }, [s, id, ready, intro]);
  useEffect(() => {
    if (!ready || paused) return;
    const times: number[] = [];
    const schedule = (z: Zone, parent?: string) => {
      for (const a of z.a) {
        if (a.wait === undefined || fired.current.has(z.id)) continue;
        const wait = a.wait;
        times.push(
          window.setTimeout(() => {
            fired.current.add(z.id);
            onAction.current(z, [a], parent);
          }, wait),
        );
      }
    };
    for (const z of s.zones) schedule(z);
    for (const [key, patch] of Object.entries(patches)) {
      if (patch.image)
        for (const z of variants[patch.image].zones) schedule(z, key);
    }
    return () => times.forEach(clearTimeout);
  }, [s, paused, patches, ready, transition, intro]);
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(false), 760);
    return () => clearTimeout(t);
  }, [flash]);
  function zone(z: Zone, h: number, offset = 0, w = 390, group?: string) {
    const tap = z.a.filter((a) => a.wait === undefined && !a.drag);
    const drag = z.a.filter((a) => a.drag);
    if (!tap.length && !drag.length) return null;
    const [l, t, b, d] = z.b;
    if (l >= w || t >= h + offset || b <= 0 || d <= 0) return null;
    const full = b >= w * 0.96 && d > h * 0.93;
    return (
      <button
        type="button"
        key={z.id}
        aria-label={id === "A1.01" ? "Mulai animasi" : nextLabel(z)}
        data-hit={z.id}
        className={
          "hit" +
          (full ? " whole" : "") +
          (tap.length && tap.every((a) => a.set) ? " variable" : "")
        }
        style={place([l, t - offset, b, d], h, w)}
        onPointerDown={(ev) => {
          press.current = [ev.clientX, ev.clientY];
        }}
        onPointerUp={(ev) => {
          if (
            drag.length &&
            Math.hypot(
              ev.clientX - press.current[0],
              ev.clientY - press.current[1],
            ) > 22
          )
            trigger(z, drag, group);
        }}
        onClick={(ev) => {
          ev.stopPropagation();
          if (tap.length) trigger(z, tap, group);
        }}
      />
    );
  }
  const layer = (p: Patch, key: string) => {
    const v = p.image && variants[p.image];
    const interactive =
      v && v.zones.some((z) => z.a.some((a) => a.wait === undefined));
    return (
      <div
        key={key}
        className={
          "patch" +
          (p.focus ? " focus" : "") +
          (p.chip === true ? " selected" : "") +
          (p.chip === false ? " unselected" : "")
        }
        style={{
          ...place(p.box, bodyH),
          pointerEvents: interactive ? "auto" : "none",
        }}
      >
        {p.chip !== undefined && (
          <span style={{ fontSize: (size * 13) / 390 }}>{p.text}</span>
        )}
        {v && p.image && (
          <>
            <img src={asset(p.image)} draggable="false" alt="" />
            {v.zones.map((z) => zone(z, v.h, 0, v.w, key))}
          </>
        )}
      </div>
    );
  };
  const src = asset(s.img) + (attempt ? "?try=" + attempt : "");
  const navH = ((s.height - nav) * size) / 390;
  return (
    <div
      className={
        "player" +
        (flash || hints ? " show-hits" : "") +
        (ready ? " ready" : "")
      }
      data-screen={id}
      data-view={serial}
      data-error={error || undefined}
      onClick={() => {
        setPatches((old) =>
          Object.fromEntries(Object.entries(old).filter(([, v]) => !v.focus)),
        );
        setFlash(true);
      }}
    >
      <div
        className="scrollport"
        ref={view}
        style={{ bottom: nav ? navH : 0 }}
        onScroll={(e) => {
          const el = e.currentTarget;
          remember((el.scrollTop * 390) / el.clientWidth);
          setBelow(el.scrollHeight - el.scrollTop - el.clientHeight > 9);
        }}
      >
        <div className="canvas" style={{ aspectRatio: "390 / " + bodyH }}>
          {intro ? (
            <Splash
              stage={stageOf(id)}
              scale={size / 390}
              transition={transition}
              serial={serial}
              paused={paused}
              onSettled={setSettled}
            />
          ) : (
            <img
              draggable="false"
              className="app-art"
              src={src}
              alt={s.name}
              style={{ height: (s.height / bodyH) * 100 + "%" }}
              onError={() => {
                setError(true);
              }}
              onLoad={(e) => {
                if (lastSource.current === src) return;
                lastSource.current = src;
                setError(false);
                setReady(true);
                if (view.current) {
                  const el = view.current;
                  setBelow(
                    el.scrollHeight - el.scrollTop - el.clientHeight > 9,
                  );
                }
              }}
            />
          )}
          {ready &&
            s.zones.filter((z) => z.b[1] < bodyH).map((z) => zone(z, bodyH))}
          {Object.entries(patches).map(([key, p]) => layer(p, key))}
        </div>
      </div>
      {nav > 0 && (
        <div className="nav-slice" style={{ height: navH }}>
          <img
            src={src}
            draggable="false"
            alt=""
            style={{ height: (s.height / (s.height - nav)) * 100 + "%" }}
          />
          {s.zones
            .filter((z) => z.b[1] >= nav)
            .map((z) => zone(z, s.height - nav, nav))}
        </div>
      )}
      {ready && below && (
        <div className="more" style={{ bottom: nav ? navH + 5 : 22 }} />
      )}
      {!intro && !ready && !error && (
        <div className="loader" role="status" aria-label="Memuat layar" />
      )}
      {error && (
        <button
          type="button"
          className="retry"
          onClick={(e) => {
            e.stopPropagation();
            setError(false);
            setAttempt((a) => a + 1);
          }}
        >
          <RefreshCcw size={18} /> Muat ulang layar
        </button>
      )}
    </div>
  );
}
