// The World Today — Friday 4 December 2026
// A deterministic Node 22 program (standard library only) that draws a
// newspaper front page summing up the world's news of 4 December 2026
// and writes it to /output/entry.png (or $MAKEFUN_OUTPUT_DIR).
// 1024x1024 PNG, no network, no randomness: every run writes the same bytes.

import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";

const W = 1024;
const H = 1024;

// ---- palette ----
const PAPER = [245, 238, 221];
const INK = [25, 25, 25];
const RED = [164, 32, 32];
const NAVY = [32, 44, 70];
const DARK = [58, 58, 58];
const GREY = [120, 120, 112];
const LIGHT = [214, 206, 188];
const ORANGE = [232, 114, 28];
const YELLOW = [245, 184, 27];
const SKY = [168, 196, 212];
const SEA = [46, 107, 138];
const SAND = [217, 200, 154];
const GREEN = [74, 107, 58];
const BROWN = [122, 84, 52];
const WHITE = [255, 255, 255];
const BLACK = [10, 10, 10];

// ---- 5x7 bitmap font, drawn from scratch ----
// Each glyph is 7 rows of 5 pixels; '#' is ink, '.' is blank.
const FONT: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
};
const FONT2: Record<string, string[]> = {
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
};
const FONT3: Record<string, string[]> = {
  "0": [".###.", "#..##", "#.#.#", "##..#", "#...#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "...#.", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  ",": [".....", ".....", ".....", ".....", ".##..", ".##..", ".#..."],
  "'": ["..#..", "..#..", "..#..", ".....", ".....", ".....", "....."],
  "-": [".....", ".....", ".....", ".###.", ".....", ".....", "....."],
  ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
  ";": [".....", ".##..", ".##..", ".....", ".##..", ".##..", ".#..."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
  ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
  "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
  "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
  "%": ["#...#", "#..#.", "...#.", "..#..", ".#...", "#..#.", "#...#"],
  "$": ["..#..", ".####", "#.#..", ".###.", "..#.#", "####.", "..#.."],
  "#": ["#.#..", "#.#..", "#####", "#.#..", "#####", "#.#..", "#.#.."],
  "+": [".....", "..#..", "..#..", ".###.", "..#..", "..#..", "....."],
  "=": [".....", ".....", "#####", ".....", "#####", ".....", "....."],
  '"': [".#.#.", ".#.#.", ".#.#.", ".....", ".....", ".....", "....."],
  "*": [".....", ".#.#.", "..#..", "#####", "..#..", ".#.#.", "....."],
  "@": [".###.", "#...#", "#.###", "#.#.#", "#.###", "#....", ".###."],
};

const GLYPHS: Record<string, string[]> = { ...FONT, ...FONT2, ...FONT3 };

// ---- pixel canvas ----
const pixels = new Uint8Array(W * H * 3);
function setPixel(x: number, y: number, c: number[]): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 3;
  pixels[i] = c[0];
  pixels[i + 1] = c[1];
  pixels[i + 2] = c[2];
}
function fillRect(x: number, y: number, w: number, h: number, c: number[]): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setPixel(xx, yy, c);
  }
}
function hline(x: number, y: number, w: number, c: number[]): void {
  fillRect(x, y, w, 1, c);
}
function vline(x: number, y: number, h: number, c: number[]): void {
  fillRect(x, y, 1, h, c);
}
function line(x0: number, y0: number, x1: number, y1: number, c: number[]): void {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let x = x0;
  let y = y0;
  for (;;) {
    setPixel(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
  }
}
function fillCircle(cx: number, cy: number, r: number, c: number[]): void {
  for (let y = -r; y <= r; y++) {
    const half = Math.floor(Math.sqrt(r * r - y * y));
    for (let x = -half; x <= half; x++) setPixel(cx + x, cy + y, c);
  }
}
function fillTriangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: number[]): void {
  const minX = Math.min(x0, x1, x2);
  const maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2);
  const maxY = Math.max(y0, y1, y2);
  const d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
  if (d === 0) return;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d;
      const b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d;
      const cc = 1 - a - b;
      if (a >= 0 && b >= 0 && cc >= 0) setPixel(x, y, c);
    }
  }
}

