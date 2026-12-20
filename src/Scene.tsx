import { memo, type CSSProperties } from "react";
import data from "./layers.json";

// Local Figma coordinates. Identical styles and child lists share a table entry.
type Layer = [number, number, number, number, number, number | null];
type Paint = {
  font?: string;
  blur?: number;
  ring?: [number, number, number];
  photo?: [string, number, number[]?];
  b?: string;
  s?: string;
  l?: number | number[];
  d?: number;
  k?: number | string | number[];
  c?: number;
  r?: number;
  a?: number;
  v?: string[];
  line?: number;
  e?: [number, number, number, number, string][];
  t?: string;
  f?: [number, number, number, number, string, string];
  strike?: number;
};
const { styles, roots } = data as unknown as {
  styles: (Layer[] | Paint)[];
  roots: Record<string, Layer>;
};
const px = (v: number[]) => v.map((x) => x + "px").join(" ");
function render(
  node: Layer,
  index: number,
  values: Record<string, string>,
  textAt: Record<string, string>,
  parentX = 0,
  parentY = 0,
) {
  const [x, y, w, h, i, list] = node;
  const ax = parentX + x,
    ay = parentY + y;
  const p = styles[i] as Paint;
  const style: CSSProperties = {
    position: "absolute",
    left: x,
    top: y,
    width: w,
    height: h,
    opacity: p.a,
    transform: p.r ? "rotate(" + -p.r + "deg)" : undefined,
    transformOrigin: "0 0",
  };
  if (p.v && p.b?.includes("gradient("))
    return (
      <div
        key={index}
        style={{
          ...style,
          background: p.b,
          clipPath: 'path("' + p.v.join(" ") + '")',
        }}
      />
    );
  if (p.v || p.line)
    return (
      <svg
        key={index}
        style={{ ...style, overflow: "visible" }}
        width={w}
        height={h}
      >
        {(p.v || ["M0 0 L" + w + " " + h]).map((path, j) => (
          <path
            key={j}
            d={path}
            fill={p.b || "none"}
            fillRule="evenodd"
            stroke={p.s}
            strokeWidth={typeof p.l === "number" ? p.l : 1}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={p.d ? "4 4" : undefined}
          />
        ))}
      </svg>
    );
  if (p.blur) {
    if (p.blur > 0) style.filter = "blur(" + p.blur + "px)";
    else style.backdropFilter = "blur(" + -p.blur + "px)";
  }
  if (p.f) {
    if (p.font)
      style.fontFamily = p.font.includes("Mono")
        ? "monospace"
        : p.font + ", sans-serif";
    const [size, weight, line, tracking, align, vertical] = p.f;
    const lh = line || Math.round(size * 1.26);
    const replacement =
      ay === 254 && "otp" in textAt && /^\d$/.test(p.t || "")
        ? (textAt.otp[Math.floor((ax - 20) / 58.5)] ?? "")
        : textAt[ax + "," + ay];
    if (replacement === "") return null;
    const content =
      replacement ??
      values[p.t || ""] ??
      p.t?.replaceAll("Vario 125", values["Vario 125"] ?? "Vario 125");
    const single = h < lh * 1.6;
    return (
      <span
        key={index}
        style={{
          ...style,
          overflow: replacement !== undefined ? "hidden" : undefined,
          color: p.b || "#0e1424",
          fontSize: size,
          fontWeight: weight,
          lineHeight: lh + "px",
          letterSpacing: tracking,
          whiteSpace: single ? "pre" : "pre-wrap",
          textAlign:
            align === "C" ? "center" : align === "R" ? "right" : "left",
          display: "flex",
          flexDirection: "column",
          justifyContent:
            vertical === "C"
              ? "center"
              : vertical === "B"
                ? "flex-end"
                : "flex-start",
          textDecoration: p.strike ? "line-through" : undefined,
        }}
      >
        <span>{content}</span>
      </span>
    );
  }
  style.background = p.b;
  if (p.ring) {
    const [start, angle, inner] = p.ring;
    style.background =
      "conic-gradient(from " +
      start +
      "deg," +
      p.b +
      " " +
      angle +
      "deg,transparent 0)";
    style.maskImage =
      "radial-gradient(closest-side,transparent " +
      (inner - 1) +
      "%,black " +
      inner +
      "%)";
  }
  const photo = p.photo;
  const [sx, sy, left, top] = photo?.[2] || [1, 1, 0, 0];
  style.borderRadius = Array.isArray(p.k) ? px(p.k) : p.k;
  style.overflow = p.c ? "hidden" : undefined;
  style.boxShadow = p.e
    ?.map(([x, y, b, s, c]) => px([x, y, b, s]) + " " + c)
    .join(",");
  const kids = list === null ? null : (styles[list] as Layer[]);
  return (
    <div key={index} style={style}>
      {photo && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            opacity: photo[1],
            backgroundImage: "url(/art/" + photo[0] + ".webp)",
            backgroundPosition: photo[2]
              ? px([(-left * w) / sx, (-top * h) / sy])
              : "center",
            backgroundSize: photo[2] ? px([w / sx, h / sy]) : "cover",
            backgroundRepeat: "no-repeat",
          }}
        />
      )}
      {kids?.map((child, j) => render(child, j, values, textAt, ax, ay))}
      {p.s && (
        <i
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            borderStyle: p.d ? "dashed" : "solid",
            borderColor: p.s,
            borderWidth: Array.isArray(p.l) ? px(p.l) : (p.l ?? 1),
          }}
        />
      )}
    </div>
  );
}
export const Scene = memo(function Scene({
  id,
  width,
  offset = 0,
  values = {},
  textAt = {},
}: {
  id: string;
  width: number;
  offset?: number;
  textAt?: Record<string, string>;
  values?: Record<string, string>;
}) {
  const root = roots[id];
  return (
    <div
      className="scene"
      style={{
        width: root[2],
        height: root[3],
        position: "absolute",
        left: 0,
        top: 0,
        pointerEvents: "none",
        transformOrigin: "0 0",
        transform:
          "scale(" + width / root[2] + ") translateY(" + -offset + "px)",
      }}
    >
      {render(root, 0, values, textAt)}
    </div>
  );
});
