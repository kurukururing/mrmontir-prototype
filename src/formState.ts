// Keep layout, validation copy and actions on the same Figma frame.
export const drafts = new Map<string, string>();
export const key = (id: string, label: string) =>
  (id.match(/^[A-Z]\d+/)?.[0] || id) + "/" + label;
export const otp = /^A7[bc]?$/;
export const mileage = /^(A9a|B10a)/;
export const plate = /^[A-Z]{1,2}\s?[1-9]\d{0,3}\s?[A-Z]{1,3}$/;
export const phone = /^(?:62|0)?8[1-9]\d{7,10}$/;
export const reason = "Alasan untuk pelanggan (wajib)";
export function formFrame(id: string) {
  const get = (label: string) => drafts.get(key(id, label));
  const number = get("Nomor WhatsApp"),
    code = get("OTP"),
    km = get("Kilometer"),
    address = get("Alamat"),
    reg = get("Plat nomor"),
    email = get("Email"),
    note = get(reason);
  if (/^A6[bc]?$/.test(id) && number !== undefined)
    return !number ? "A6" : phone.test(number) ? "A6c" : "A6b";
  if (otp.test(id) && code !== undefined)
    return code.length === 6 ? "A7c" : "A7";
  if (mileage.test(id) && km !== undefined)
    return id.replace(/[23]$/, "") + (Number(km) > 0 ? "3" : "");
  if (/^F1[bc]?$/.test(id) && address !== undefined)
    return !address ? "F1" : /\d/.test(address) ? "F1c" : "F1b";
  if (/^A8(g2?)?$/.test(id) && reg !== undefined)
    return plate.test(reg) ? "A8g2" : "A8g";
  if (/^F8a?$/.test(id) && reg !== undefined)
    return plate.test(reg) ? "F8" : "F8a";
  if (/^E3a2?$/.test(id) && email !== undefined)
    return /^\S+@\S+\.\S+$/.test(email) ? "E3a" : "E3a2";
  if (/^G3[de]$/.test(id) && note !== undefined)
    return note.trim() ? "G3e" : "G3d";
  return id;
}