// ---- text ----
function textWidth(text: string, scale: number): number {
  return text.length * 6 * scale - scale;
}
function drawText(text: string, x: number, y: number, scale: number, c: number[]): void {
  let cx = x;
  for (const ch of text) {
    const glyph = GLYPHS[ch.toUpperCase()] || GLYPHS[" "];
    for (let r = 0; r < 7; r++) {
      const row = glyph[r];
      for (let col = 0; col < 5; col++) {
        if (row[col] === "#") {
          fillRect(cx + col * scale, y + r * scale, scale, scale, c);
        }
      }
    }
    cx += 6 * scale;
  }
}
function drawCentered(text: string, y: number, scale: number, c: number[]): void {
  drawText(text, Math.floor((W - textWidth(text, scale)) / 2), y, scale, c);
}

// ---- PNG encoder (from scratch: raw RGB scanlines, filter 0, zlib deflate, CRC32) ----
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let crc = n;
  for (let k = 0; k < 8; k++) crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  CRC_TABLE[n] = crc >>> 0;
}
function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}
function encodePng(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(pixels.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- scenes (flat vector drawings, one per story) ----
function sceneSarov(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, NAVY);
  // ground
  fillRect(x, y + h - 18, w, 18, BLACK);
  // facility blocks with lit windows
  const blocks: Array<[number, number, number]> = [
    [0, 62, 120],
    [130, 84, 90],
    [230, 58, 150],
    [400, 76, 110],
    [520, 64, 130],
    [670, 88, 90],
    [780, 70, 120],
    [900, 82, 68],
  ];
  for (const [bx, bh, bw] of blocks) {
    fillRect(x + bx, y + h - 18 - bh, bw, bh, DARK);
    for (let wy = y + h - 18 - bh + 10; wy < y + h - 26; wy += 16) {
      for (let wx = x + bx + 8; wx < x + bx + bw - 8; wx += 16) {
        if ((wx + wy) % 32 === 0) fillRect(wx, wy, 5, 6, YELLOW);
      }
    }
  }
  // explosion over the middle block
  const ex = x + 330;
  const ey = y + 42;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    line(
      Math.round(ex + Math.cos(a) * 22),
      Math.round(ey + Math.sin(a) * 22),
      Math.round(ex + Math.cos(a) * 52),
      Math.round(ey + Math.sin(a) * 52),
      ORANGE
    );
  }
  fillCircle(ex, ey, 32, ORANGE);
  fillCircle(ex, ey, 20, YELLOW);
  fillCircle(ex, ey, 9, WHITE);
  // smoke
  fillCircle(ex - 52, ey - 26, 14, GREY);
  fillCircle(ex - 30, ey - 38, 18, GREY);
  fillCircle(ex + 48, ey - 30, 15, GREY);
  fillCircle(ex + 66, ey - 16, 10, GREY);
}

function sceneHouthi(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, SKY);
  fillRect(x, y + 40, w, h - 40, SEA);
  // tanker hull and superstructure
  fillRect(x + 60, y + 44, 330, 16, BLACK);
  fillRect(x + 330, y + 22, 46, 22, WHITE);
  fillRect(x + 342, y + 12, 10, 10, RED);
  // explosion star above the tanker
  const ex = x + 130;
  const ey = y + 22;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    line(
      Math.round(ex + Math.cos(a) * 8),
      Math.round(ey + Math.sin(a) * 8),
      Math.round(ex + Math.cos(a) * 20),
      Math.round(ey + Math.sin(a) * 20),
      ORANGE
    );
  }
  fillCircle(ex, ey, 9, YELLOW);
  // missile arc dots
  for (let i = 0; i < 5; i++) {
    fillCircle(x + 420 + i * 8, y + 34 - i * 5, 2, INK);
  }
  // waves
  for (let wx = x + 8; wx < x + w - 8; wx += 26) {
    line(wx, y + 62, wx + 12, y + 62, WHITE);
  }
}

function sceneBolton(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, NAVY);
  // courthouse pediment
  fillTriangle(x + 60, y + 10, x + w - 60, y + 10, x + Math.floor(w / 2), y + 34, WHITE);
  fillRect(x + 60, y + 34, w - 120, 4, WHITE);
  // columns
  for (let i = 0; i < 4; i++) {
    const cx = x + 90 + i * 96;
    fillRect(cx, y + 38, 18, h - 48, WHITE);
  }
  // steps
  fillRect(x + 50, y + h - 12, w - 100, 4, LIGHT);
  fillRect(x + 40, y + h - 6, w - 80, 4, LIGHT);
}

