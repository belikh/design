// Zero-dependency deterministic QR Code Model 2 matrix encoder (ISO/IEC 18004).
// Byte mode, versions 1–10, error correction levels L | M | Q | H.
// Used by QrCode.tsx and available for server-side SVG / PDF label generation.

export type QrEcc = "L" | "M" | "Q" | "H";

export interface QrMatrix {
  version: number;
  size: number;
  ecc: QrEcc;
  mask: number;
  modules: boolean[][];
}

// Capacity entry: [dataCodewords, ecPerBlock, numBlocksG1, dataPerBlockG1, numBlocksG2, dataPerBlockG2]
type EcSpec = readonly [number, number, number, number, number, number];

// ISO/IEC 18004 Table 9 — versions 1..10
const EC_TABLE: Record<QrEcc, readonly EcSpec[]> = {
  L: [
    [19, 7, 1, 19, 0, 0],
    [34, 10, 1, 34, 0, 0],
    [55, 15, 1, 55, 0, 0],
    [80, 20, 1, 80, 0, 0],
    [108, 26, 1, 108, 0, 0],
    [136, 18, 2, 68, 0, 0],
    [156, 20, 2, 78, 0, 0],
    [194, 24, 2, 97, 0, 0],
    [232, 30, 2, 116, 0, 0],
    [274, 18, 2, 68, 2, 69],
  ],
  M: [
    [16, 10, 1, 16, 0, 0],
    [28, 16, 1, 28, 0, 0],
    [44, 26, 1, 44, 0, 0],
    [64, 18, 2, 32, 0, 0],
    [86, 24, 2, 43, 0, 0],
    [108, 16, 4, 27, 0, 0],
    [124, 18, 4, 31, 0, 0],
    [154, 22, 2, 38, 2, 39],
    [182, 22, 3, 36, 2, 37],
    [216, 26, 4, 43, 1, 44],
  ],
  Q: [
    [13, 13, 1, 13, 0, 0],
    [22, 22, 1, 22, 0, 0],
    [34, 18, 2, 17, 0, 0],
    [48, 26, 2, 24, 0, 0],
    [62, 18, 2, 15, 2, 16],
    [76, 24, 4, 19, 0, 0],
    [88, 18, 2, 14, 4, 15],
    [110, 22, 4, 18, 2, 19],
    [132, 20, 4, 16, 4, 17],
    [154, 24, 6, 19, 2, 20],
  ],
  H: [
    [9, 17, 1, 9, 0, 0],
    [16, 28, 1, 16, 0, 0],
    [26, 22, 2, 13, 0, 0],
    [36, 16, 4, 9, 0, 0],
    [46, 22, 2, 11, 2, 12],
    [60, 28, 4, 15, 0, 0],
    [66, 26, 4, 13, 1, 14],
    [86, 26, 4, 14, 2, 15],
    [100, 24, 4, 12, 4, 13],
    [122, 28, 6, 15, 2, 16],
  ],
};

// Alignment pattern center coordinates for versions 1..10 (ISO/IEC 18004 Annex E)
const ALIGN_CENTERS: readonly (readonly number[])[] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

// ECC format indicator bits (ISO/IEC 18004 Table 25)
const ECC_BITS: Record<QrEcc, number> = { L: 0b01, M: 0b00, Q: 0b11, H: 0b10 };

// GF(256) log / antilog tables with primitive polynomial 0x11d
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const root = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: Uint8Array, ecLen: number): Uint8Array {
  const gen = rsGeneratorPoly(ecLen);
  const res = new Uint8Array(data.length + ecLen);
  res.set(data, 0);
  for (let i = 0; i < data.length; i++) {
    const factor = res[i];
    if (factor !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], factor);
      }
    }
  }
  return res.slice(data.length);
}

function utf8Bytes(text: string): Uint8Array {
  if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(text);
  const out: number[] = [];
  for (let i = 0; i < text.length; i++) {
    let c = text.charCodeAt(i);
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
  }
  return Uint8Array.from(out);
}

function pickVersion(byteLen: number, ecc: QrEcc): number {
  const specs = EC_TABLE[ecc];
  for (let v = 1; v <= specs.length; v++) {
    const countBits = v <= 9 ? 8 : 16;
    const totalDataBits = specs[v - 1][0] * 8;
    const neededBits = 4 + countBits + byteLen * 8;
    if (neededBits <= totalDataBits) return v;
  }
  throw new RangeError(`QR payload too long (${byteLen} bytes) for ECC ${ecc} (max version 10).`);
}

