import { useState } from "react";
import fields from "./fields.json";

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
const drafts = new Map<string, string>();
export const clearDrafts = () => drafts.clear();
const key = (id: string, label: string) =>
  (id.match(/^[A-Z]\d+/)?.[0] || id) + "/" + label;
const otp = /^A7[b-c]?$/;
const plate = /^[A-Z]{1,2}\s?[1-9]\d{0,3}\s?[A-Z]{1,3}$/;
const mileage = /^(A9a|B10a)/;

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
  return out;
}
export function routeInput(id: string, to: string) {
  if (
    otp.test(id) &&
    to === "A8" &&
    drafts.has("A7/OTP") &&
    drafts.get("A7/OTP")?.length !== 6
  )
    return "A7b";
  const p = drafts.get(key(id, "Plat nomor"));
  if (p !== undefined && !plate.test(p)) {
    if (to === "A8d") return "A8g";
    if (to === "G1" && id === "F8") return "F8a";
  }
  const email = drafts.get("E3/Email");
  if (
    id === "E3a" &&
    to === "E3" &&
    email !== undefined &&
    !/^\S+@\S+\.\S+$/.test(email)
  )
    return "E3a2";
  return to;
}

export function Fields({
  id,
  scale,
  jump,
}: {
  id: string;
  scale: number;
  jump: (to: string) => void;
}) {
  const [, refresh] = useState(0);
  const isOtp = otp.test(id);
  const list: Field[] = isOtp
    ? [["OTP", 20, 238, 342, 60, "", 0, 0, 342, 60]]
    : byScreen[id] || [];
  if (!list.length || id === "A6a") return null;
  const get = (label: string) => drafts.get(key(id, label));
  const km = mileage.test(id),
    phone = /^A6[b-c]?$/.test(id),
    shop = /^F1[b-c]?$/.test(id);
  const next =
    km && Number(get("Kilometer")) > 0 && !id.endsWith("3")
      ? id.replace(/2$/, "") + "3"
      : phone && (get("Nomor WhatsApp") || "").length >= 9 && id !== "A6c"
        ? "A6c"
        : shop && id !== "F1c" && get("Alamat")?.trim()
          ? "F1c"
          : id === "A8g" && plate.test(get("Plat nomor") || "")
            ? "A8g2"
            : id === "F8a" && plate.test(get("Plat nomor") || "")
              ? "F8"
              : id === "E3a2" && /^\S+@\S+\.\S+$/.test(get("Email") || "")
                ? "E3a"
                : id === "G3d" && get("Alasan untuk pelanggan (wajib)")?.trim()
                  ? "G3e"
                  : null;
  const proceed = () => {
    if (next)
      jump(km ? (id.startsWith("B") ? "B1" : "A10") : phone ? "A7" : next);
    else if (isOtp && get("OTP")?.length === 6) jump("A8");
  };
  return (
    <div
      className="fields"
      style={{ transform: "scale(" + scale + ")" }}
      onClick={(e) => e.stopPropagation()}
    >
      {list.map(([label, x, y, w, h, hint, dx, dy, tw, th]) => {
        if (label.startsWith("Tanggal")) return null;
        const val = get(label);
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
          refresh((v) => v + 1);
        }
        const style = {
          left: x + dx - 3,
          top: y + dy,
          width: tw + 4,
          height: th,
          fontSize: km ? 20 : isOtp ? 22 : 14,
        };
        if (choices)
          return (
            <select
              key={label}
              aria-label={label}
              style={{ ...style, width: w - dx + 2, height: h - 4, top: y + 2 }}
              className={val === undefined ? "untouched" : ""}
              value={val ?? hint}
              onChange={(e) => change(e.target.value)}
            >
              {[...new Set([hint, ...choices])].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          );
        return (
          <input
            key={label}
            aria-label={label}
            autoComplete="off"
            inputMode={
              km || isOtp
                ? "numeric"
                : label === "Nomor WhatsApp"
                  ? "tel"
                  : label === "Email"
                    ? "email"
                    : "text"
            }
            style={style}
            className={
              (val === undefined ? "untouched " : "") + (isOtp ? "digits" : "")
            }
            value={val ?? ""}
            onKeyDown={(e) => {
              if (e.key === "Enter") proceed();
            }}
            onChange={(e) => change(e.target.value)}
          />
        );
      })}
      {next && (
        <button
          className="field-next"
          style={{ top: phone ? 350 : 758 }}
          onClick={proceed}
        >
          {phone
            ? "Kirim kode OTP"
            : km
              ? "Simpan angka km"
              : id === "E3a2"
                ? "Simpan perubahan"
                : id === "F8a"
                  ? "Terima motor"
                  : id === "G3d"
                    ? "Kirim untuk persetujuan"
                    : "Lanjut"}
        </button>
      )}
    </div>
  );
}