function sceneHezbollah(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, SAND);
  // buildings
  fillRect(x + 10, y + 6, 70, h - 6, DARK);
  fillRect(x + w - 80, y + 10, 70, h - 10, DARK);
  // road
  fillRect(x + 90, y + 34, w - 180, h - 34, [90, 90, 88]);
  for (let wx = x + 100; wx < x + w - 100; wx += 30) {
    fillRect(wx, y + Math.floor(h / 2) + 8, 16, 3, YELLOW);
  }
  // barricade blocks
  for (let i = 0; i < 3; i++) {
    fillRect(x + 150 + i * 70, y + 22, 44, 16, ORANGE);
    fillRect(x + 150 + i * 70, y + 22, 44, 5, WHITE);
  }
  // crowd dots
  for (let i = 0; i < 14; i++) {
    fillCircle(x + 120 + i * 18, y + h - 12, 4, INK);
  }
}

function scenePapua(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, SKY);
  // mountains
  fillTriangle(x + 10, y + h, x + 130, y + 14, x + 250, y + h, GREEN);
  fillTriangle(x + 180, y + h, x + 300, y + 26, x + 430, y + h, [58, 90, 70]);
  fillTriangle(x + 110, y + 14, x + 130, y + 14, x + 150, y + 34, WHITE);
  fillTriangle(x + 282, y + 26, x + 300, y + 26, x + 318, y + 44, WHITE);
  // rain
  for (let i = 0; i < 12; i++) {
    const rx = x + 20 + i * 38;
    line(rx, y + 8, rx - 6, y + 26, [220, 230, 235]);
  }
  // ground
  fillRect(x, y + h - 10, w, 10, DARK);
}

function sceneDuterte(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, NAVY);
  // wood panel
  fillRect(x, y + h - 26, w, 26, BROWN);
  fillRect(x, y + h - 26, w, 3, [90, 60, 36]);
  // witness stand
  fillRect(x + 30, y + 44, w - 60, h - 70, [200, 180, 140]);
  fillRect(x + 30, y + 44, w - 60, 4, BROWN);
  // figure: head and shoulders
  fillCircle(x + Math.floor(w / 2), y + 26, 13, [210, 170, 140]);
  fillTriangle(
    x + Math.floor(w / 2) - 26,
    y + 52,
    x + Math.floor(w / 2) + 26,
    y + 52,
    x + Math.floor(w / 2),
    y + 34,
    [40, 40, 90]
  );
  // microphone
  line(x + w - 70, y + 44, x + w - 52, y + 26, INK);
  fillCircle(x + w - 50, y + 24, 4, INK);
}

