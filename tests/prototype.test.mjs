import test from "node:test";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url));
const screens = JSON.parse(read("src/screens.json"));
const variants = JSON.parse(read("src/variants.json"));
const actions = (s) => s.zones.flatMap((z) => z.a);

test("Seluruh aset tersedia dan berformat WebP", () => {
  const images = new Set([
    ...Object.values(screens).map((s) => s.img),
    ...Object.keys(variants),
    "2238-7614",
    "35-2",
    "35-173",
    "36-130",
    "36-265",
    "36-373",
    "2144-597",
    "4033-656",
    "4033-858",
    "4033-1041",
  ]);
  for (const name of images) {
    const file = read("public/screens/" + name + ".webp");
    assert.equal(file.toString("ascii", 8, 12), "WEBP", name);
    assert.equal(file.readUInt32LE(4) + 8, file.length, name);
  }
});

test("Semua tujuan layar dan komponen tersedia", () => {
  for (const [key, screen] of Object.entries({ ...screens, ...variants })) {
    for (const z of screen.zones) {
      assert.ok(z.b.length === 4 && z.b.every(Number.isFinite), key);
      for (const a of z.a) {
        if (a.to) assert.ok(screens[a.to], key + " → " + a.to);
        if (a.variant) assert.ok(variants[a.variant], key + " → " + a.variant);
        if (a.url)
          assert.match(a.url, /^(https:\/\/maps\.google\.com\/|mailto:)/);
      }
    }
  }
});

test("Urutan 15 frame splash dan tombol Mulai", () => {
  for (let i = 1; i < 15; i++) {
    const s = screens["A1." + String(i).padStart(2, "0")];
    const forward = actions(s).find(
      (a) => a.to === "A1." + String(i + 1).padStart(2, "0"),
    );
    assert.ok(forward);
    if (i > 1) assert.ok(forward.wait > 0);
    else assert.equal(forward.wait, undefined);
  }
  assert.ok(actions(screens["A1.15"]).some((a) => a.to === "A2"));
});

test("Koneksi utama dari kedua peran dan jalur arsip", () => {
  for (const path of [
    "A2 A3 A4 A5 A6 A7 A8 A8d A8e A9 A10 A11 A11a B1",
    "B1 B3 B4 D1e D1d D3a D3b D3c D3d D4f",
    "F1 F1a F2 F3g1 F3g2 F3g3 F3 G7 G7g B1 E3 E3g F3.arsip",
    "D1 D1c",
    "C1 C2",
    "D3 D4 D4a",
    "D6 D6a D6b",
    "S1.2 D1",
    "S3.2 S3.3",
  ]) {
    const keys = path.split(" ");
    for (let i = 1; i < keys.length; i++)
      assert.ok(
        actions(screens[keys[i - 1]]).some((a) => a.to === keys[i]),
        keys.slice(i - 1, i + 1).join(" → "),
      );
  }
});

test("Aset splash hidup tersedia", () => {
  for (const name of ["status", "home", "home-dark", "logo", "button"]) {
    const svg = read("public/splash/" + name + ".svg").toString();
    assert.match(svg, /^<svg /, name);
  }
});
