import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { drafts, key, formFrame, reason } from "../src/formState.ts";
const read = (name) =>
  JSON.parse(
    readFileSync(new URL("../src/" + name + ".json", import.meta.url)),
  );
const screens = read("screens");
const { styles, roots } = read("layers");

function labels(id) {
  const found = [];
  function walk([x, y, w, h, i, list], a, b) {
    x += a;
    y += b;
    if (styles[i].t) found.push({ x, y, w, h, text: styles[i].t });
    if (list !== null) styles[list].forEach((node) => walk(node, x, y));
  }
  walk(roots[id], 0, 0);
  return found;
}
test("Nomor salah, valid, dan dikosongkan kembali memakai satu tombol OTP", () => {
  for (const [value, id] of [
    ["442343423424242", "A6b"],
    ["081234567890", "A6c"],
    ["6281234567890", "A6c"],
    ["081", "A6b"],
    ["", "A6"],
  ]) {
    drafts.set(key("A6b", "Nomor WhatsApp"), value);
    assert.equal(formFrame("A6b"), id);
    const texts = labels(id);
    const buttons = texts.filter((v) => v.text === "Kirim kode OTP");
    assert.equal(buttons.length, 1);
    const error = texts.find((v) => v.text.startsWith("Nomor belum lengkap"));
    assert.equal(Boolean(error), id === "A6b");
    if (error) assert.ok(error.y + error.h <= buttons[0].y - 16);
    assert.equal(
      screens[id].zones.filter((z) => z.a.some((a) => a.to === "A7")).length,
      id === "A6c" ? 1 : 0,
    );
  }
  drafts.clear();
});
test("Koreksi isian memilih frame beserta area klik yang sesuai", () => {
  for (const [start, label, bad, invalid, good, valid, to] of [
    ["A7", "OTP", "123", "A7", "123456", "A7c", "A8"],
    ["A8", "Plat nomor", "L 1", "A8g", "L 1234 XY", "A8g2", "A8d"],
    ["A9a", "Kilometer", "0", "A9a", "19820", "A9a3", "A10"],
    ["B10a", "Kilometer", "", "B10a", "20000", "B10a3", "B1"],
    ["F1", "Alamat", "Jl Rungkut", "F1b", "Jl Rungkut 12", "F1c", "F1a"],
    ["F8", "Plat nomor", "B 12", "F8a", "B 1234 XX", "F8", "G1"],
    ["G3d", reason, " ", "G3d", "Ada kerusakan", "G3e", "G4"],
    ["E3a", "Email", "nama@", "E3a2", "nama@example.org", "E3a", "E3"],
  ]) {
    const k = key(start, label);
    drafts.set(k, bad);
    assert.equal(formFrame(start), invalid);
    drafts.set(k, good);
    assert.equal(formFrame(start), valid);
    const hits = screens[valid].zones.filter((z) =>
      z.a.some((a) => a.to === to),
    );
    assert.equal(hits.length, 1, valid);
    const [x, y, w, h] = hits[0].b;
    assert.ok(
      labels(valid).some(
        (t) =>
          t.text === hits[0].label &&
          t.y >= y &&
          t.y + t.h <= y + h &&
          t.x >= x &&
          t.x + t.w <= x + w,
      ),
      valid,
    );
    drafts.set(k, bad);
    assert.equal(formFrame(valid), invalid);
    drafts.clear();
  }
});
test("Setiap teks hanya dirender sekali di posisi yang sama", () => {
  for (const id of Object.keys(roots)) {
    const keys = labels(id).map(({ text, x, y }) =>
      JSON.stringify([text, x, y]),
    );
    assert.equal(new Set(keys).size, keys.length, id);
  }
});