function buildCodewords(bytes: Uint8Array, version: number, ecc: QrEcc): Uint8Array {
  const [dataCap, ecPerBlock, g1Count, g1Len, g2Count, g2Len] = EC_TABLE[ecc][version - 1];
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  // Byte mode indicator (0100) + byte count + payload
  pushBits(0b0100, 4);
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);

  // Terminator (up to 4 zero bits)
  const capBits = dataCap * 8;
  const termLen = Math.min(4, capBits - bits.length);
  pushBits(0, termLen);

  // Pad to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);

  // Pack into data codewords and pad with alternating 0xEC / 0x11
  const data = new Uint8Array(dataCap);
  for (let i = 0; i < bits.length / 8; i++) {
    let v = 0;
    for (let b = 0; b < 8; b++) v = (v << 1) | bits[i * 8 + b];
    data[i] = v;
  }
  for (let i = bits.length / 8, pad = 0; i < dataCap; i++, pad ^= 1) {
    data[i] = pad === 0 ? 0xec : 0x11;
  }

  // Split into RS blocks
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  for (let i = 0; i < g1Count; i++) {
    const blk = data.slice(offset, offset + g1Len);
    offset += g1Len;
    dataBlocks.push(blk);
    ecBlocks.push(rsRemainder(blk, ecPerBlock));
  }
  for (let i = 0; i < g2Count; i++) {
    const blk = data.slice(offset, offset + g2Len);
    offset += g2Len;
    dataBlocks.push(blk);
    ecBlocks.push(rsRemainder(blk, ecPerBlock));
  }

  // Interleave data codewords, then EC codewords
  const out: number[] = [];
  const maxDataLen = Math.max(g1Len, g2Len);
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) if (i < blk.length) out.push(blk[i]);
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (const blk of ecBlocks) out.push(blk[i]);
  }
  return Uint8Array.from(out);
}

function makeGrid(size: number): boolean[][] {
  return Array.from({ length: size }, () => Array<boolean>(size).fill(false));
}

function setModule(
  modules: boolean[][],
  isFn: boolean[][],
  x: number,
  y: number,
  dark: boolean,
) {
  if (x < 0 || y < 0 || y >= modules.length || x >= modules.length) return;
  modules[y][x] = dark;
  isFn[y][x] = true;
}

function placeFinder(modules: boolean[][], isFn: boolean[][], ox: number, oy: number) {
  for (let dy = -1; dy <= 7; dy++) {
    for (let dx = -1; dx <= 7; dx++) {
      const x = ox + dx;
      const y = oy + dy;
      if (x < 0 || y < 0 || y >= modules.length || x >= modules.length) continue;
      const inOuter = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6;
      const onBorder = dx === 0 || dx === 6 || dy === 0 || dy === 6;
      const inCore = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
      setModule(modules, isFn, x, y, inOuter && (onBorder || inCore));
    }
  }
}

function placeAlignment(modules: boolean[][], isFn: boolean[][], cx: number, cy: number) {
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const dist = Math.max(Math.abs(dx), Math.abs(dy));
      setModule(modules, isFn, cx + dx, cy + dy, dist !== 1);
    }
  }
}

function placeFunctionPatterns(modules: boolean[][], isFn: boolean[][], version: number) {
  const size = modules.length;

  // Finder patterns + separators
  placeFinder(modules, isFn, 0, 0);
  placeFinder(modules, isFn, size - 7, 0);
  placeFinder(modules, isFn, 0, size - 7);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const dark = i % 2 === 0;
    if (!isFn[6][i]) setModule(modules, isFn, i, 6, dark);
    if (!isFn[i][6]) setModule(modules, isFn, 6, i, dark);
  }

  // Alignment patterns (skipping those overlapping finders)
  const centers = ALIGN_CENTERS[version - 1];
  for (const cy of centers) {
    for (const cx of centers) {
      if ((cx === 6 && cy === 6) || (cx === 6 && cy === size - 7) || (cx === size - 7 && cy === 6)) {
        continue;
      }
      placeAlignment(modules, isFn, cx, cy);
    }
  }

  // Dark module
  setModule(modules, isFn, 8, size - 8, true);

  // Reserve format info strips
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      setModule(modules, isFn, 8, i, false);
      setModule(modules, isFn, i, 8, false);
    }
  }
  for (let i = 0; i < 8; i++) {
    setModule(modules, isFn, size - 1 - i, 8, false);
    if (i < 7) setModule(modules, isFn, 8, size - 1 - i, false);
  }

  // Version information for V7..V10
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) === 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setModule(modules, isFn, a, b, dark);
      setModule(modules, isFn, b, a, dark);
    }
  }
}