// ---- layout ----
function drawFrontPage(): void {
  fillRect(0, 0, W, H, PAPER);

  // top rules
  fillRect(28, 12, 968, 3, INK);
  fillRect(28, 18, 968, 1, INK);

  // masthead
  drawCentered("THE WORLD TODAY", 28, 6, INK);
  drawCentered("FRIDAY, 4 DECEMBER 2026", 80, 3, INK);
  fillRect(28, 112, 968, 3, INK);
  fillRect(28, 118, 968, 1, INK);

  // ---- lead: SAROV ----
  drawText("RUSSIA", 28, 132, 2, RED);
  drawText("BLAST KILLS 5 AT RUSSIA'S", 28, 154, 4, INK);
  drawText("NUCLEAR ARMS CENTRE", 28, 188, 4, INK);
  drawText("FIRE AFTER A GUNPOWDER CHARGE SELF-DETONATES AT SAROV, IN A CLOSED CITY", 28, 222, 2, DARK);
  drawText("EAST OF MOSCOW; OFFICIALS SAY NO RADIATION LEAKED AND NO PUBLIC THREAT", 28, 240, 2, DARK);
  sceneSarov(28, 258, 968, 112);
  fillRect(28, 380, 968, 1, INK);

  // ---- grid 2x2 ----
  const colX = [28, 524];
  const rowY = [392, 616];
  // vertical divider
  vline(510, 392, 438, INK);
  // horizontal divider
  hline(28, 608, 968, INK);

  // HOUTHI
  drawText("SAUDI ARABIA", colX[0], rowY[0], 2, RED);
  drawText("STRIKE KILLS SYRIA'S", colX[0], rowY[0] + 22, 3, INK);
  drawText("NAVY CHIEF AT SAUDI BASE", colX[0], rowY[0] + 50, 3, INK);
  drawText("FOUR SYRIAN OFFICERS DEAD AT A", colX[0], rowY[0] + 84, 2, DARK);
  drawText("SAUDI BASE; HOUTHIS CLAIM AIRPORT", colX[0], rowY[0] + 102, 2, DARK);
  drawText("AND OIL PIPELINE STRIKES", colX[0], rowY[0] + 120, 2, DARK);
  sceneHouthi(colX[0], rowY[0] + 142, 472, 72);

  // BOLTON
  drawText("WASHINGTON", colX[1], rowY[0], 2, RED);
  drawText("BOLTON JAILED 6 MONTHS", colX[1], rowY[0] + 22, 3, INK);
  drawText("OVER CLASSIFIED NOTES", colX[1], rowY[0] + 50, 3, INK);
  drawText("EX-TRUMP ADVISER SENTENCED OVER", colX[1], rowY[0] + 84, 2, DARK);
  drawText("CLASSIFIED NOTES SENT TO FAMILY;", colX[1], rowY[0] + 102, 2, DARK);
  drawText("$2.25M FINE, PENSION LOST", colX[1], rowY[0] + 120, 2, DARK);
  sceneBolton(colX[1], rowY[0] + 142, 472, 72);

  // HEZBOLLAH
  drawText("LEBANON", colX[0], rowY[1], 2, RED);
  drawText("HEZBOLLAH BLOCKS", colX[0], rowY[1] + 22, 3, INK);
  drawText("BEIRUT ROADS", colX[0], rowY[1] + 50, 3, INK);
  drawText("SUPPORTERS PROTEST IN A WEAPONS", colX[0], rowY[1] + 84, 2, DARK);
  drawText("CASE AS TENSIONS RISE IN BEIRUT", colX[0], rowY[1] + 102, 2, DARK);
  drawText("AND ACROSS LEBANON", colX[0], rowY[1] + 120, 2, DARK);
  sceneHezbollah(colX[0], rowY[1] + 142, 472, 72);

  // PAPUA
  drawText("INDONESIA", colX[1], rowY[1], 2, RED);
  drawText("PAPUA UNREST DEATH", colX[1], rowY[1] + 22, 3, INK);
  drawText("TOLL RISES TO 62", colX[1], rowY[1] + 50, 3, INK);
  drawText("TOLL RISES AFTER INDEPENDENCE", colX[1], rowY[1] + 84, 2, DARK);
  drawText("ANNIVERSARY UNREST IN THE", colX[1], rowY[1] + 102, 2, DARK);
  drawText("RESTIVE EASTERN REGION", colX[1], rowY[1] + 120, 2, DARK);
  scenePapua(colX[1], rowY[1] + 142, 472, 72);

  fillRect(28, 840, 968, 1, INK);

  // ---- bottom strip: DUTERTE ----
  sceneDuterte(28, 852, 212, 88);
  drawText("PHILIPPINES", 260, 854, 2, RED);
  drawText("DUTERTE TAKES STAND IN IMPEACHMENT CASE", 260, 878, 3, INK);
  drawText("VP TESTIFIES AS DEFENSE WITNESS ON DAY 49 OF HER TRIAL;", 260, 908, 2, DARK);
  drawText("SUPPORTERS AND CRITICS RALLY OUTSIDE THE SENATE", 260, 926, 2, DARK);

  // ---- footer ----
  fillRect(28, 950, 968, 1, INK);
  drawCentered("ALSO: MYANMAR PROTESTS ICJ RULING * STORM KILLS 3 IN CALIFORNIA", 960, 2, DARK);
  drawCentered("FRIDAY 4 DECEMBER 2026", 984, 2, INK);
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  fs.mkdirSync(outDir, { recursive: true });
  drawFrontPage();
  const png = encodePng();
  fs.writeFileSync(path.join(outDir, "entry.png"), png);
}

main();
