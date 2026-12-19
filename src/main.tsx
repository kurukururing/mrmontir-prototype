import { useEffect, useState, useRef, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  ArrowUpRight,
  Maximize,
  Minimize,
  MousePointerClick,
  RotateCcw,
  CircleHelp,
  Grid2X2,
  Bike,
  Store,
  X,
  Search,
  ListTree,
  Layers,
  Play,
  Check,
  ArrowUpDown,
  Menu,
  Lightbulb,
  Navigation,
  Map as MapIcon,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "./style.css";
import {
  asset,
  screens,
  screenTitle,
  splash,
  isIntro,
  pad,
  stepFor,
  routeFor,
  routes,
  featured,
  chapters,
  mainCount,
  opening,
  exceptions,
  classify,
  maps,
  titles,
} from "./model";
import type { Mode } from "./model";
import { Player } from "./Player";

type Page = {
  id: string;
  route: number;
  serial: number;
  transition: number;
  y: number;
};
type DialogType = "guide" | "scenarios" | "steps" | "library";
const initial = location.hash.slice(1);
const firstId = Object.hasOwn(screens, initial) ? initial : opening;
const first: Page = {
  id: firstId,
  route: routeFor(firstId),
  serial: 1,
  transition: 0,
  y: 0,
};
const allIds = Object.keys(screens).sort((a, b) =>
  a.localeCompare(b, "id", { numeric: true }),
);
const modeName = { motor: "Pemilik Motor", bengkel: "Pemilik Bengkel" };
const info = [
  [
    MousePointerClick,
    "Ketuk di layar HP",
    "Gunakan tombol di layar seperti di aplikasi. Ketuk ruang kosong atau nyalakan petunjuk untuk melihat area interaktif.",
  ],
  [
    ArrowUpDown,
    "Gulir untuk melihat isi",
    "Geser ke atas di layar HP untuk membaca halaman panjang.",
  ],
  [
    Navigation,
    "Pilih jalur sendiri",
    "Pilih skenario atau langkah untuk melompat ke layar tertentu. Tombol Kembali mengikuti riwayat layar yang sudah dibuka.",
  ],
  [
    Lightbulb,
    "Simulasi sesuai Figma",
    "Sebagian tombol hanya berupa tampilan. Data, verifikasi, lokasi, kamera, dan pembayaran disimulasikan. Tombol peta dan email membuka aplikasi lain.",
  ],
] as const;

function App() {
  const [page, setPage] = useState<Page>(first);
  const { id, route } = page;
  const flow = routes[route];
  const mode = flow.mode;
  const step = stepFor(id, flow);
  const [modal, setModal] = useState<DialogType | null>(null);
  const [marks, setMarks] = useState(false);
  const [full, setFull] = useState(false);
  const [diagram, setDiagram] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Semua");
  const stack = useRef<Page[]>([]);
  const y = useRef(0),
    seq = useRef(1);

  const popup = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [trail, setTrail] = useState<string[]>([]);
  const [backdrop, setBackdrop] = useState<{
    src: string;
    offset: number;
    bar: number;
  } | null>(null);
  const [duration, setDuration] = useState(0);

  const close = () => setModal(null);
  function open(which: DialogType) {
    setDiagram(null);
    setQuery("");
    setFilter("Semua");
    setModal(which);
  }
  function show(next: string, r: number, ms = 180, save = true, scroll = 0) {
    if (!Object.hasOwn(screens, next)) return;
    close();
    if (save && next !== id && !(isIntro(next) && isIntro(id)))
      stack.current.push({ ...page, y: y.current });
    if (stack.current.length > 120) stack.current.shift();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motion = reduced ? 0 : ms;
    if (reduced && next === "A1.02") next = splash;
    const time = isIntro(next) ? motion : Math.min(motion, 300);
    setDuration(time);

    const source = screens[id];
    setBackdrop(
      time && !isIntro(next)
        ? {
            src: asset(source.img),
            offset: y.current / source.height,
            bar:
              source.nav && source.height > 844
                ? source.height - source.nav
                : 0,
          }
        : null,
    );

    if (r !== route || !save) setTrail([]);
    else if (!isIntro(next)) setTrail((t) => Array.from(new Set([...t, id])));
    y.current = scroll;
    setPage({
      id: next,
      route: r,
      serial: ++seq.current,
      transition: time,
      y: scroll,
    });
    history.replaceState(
      null,
      "",
      location.pathname + location.search + "#" + next,
    );
  }
  function jump(next: string, ms?: number) {
    const same =
      flow.ids.includes(next) ||
      (!/^A9a|^C8[b-e]/.test(next) &&
        flow.ids.some(
          (x) => x.replace(/[a-z].*$/, "") === next.replace(/[a-z].*$/, ""),
        ));
    show(
      next,
      same && classify(next) === mode ? route : routeFor(next, route),
      ms,
    );
  }
  function back() {
    const p = stack.current.pop();
    if (p) show(p.id, p.route, 155, false, p.y);
  }
  function select(r: number) {
    show(routes[r].ids[0], r);
  }
  function changeMode(m: Mode) {
    if (m === mode) return;
    const next = m === "motor" ? "B1" : "F3";
    show(next, m === "motor" ? 2 : 8);
  }
  function restart() {
    stack.current = [];
    show(opening, 0, 0, false);
  }
  function play() {
    close();
    show("A1.02", 0, screens[opening].zones[0].a[0].ms);
  }
  async function fullscreen() {
    if (full) {
      setFull(false);
      if (document.fullscreenElement)
        await document.exitFullscreen().catch(() => {});
    } else {
      setFull(true);
      if (document.fullscreenEnabled)
        await document
          .querySelector(".shell")
          ?.requestFullscreen()
          .catch(() => {});
    }
  }
  useEffect(() => {
    const changed = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.target instanceof HTMLInputElement ||
        e.repeat
      )
        return;
      const key = e.key.toLowerCase();
      if (modal) {
        if (key === "escape") close();
        return;
      }
      if (key === "escape" && full) void fullscreen();
      else if (key === "d") open("library");
      else if (key === "h") setMarks((m) => !m);
      else if (key === "r") restart();
      else if (key === "f") void fullscreen();
      else if (key === "arrowleft" || key === "backspace") {
        e.preventDefault();
        back();
      } else if (key === "?") open("guide");
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  });
  useLayoutEffect(() => {
    if (modal) {
      if (!popup.current?.open) popup.current?.showModal();
      body.current?.scrollTo(0, 0);
    } else popup.current?.close();
  }, [modal]);
  useEffect(() => {
    const current = rail.current?.querySelector<HTMLElement>(
      "[aria-current=step]",
    );
    if (current && rail.current)
      rail.current.scrollTop = Math.max(
        0,
        current.offsetTop - rail.current.clientHeight / 2,
      );
  }, [step, route]);
  function modeSelect() {
    return (
      <div className="modes" aria-label="Peran">
        {(["motor", "bengkel"] as const).map((m) => {
          const Icon = m === "motor" ? Bike : Store;
          return (
            <button
              key={m}
              aria-pressed={mode === m}
              onClick={() => changeMode(m)}
            >
              <Icon size={17} />
              <span>{modeName[m]}</span>
            </button>
          );
        })}
      </div>
    );
  }
  const menu = (
    <div className="menu-items">
      {featured[mode].map((i) => {
        const r = routes[i],
          Icon = r.icon;
        return (
          <button
            className="scenario"
            key={i}
            onClick={() => select(i)}
            aria-current={route === i ? "true" : undefined}
          >
            <Icon size={19} />
            <span>{r.title}</span>
            {route === i && <ChevronRight size={16} />}
          </button>
        );
      })}
    </div>
  );
  const stepList = (
    <div className="step-list">
      {flow.ids.map((key, i) => (
        <button
          key={key}
          onClick={() => show(key, route)}
          aria-current={step === i ? "step" : undefined}
          className={trail.includes(key) && i !== step ? "visited" : ""}
        >
          <span className="step-mark">
            {trail.includes(key) && i !== step ? <Check size={13} /> : i + 1}
          </span>
          <span>{flow.labels[i]}</span>
        </button>
      ))}
    </div>
  );
  function hintButton() {
    return (
      <button
        className="hints"
        role="switch"
        aria-checked={marks}
        onClick={() => setMarks(!marks)}
      >
        <MousePointerClick size={17} />
        Area interaktif
        <span className="switch" />
      </button>
    );
  }
  const lib = allIds.filter((k) => {
    if (filter === "Kondisi khusus" && !exceptions.has(k)) return false;
    if (filter === "Pemilik Motor" && !/^[A-E]/.test(k)) return false;
    if (filter === "Bengkel" && !/^[FG]/.test(k)) return false;
    return (k + " " + screens[k].name)
      .toLowerCase()
      .includes(query.toLowerCase().trim());
  });
  const heading =
    modal === "library" && diagram !== null
      ? titles[diagram]
      : modal === "guide"
        ? "Cara mencoba demo"
        : modal === "library"
          ? "Jelajahi layar"
          : modal === "steps"
            ? flow.title
            : "Pilih skenario";
  const replay = (
    <button className="replay" onClick={play}>
      <Play size={14} fill="currentColor" />
      {id === "A1.01" ? "Mulai animasi" : "Putar intro"}
    </button>
  );
  const isPlaying = isIntro(id) && id !== splash && id !== "A1.01";
  return (
    <div className={"shell" + (full ? " focus-mode" : "")}>
      <div className="aura" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <header>
        <button
          className="brand"
          onClick={() => show(opening, 0)}
          aria-label="Mr.Montir - kembali ke splash"
        >
          <img src={asset("2238-7614")} alt="" />
          <strong>
            <em>mr.</em>montir
          </strong>
        </button>
        {modeSelect()}
        <div className="head-actions">
          <button
            className="help"
            onClick={() => open("guide")}
            aria-label="Cara pakai"
          >
            <CircleHelp size={18} />
            <span>Cara pakai</span>
          </button>
          <button
            className="box"
            title="Layar penuh (F)"
            aria-label="Layar penuh"
            onClick={fullscreen}
          >
            <Maximize size={18} />
          </button>
        </div>
      </header>
      <main>
        <aside className="left">
          <div className="eyebrow">
            <span />
            Skenario demo
          </div>
          {menu}
          <button className="library-btn" onClick={() => open("library")}>
            <Grid2X2 size={18} />
            Semua layar <ArrowUpRight size={17} />
          </button>
        </aside>
        <section className="stage" aria-label="Prototipe ponsel">
          <div className="device">
            <i className="side-keys" />
            <i className="lock" />
            <div className="glass">
              <Player
                key={isIntro(id) ? "splash" : page.serial}
                id={id}
                serial={page.serial}
                hints={marks}
                paused={!!modal}
                jump={jump}
                back={back}
                y={page.y}
                remember={(v) => {
                  y.current = v;
                }}
                transition={page.transition}
              />
              {backdrop && (
                <div
                  key={page.serial + "cover"}
                  className="old"
                  aria-hidden="true"
                  onAnimationEnd={() => setBackdrop(null)}
                  style={{ animationDuration: duration + "ms" }}
                >
                  <img
                    src={backdrop.src}
                    alt=""
                    style={{
                      transform: "translateY(" + -100 * backdrop.offset + "%)",
                    }}
                  />
                  {backdrop.bar > 0 && (
                    <div
                      className="outgoing-nav"
                      style={{
                        aspectRatio: "390 / " + backdrop.bar,
                        backgroundImage: "url(" + backdrop.src + ")",
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
          {id === "A1.01" && (
            <span className="sr-only">Ketuk layar ponsel untuk memulai.</span>
          )}
        </section>
        <aside className="right">
          <div className="status">
            <span /> {isPlaying ? "Intro diputar" : "Sedang dibuka"}
          </div>
          <h1 aria-live="polite">
            {isPlaying ? "Splash screen" : screenTitle(id)}
          </h1>
          {isIntro(id) ? (
            <p>
              {id === "A1.01"
                ? "Ketuk layar ponsel untuk memutar animasi pembuka."
                : isPlaying
                  ? "Animasi pembuka Mr.Montir sedang diputar."
                  : "Ketuk tombol Mulai di layar ponsel untuk mencoba aplikasi."}
            </p>
          ) : (
            <p>
              {screens[id].name.includes(" | ")
                ? screens[id].name.split(" | ").slice(1).join(" · ")
                : flow.title}
            </p>
          )}
          <div className="control-row">
            <button
              className="box"
              title="Kembali (←)"
              aria-label="Kembali"
              disabled={!stack.current.length}
              onClick={back}
            >
              <ArrowLeft size={18} />
            </button>
            <button
              className="box"
              title="Ulang dari awal (R)"
              aria-label="Ulang dari awal"
              onClick={restart}
            >
              <RotateCcw size={17} />
            </button>
            {isIntro(id) && !isPlaying ? (
              replay
            ) : (
              <button className="replay" onClick={() => open("steps")}>
                <ListTree size={17} />
                Langkah
              </button>
            )}
          </div>
          <div className="progress-label">
            <span>Langkah demo</span>
            <span>
              {step < 0 ? "—" : pad(step + 1)} <i>/ {pad(flow.ids.length)}</i>
            </span>
          </div>
          <div className="track">
            <div
              style={{ width: ((step + 1) / flow.ids.length) * 100 + "%" }}
            />
          </div>
          <div className="rail" ref={rail}>
            {stepList}
          </div>
          {hintButton()}
        </aside>
      </main>
      <nav className="mobile-bar">
        <button aria-label="Skenario" onClick={() => open("scenarios")}>
          <Menu size={21} />
        </button>
        <button
          aria-label="Kembali"
          disabled={!stack.current.length}
          onClick={back}
        >
          <ArrowLeft size={20} />
        </button>
        {id === opening ? (
          <button
            className="mobile-step start-play"
            onClick={play}
            aria-label="Mulai animasi"
          >
            <Play size={15} fill="currentColor" />
            Putar
          </button>
        ) : (
          <button
            aria-label={"Langkah demo, " + screenTitle(id)}
            className="mobile-step"
            onClick={() => open("steps")}
          >
            <span>{screenTitle(id)}</span>
            <small>
              {step < 0 ? "Alur" : step + 1 + " / " + flow.ids.length}
            </small>
            <ChevronDown size={13} />
          </button>
        )}
        <button
          aria-label="Area interaktif"
          aria-pressed={marks}
          onClick={() => setMarks(!marks)}
        >
          <MousePointerClick size={20} />
        </button>
        <button aria-label="Ulang dari awal" onClick={restart}>
          <RotateCcw size={18} />
        </button>
      </nav>
      {full && (
        <button
          className="exit box"
          onClick={fullscreen}
          aria-label="Keluar layar penuh"
        >
          <Minimize size={18} />
        </button>
      )}
      <dialog
        ref={popup}
        onCancel={close}
        onClick={(e) => {
          if (e.target === popup.current) close();
        }}
        aria-labelledby="modal-title"
      >
        {modal && (
          <div className={"dialog-body " + modal}>
            <div className="modal-top">
              <h2 id="modal-title">{heading}</h2>
              <button className="box" aria-label="Tutup" onClick={close}>
                <X size={18} />
              </button>
            </div>
            <div className="body-scroll" ref={body}>
              {modal === "guide" && (
                <>
                  {info.map(([Icon, label, copy]) => (
                    <div className="tip" key={label}>
                      <Icon size={20} />
                      <div>
                        <b>{label}</b>
                        <p>{copy}</p>
                      </div>
                    </div>
                  ))}
                  <div className="shortcuts">
                    <kbd>D</kbd> Layar <kbd>H</kbd> Petunjuk <kbd>R</kbd> Ulang{" "}
                    <kbd>F</kbd> Fokus
                  </div>
                  <button className="primary" onClick={close}>
                    Mengerti
                  </button>
                </>
              )}
              {modal === "scenarios" && (
                <>
                  {modeSelect()}
                  {menu}
                  <div className="sheet-hints">{hintButton()}</div>
                  <button className="primary" onClick={() => open("library")}>
                    <Grid2X2 size={18} /> Semua layar & alur
                  </button>
                </>
              )}
              {modal === "steps" && (
                <>
                  {stepList}
                  <div className="sheet-hints">{hintButton()}</div>
                  <div className="options">
                    {replay}
                    <button
                      className="box"
                      onClick={restart}
                      aria-label="Ulang dari awal"
                    >
                      <RotateCcw size={16} />
                    </button>
                    <button className="replay" onClick={() => open("library")}>
                      Semua layar
                      <ArrowUpRight size={15} />
                    </button>
                  </div>
                </>
              )}
              {modal === "library" && diagram !== null && (
                <>
                  <div className="tools">
                    <button className="replay" onClick={() => setDiagram(null)}>
                      <ArrowLeft size={15} /> Semua alur
                    </button>
                    <button
                      className="box"
                      aria-label="Perkecil"
                      disabled={zoom <= 1}
                      onClick={() => setZoom(Math.max(1, zoom - 1))}
                    >
                      <ZoomOut size={17} />
                    </button>
                    <button
                      className="box"
                      aria-label="Perbesar"
                      disabled={zoom >= 14}
                      onClick={() => setZoom(Math.min(14, zoom + 1))}
                    >
                      <ZoomIn size={17} />
                    </button>
                  </div>
                  <div className="flow-map">
                    <img
                      alt={titles[diagram]}
                      style={{ width: zoom * 100 + "%" }}
                      src={asset(maps[diagram])}
                    />
                  </div>
                  <p className="caption">
                    Perbesar dan geser untuk menelusuri diagram dari Figma.
                  </p>
                  <button
                    className="primary"
                    onClick={() => select(chapters[diagram])}
                  >
                    <Play size={16} /> Buka skenario
                  </button>
                </>
              )}
              {modal === "library" && diagram === null && (
                <>
                  <label className="search">
                    <Search size={19} />
                    <input
                      type="search"
                      value={query}
                      placeholder="Cari layar atau kode, misalnya D3"
                      aria-label="Cari layar"
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                  <div className="chips">
                    {[
                      "Semua",
                      "Pemilik Motor",
                      "Bengkel",
                      "Kondisi khusus",
                    ].map((f) => (
                      <button
                        key={f}
                        aria-pressed={filter === f}
                        onClick={() => setFilter(f)}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  {!query && filter === "Semua" && (
                    <>
                      {[0, 1].map((group) => (
                        <div key={group}>
                          <h3>
                            <ListTree size={17} />{" "}
                            {group === 0 ? "Alur utama" : "Alur fitur"}
                          </h3>
                          <div className="chapters">
                            {chapters.map(
                              (r, i) =>
                                i < mainCount === (group === 0) && (
                                  <div className="chapter" key={i}>
                                    <button onClick={() => select(r)}>
                                      <small>
                                        {pad(i + 1 - group * mainCount)}
                                      </small>
                                      {titles[i]}
                                    </button>
                                    <button
                                      className="map-icon"
                                      aria-label={"Diagram " + titles[i]}
                                      title="Lihat diagram"
                                      onClick={() => {
                                        setDiagram(i);
                                        setZoom(1);
                                        body.current?.scrollTo(0, 0);
                                      }}
                                    >
                                      <MapIcon size={16} />
                                    </button>
                                  </div>
                                ),
                            )}
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                  <h3>
                    <Layers size={17} /> {lib.length} layar dan tahap animasi
                  </h3>
                  {lib.length === 0 && (
                    <p className="empty">
                      Layar tidak ditemukan. Coba kata kunci lain.
                    </p>
                  )}
                  <div className="catalogue">
                    {lib.map((k) => (
                      <button
                        key={k}
                        onClick={() => show(k, routeFor(k))}
                        aria-current={id === k ? "true" : undefined}
                      >
                        <code>{k}</code>
                        <span>{screens[k].name}</span>
                        <ChevronRight size={15} />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
