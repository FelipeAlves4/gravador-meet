import { describe, expect, it, vi } from "vitest";
import { MemoryDownloadWriter, wrapDirectWriter } from "./downloadWriter";
import { LocalFileWriter } from "./localFileWriter";

describe("download writer", () => {
  it("preserves chunk order and returns a local WebM", async () => {
    const writer = new MemoryDownloadWriter(10);
    await writer.write(new Blob(["abc"]));
    await writer.write(new Blob(["def"]));
    const file = await writer.close();
    expect(file.type).toBe("video/webm");
    expect(await file.text()).toBe("abcdef");
  });

  it("rejects recordings above the memory limit instead of reporting success", async () => {
    const writer = new MemoryDownloadWriter(4);
    await writer.write(new Blob(["1234"]));
    await expect(writer.write(new Blob(["5"]))).rejects.toThrow("MEMORY_LIMIT");
    await expect(writer.close()).rejects.toThrow("MEMORY_LIMIT");
    await writer.abort();
  });

  it("keeps direct file writes ordered and does not generate a second download", async () => {
    const writes: string[] = [];
    const close = vi.fn(async () => {});
    const writable = {
      write: async (chunk: Blob) => { writes.push(await chunk.text()); },
      close,
    } as unknown as FileSystemWritableFileStream;
    const writer = wrapDirectWriter(new LocalFileWriter(writable));
    await Promise.all([writer.write(new Blob(["first"])), writer.write(new Blob(["second"]))]);
    expect(await writer.close()).toBeNull();
    expect(writes).toEqual(["first", "second"]);
    expect(close).toHaveBeenCalledOnce();
  });
});
