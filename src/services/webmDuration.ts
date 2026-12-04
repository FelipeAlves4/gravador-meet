// MediaRecorder emits a streaming WebM Segment with no Duration in Chromium.
// Reserve the Duration element before writing media so only eight bytes need
// to be updated at stop, even for recordings much larger than RAM.
type Element = { id: number; start: number; data: number; end: number; unknown: boolean };

function vint(bytes: Uint8Array, offset: number, id: boolean) {
  const first = bytes[offset];
  if (!first) throw new Error("Invalid EBML integer");
  let width = 1;
  while (!(first & (128 >> (width - 1)))) width++;
  if (offset + width > bytes.length || (id && width > 4)) throw new Error("Incomplete EBML integer");
  let value = BigInt(id ? first : first & (127 >> (width - 1)));
  for (let i = 1; i < width; i++) value = value * 256n + BigInt(bytes[offset + i]);
  const unknown = !id && value === (1n << BigInt(7 * width)) - 1n;
  if (!unknown && value > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("EBML integer too large");
  return { width, value: Number(value), unknown };
}

function element(bytes: Uint8Array, start: number): Element {
  const id = vint(bytes, start, true);
  const size = vint(bytes, start + id.width, false);
  const data = start + id.width + size.width;
  return { id: id.value, start, data, end: size.unknown ? bytes.length : data + size.value, unknown: size.unknown };
}

function sizeBytes(size: number): Uint8Array<ArrayBuffer> {
  let width = 1;
  while (BigInt(size) >= (1n << BigInt(7 * width)) - 1n) width++;
  let value = BigInt(size) | (1n << BigInt(7 * width));
  const result = new Uint8Array(width);
  for (let i = width - 1; i >= 0; i--) { result[i] = Number(value & 255n); value >>= 8n; }
  return result;
}

export type WebmHeader = { blob: Blob; offset: number; scale: number };

export async function prepareWebmHeader(chunk: Blob): Promise<WebmHeader | null> {
  try {
    // Only inspect a bounded prefix; the remainder is retained as a Blob slice.
    const bytes = new Uint8Array(await chunk.slice(0, 1024 * 1024).arrayBuffer());
    const ebml = element(bytes, 0);
    if (ebml.id !== 0x1a45dfa3 || ebml.unknown) return null;
    const segment = element(bytes, ebml.end);
    if (segment.id !== 0x18538067 || !segment.unknown) return null;
    for (let pos = segment.data; pos < bytes.length;) {
      const item = element(bytes, pos);
      // Do not shift offsets in files that already contain a SeekHead.
      if (item.id === 0x114d9b74 || item.unknown || item.end > bytes.length) return null;
      if (item.id === 0x1549a966) {
        let scale = 1_000_000;
        for (let p = item.data; p < item.end;) {
          const child = element(bytes, p);
          if (child.unknown || child.end > item.end) return null;
          if (child.id === 0x4489) return null;
          if (child.id === 0x2ad7b1) {
            scale = 0;
            for (let j = child.data; j < child.end; j++) scale = scale * 256 + bytes[j];
          }
          p = child.end;
        }
        if (!Number.isSafeInteger(scale) || scale <= 0) return null;
        const idEnd = item.start + 4;
        const size = sizeBytes(item.end - item.data + 11);
        const prefix = chunk.slice(0, idEnd);
        const data = chunk.slice(item.data, item.end);
        const duration = new Uint8Array([0x44, 0x89, 0x88, 0, 0, 0, 0, 0, 0, 0, 0]);
        const offset = prefix.size + size.length + data.size + 3;
        return { blob: new Blob([prefix, size, data, duration, chunk.slice(item.end)], {type: "video/webm"}), offset, scale };
      }
      pos = item.end;
    }
  } catch { /* Keep original recording if header is not recognized. */ }
  return null;
}

export function durationBytes(durationMs: number, scale: number): ArrayBuffer {
  const buffer = new ArrayBuffer(8);
  new DataView(buffer).setFloat64(0, durationMs * 1_000_000 / scale);
  return buffer;
}
