import { describe, expect, it } from "vitest";
import { prepareWebmHeader, durationBytes } from "./webmDuration";
import { MemoryDownloadWriter } from "./downloadWriter";

const header = [0x1a,0x45,0xdf,0xa3,0x80,0x18,0x53,0x80,0x67,0xff,
  0x15,0x49,0xa9,0x66,0x87,0x2a,0xd7,0xb1,0x83,0x0f,0x42,0x40];
const media = [0x1f,0x43,0xb6,0x75,0x83,0x01,0x02,0x03];

describe("streaming WebM duration", () => {
  it("inserts Duration in Info while retaining the media bytes", async () => {
    const result = await prepareWebmHeader(new Blob([new Uint8Array([...header, ...media])]));
    expect(result).not.toBeNull();
    const bytes = new Uint8Array(await result!.blob.arrayBuffer());
    expect(bytes[14]).toBe(0x92);
    expect(Array.from(bytes.slice(result!.offset - 3, result!.offset))).toEqual([0x44,0x89,0x88]);
    expect(Array.from(bytes.slice(result!.offset + 8))).toEqual(media);
    expect(new DataView(durationBytes(12345, result!.scale)).getFloat64(0)).toBe(12345);
  });
  it("preserves unrecognized files", async () => {
    expect(await prepareWebmHeader(new Blob(["invalid"]))).toBeNull();
  });
  it("writes duration on memory download and preserves subsequent chunks", async () => {
    const writer = new MemoryDownloadWriter();
    await writer.write(new Blob([new Uint8Array([...header, ...media])]));
    await writer.write(new Blob(["tail"]));
    const output = await writer.close(60000);
    const bytes = await output.arrayBuffer();
    expect(new DataView(bytes).getFloat64(header.length + 3)).toBe(60000);
    expect(await output.slice(-4).text()).toBe("tail");
  });
});
