import fields from "./fields.json";
import { drafts, key, otp, mileage, plate, phone, reason } from "./formState";
import type { Box } from "./model";

type Field = [
  string,
  number,
  number,
  number,
  number,
  string,
  number,
  number,
  number,
  number,
];
const byScreen = fields as unknown as Record<string, Field[]>;

export const clearDrafts = () => drafts.clear();
const digits: Field[] = [["OTP", 20, 238, 342, 60, "", 0, 0, 342, 60]];
export function editable(id: string): Field[] {
  // A modal covers the fields of the underlying screen.
  if (["A6a", "G3b", "G3c"].includes(id)) return [];
  return otp.test(id)
    ? digits
    : (byScreen[id] || []).filter(([label]) => !label.startsWith("Tanggal"));
}
export function ownsHit(id: string, [left, top, width, height]: Box) {
  return editable(id).some(
    ([, x, y, w, h]) =>
      left === x &&
      width === w &&
      top <= y &&
      top + height >= y + h &&
      height <= h + 48,
  );
}

export function displayValues(id: string) {
  const out: Record<string, string> = {};
  const motor = drafts.get("A8/Plat nomor"),
    km = drafts.get("B10/Kilometer") || drafts.get("A9/Kilometer");
  const model = drafts.get("A8/Model");
  if (model && /^[ABCE]/.test(id)) out["Vario 125"] = model;
  if (motor && plate.test(motor) && !id.startsWith("F"))
    out["B 4521 KXY"] = motor;
  if (km && /^[BE]/.test(id))
    for (const value of ["16.983", "28.450"]) {
      const total = Number(km).toLocaleString("id-ID");
      out[value] = total;
      out[value + " km"] = total + " km";
    }
  const number = drafts.get("A6/Nomor WhatsApp");
  if (otp.test(id) && number && phone.test(number))
    out["Kode dikirim ke +62 812 3456 7821."] =
      "Kode dikirim ke +62 " + number.replace(/^(62|0)/, "") + ".";
  return out;
}

// Every text layer covered by an editable control has one owner.
// Keep the original Figma border, surrounding labels, icons and units.
export function fieldText(id: string, outgoing = false) {
  const map: Record<string, string> = {};
  for (const [label, x, y, , , hint, dx, dy] of editable(id)) {
    const val = drafts.get(key(id, label));
    if (label === "OTP") {
      if (val !== undefined) map.otp = outgoing ? val : "";
    } else map[x + dx + "," + (y + dy)] = outgoing ? (val ?? hint) : "";
  }
  return map;
}

export function Fields({
  id,
  scale,
  refresh,
  submit,
}: {
  id: string;
  scale: number;
  refresh: () => void;
  submit: () => void;
}) {
  const list = editable(id);
  const isOtp = otp.test(id),
    km = mileage.test(id);
  if (!list.length) return null;
  return (
    <div
      className="fields"
      style={{ transform: "scale(" + scale + ")" }}
      onClick={(e) => e.stopPropagation()}
    >
      {list.map(([label, x, y, w, h, hint, dx, , tw, th]) => {
        const val = drafts.get(key(id, label));
        const example = /^(Contoh:|Ketik angka|\+62  xxx)/.test(hint);
        const value = val ?? (example ? "" : hint);
        const choices =
          label === "Model"
            ? ["Vario 125", "Vario 160", "BeAT"]
            : label === "Tahun"
              ? Array.from({ length: 27 }, (_, i) => String(2026 - i))
              : label === "Kota"
                ? ["Surabaya", "Sidoarjo", "Gresik"]
                : null;
        function change(text: string) {
          if (label === "Nomor WhatsApp")
            text = text.replace(/[^0-9]/g, "").slice(0, 15);
          if (km || isOtp)
            text = text.replace(/\D/g, "").slice(0, isOtp ? 6 : 7);
          if (label === "Plat nomor")
            text = text
              .toUpperCase()
              .replace(/[^A-Z0-9 ]/g, "")
              .slice(0, 11);
          drafts.set(key(id, label), text);

          refresh();
        }
        const multiline = (th > 20 && !km && !isOtp) || label === reason;
        const control = {
          "aria-label": label,
          value,
          style: {
            left: x + 2,
            top: y + 2,
            width: w - 4,
            height: h - 4,
            paddingLeft: dx - 2,
            paddingRight: Math.max(10, w - dx - tw - 2),
            fontSize: km ? 20 : 14,
          },
        };
        if (choices)
          return (
            <select
              key={label}
              {...control}
              onChange={(e) => change(e.target.value)}
            >
              {[...new Set([hint, ...choices])].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          );
        if (multiline)
          return (
            <textarea
              key={label}
              {...control}
              onChange={(e) => change(e.target.value)}
            />
          );
        if (isOtp)
          return (
            <div
              key={label}
              className="code-input"
              style={{ left: x, top: y, width: w, height: h }}
            >
              {Array.from({ length: 6 }, (_, i) => (
                <span aria-hidden key={i}>
                  {val?.[i]}
                </span>
              ))}
              <input
                aria-label={label}
                autoComplete="one-time-code"
                inputMode="numeric"
                value={value}
                onChange={(e) => change(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submit();
                }}
              />
            </div>
          );
        return (
          <input
            key={label}
            {...control}
            autoComplete="off"
            placeholder={example ? hint : undefined}
            inputMode={
              km
                ? "numeric"
                : label === "Nomor WhatsApp"
                  ? "tel"
                  : label === "Email"
                    ? "email"
                    : "text"
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
            }}
            onChange={(e) => change(e.target.value)}
          />
        );
      })}
    </div>
  );
}