function drawFormatBits(modules: boolean[][], ecc: QrEcc, mask: number) {
  const size = modules.length;
  const data = (ECC_BITS[ecc] << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;

  for (let i = 0; i <= 5; i++) modules[i][8] = ((bits >>> i) & 1) === 1;
  modules[7][8] = ((bits >>> 6) & 1) === 1;
  modules[8][8] = ((bits >>> 7) & 1) === 1;
  modules[8][7] = ((bits >>> 8) & 1) === 1;
  for (let i = 9; i < 15; i++) modules[8][14 - i] = ((bits >>> i) & 1) === 1;

  for (let i = 0; i < 8; i++) modules[8][size - 1 - i] = ((bits >>> i) & 1) === 1;
  for (let i = 8; i < 15; i++) modules[size - 15 + i][8] = ((bits >>> i) & 1) === 1;
  modules[size - 8][8] = true;
}

function maskBit(mask: number, x: number, y: number): boolean {
  switch (mask) {
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
    case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    case 7: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
    default: return false;
  }
}

function placeData(modules: boolean[][], isFn: boolean[][], codewords: Uint8Array) {
  const size = modules.length;
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!isFn[y][x] && bitIdx < totalBits) {
          modules[y][x] = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
          bitIdx++;
        }
      }
    }
  }
}

function penaltyScore(modules: boolean[][]): number {
  const n = modules.length;
  let score = 0;

  // Rule 1: adjacent modules in row/col with same colour
  for (let r = 0; r < n; r++) {
    let run = 1;
    for (let c = 1; c < n; c++) {
      if (modules[r][c] === modules[r][c - 1]) {
        run++;
        if (run === 5) score += 3;
        else if (run > 5) score += 1;
      } else run = 1;
    }
  }
  for (let c = 0; c < n; c++) {
    let run = 1;
    for (let r = 1; r < n; r++) {
      if (modules[r][c] === modules[r - 1][c]) {
        run++;
        if (run === 5) score += 3;
        else if (run > 5) score += 1;
      } else run = 1;
    }
  }

  // Rule 2: 2x2 blocks of same colour
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
        score += 3;
      }
    }
  }

  // Rule 3: finder-like patterns in rows/cols
  const hasFinderLike = (line: boolean[]) => {
    let count = 0;
    for (let i = 0; i <= line.length - 11; i++) {
      const a =
        line[i] && !line[i + 1] && line[i + 2] && line[i + 3] && line[i + 4] && !line[i + 5] && line[i + 6] &&
        !line[i + 7] && !line[i + 8] && !line[i + 9] && !line[i + 10];
      const b =
        !line[i] && !line[i + 1] && !line[i + 2] && !line[i + 3] &&
        line[i + 4] && !line[i + 5] && line[i + 6] && line[i + 7] && line[i + 8] && !line[i + 9] && line[i + 10];
      if (a || b) count += 40;
    }
    return count;
  };
  for (let r = 0; r < n; r++) score += hasFinderLike(modules[r]);
  for (let c = 0; c < n; c++) {
    const col: boolean[] = [];
    for (let r = 0; r < n; r++) col.push(modules[r][c]);
    score += hasFinderLike(col);
  }

  // Rule 4: dark module ratio balance
  let dark = 0;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (modules[r][c]) dark++;
  const pct = (dark * 100) / (n * n);
  const k = Math.floor(Math.abs(pct - 50) / 5);
  score += k * 10;

  return score;
}

/** Deterministically encode a UTF-8 string into a QR Code Model 2 module matrix. */
export function encodeQrMatrix(value: string, ecc: QrEcc = "Q"): QrMatrix {
  const bytes = utf8Bytes(value);
  const version = pickVersion(bytes.length, ecc);
  const size = 17 + version * 4;
  const codewords = buildCodewords(bytes, version, ecc);

  const base = makeGrid(size);
  const isFn = makeGrid(size);
  placeFunctionPatterns(base, isFn, version);
  placeData(base, isFn, codewords);

  let bestMask = 0;
  let bestScore = Number.POSITIVE_INFINITY;
  let bestModules = base;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = base.map((row) => row.slice());
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!isFn[y][x] && maskBit(mask, x, y)) {
          candidate[y][x] = !candidate[y][x];
        }
      }
    }
    drawFormatBits(candidate, ecc, mask);
    const s = penaltyScore(candidate);
    if (s < bestScore) {
      bestScore = s;
      bestMask = mask;
      bestModules = candidate;
    }
  }

  return { version, size, ecc, mask: bestMask, modules: bestModules };
}

/** Convert a QR matrix to a compact single SVG path string (run-length merged per row). */
export function qrMatrixToPath(matrix: QrMatrix, quietZone = 4): string {
  const { modules, size } = matrix;
  const parts: string[] = [];
  for (let y = 0; y < size; y++) {
    let x = 0;
    while (x < size) {
      if (!modules[y][x]) {
        x++;
        continue;
      }
      const start = x;
      while (x < size && modules[y][x]) x++;
      const run = x - start;
      parts.push(`M${start + quietZone},${y + quietZone}h${run}v1h-${run}z`);
    }
  }
  return parts.join("");
}
