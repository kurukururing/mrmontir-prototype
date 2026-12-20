import test from "node:test";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url));
const screens = JSON.parse(read("src/screens.json"));
const variants = JSON.parse(read("src/variants.json"));
const actions = (s) => s.zones.flatMap((z) => z.a);

test("Diagram dan ikon tersedia dan berformat WebP", () => {
  const images = new Set([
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
    "4194-837",
    "4194-975",
    "4200-344",
    "4200-375",
    "4200-409",
    "4200-444",
    "4200-476",
    "4200-511",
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

test("Koneksi kedua peran dan cabang validasi", () => {
  for (const path of [
    "A2 A3 A4 A5 A6 A6b A6c A7 A7b A7c A8 A8d A8e A9 A10 A11 A11a B1a B1",
    "B1 B3 B4 D1e D1d D3a D3b D3c D3d D4f",
    "F1 F1b F1c F1a F2 F3g1 F3g2 F3g3 F3 G7 G7g B1 E3 E3g E3",
    "D1 D1c",
    "C1 C2",
    "D3 D4 D4a",
    "D6 D6a D6b",
    "D1f D1",
    "C8 C8b C8c C8d C8e",
    "C8b C8b2 C8e",
    "A8 A8g A8g2 A8d",
    "B1 B10 B10a B10a2 B10a3 B1",
    "A9 A9a A9a2 A9a3 A10",
    "B2 E1b",
    "G3 G3d G3e G4",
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

test("Daftar layar aktif dan waktu transisi Figma", () => {
  assert.equal(Object.keys(screens).length, 251);
  assert.equal(new Set(Object.values(screens).map((s) => s.nodeId)).size, 251);
  assert.ok(
    Object.keys(screens).every(
      (k) => !k.startsWith("S") && !k.endsWith(".arsip"),
    ),
  );
  const times = [
    1022, 558, 558, 558, 558, 558, 558, 992, 744, 300, 744, 1022, 2044, 715,
  ];
  const curves = [
    "GENTLE",
    ...Array(8).fill("QUICK"),
    "EASE_IN",
    "QUICK",
    "GENTLE",
    "GENTLE",
    "LINEAR",
  ];
  times.forEach((ms, i) => {
    const [a] = actions(screens["A1." + String(i + 1).padStart(2, "0")]);
    assert.equal(a.ms, ms);
    assert.equal(a.ease, curves[i]);
    assert.equal(
      a.wait,
      i === 0 ? undefined : i === 12 ? 100 : i === 13 ? 10 : 200,
    );
  });
  assert.equal(actions(screens.A9a2).find((a) => a.to === "A9a3").wait, 800);
  assert.equal(actions(screens.B1a).find((a) => a.to === "B1").wait, 1500);
  for (const name of ["2238-7615", "2238-7848", "2238-7622"]) {
    assert.equal(
      read("public/splash/" + name + ".webp").toString("ascii", 8, 12),
      "WEBP",
    );
  }
});

test("Kedua pintu koreksi km dari Beranda memakai jalur yang sama", () => {
  assert.equal(actions(screens.B10).filter((a) => a.to === "B10a").length, 2);
  assert.equal(actions(screens.B10a2).find((a) => a.to === "B10a3").wait, 800);
  assert.equal(screens["A1.01"].nodeId, "2238:7497");
});

test("Timer servis dan pembayaran mengikuti jenis transaksi", () => {
  const targets = {
    C7b: null,
    C7c: "C7g",
    C7d: "C7g",
    C7e: null,
    C7f: "C7g",
    D6a: "D6b",
    D5g: "D5h",
    D5h: "D6",
    D6d: null,
    D6e: null,
    D3d: "D4f",
    D3d2: "D4f2",
    D3d3: "D4f3",
    D3d4: "D4f4",
    D3d5: "D4f5",
  };
  for (const [id, to] of Object.entries(targets)) {
    const timers = actions(screens[id]).filter((a) => a.wait !== undefined);
    assert.deepEqual(
      timers.map((a) => [a.to, a.wait]),
      to ? [[to, id.startsWith("D5") ? 4000 : 5000]] : [],
      id,
    );
  }
});

test("Semua layar non-splash dan varian tersusun dari layer yang valid", () => {
  const { roots, styles } = JSON.parse(read("src/layers.json"));
  const ids = [
    ...Object.keys(screens).filter((k) => !k.startsWith("A1.")),
    ...Object.keys(variants),
  ];
  assert.equal(ids.length, 326);
  assert.deepEqual(Object.keys(roots).sort(), ids.sort());
  const seen = new Set();
  function check([x, y, w, h, paint, children]) {
    assert.ok([x, y, w, h].every(Number.isFinite));
    assert.ok(styles[paint] && !Array.isArray(styles[paint]));
    const photo = styles[paint].photo;
    if (photo && !seen.has(photo[0])) {
      assert.equal(
        read("public/art/" + photo[0] + ".webp").toString("ascii", 8, 12),
        "WEBP",
      );
      seen.add(photo[0]);
    }
    if (children !== null) styles[children].forEach(check);
  }
  for (const id of ids) {
    check(roots[id]);
    if (screens[id]) assert.equal(screens[id].height, roots[id][3]);
  }
});
