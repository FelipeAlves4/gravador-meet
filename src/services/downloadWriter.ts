import { prepareWebmHeader, durationBytes } from "./webmDuration";
import { LocalFileWriter } from "./localFileWriter";

export interface RecordingWriter {
  write(chunk: Blob): Promise<void>;
  close(durationMs?: number): Promise<Blob | null>;
  abort(): Promise<void>;
  dispose(): Promise<void>;
}

export const MEMORY_LIMIT = 256 * 1024 * 1024;

export class MemoryDownloadWriter implements RecordingWriter {
  private chunks: Blob[] = [];
  private size = 0;
  private failure: Error | null = null;

  constructor(private readonly limit = MEMORY_LIMIT) {}

  async write(chunk: Blob): Promise<void> {
    if (this.failure) throw this.failure;
    if (this.size + chunk.size > this.limit) {
      this.failure = new Error("MEMORY_LIMIT");
      throw this.failure;
    }
    this.chunks.push(chunk);
    this.size += chunk.size;
  }

  async close(durationMs?: number): Promise<Blob> {
    if (this.failure) throw this.failure;
    const first = this.chunks[0];
    if (first && durationMs !== undefined) {
      const prepared = await prepareWebmHeader(first);
      if (prepared) {
        this.chunks[0] = new Blob([prepared.blob.slice(0, prepared.offset), durationBytes(durationMs, prepared.scale), prepared.blob.slice(prepared.offset + 8)]);
      }
    }
    const result = new Blob(this.chunks, { type: "video/webm" });
    await this.dispose();
    return result;
  }

  async abort(): Promise<void> { await this.dispose(); }
  async dispose(): Promise<void> { this.chunks = []; this.size = 0; }
}

export function wrapDirectWriter(writer: LocalFileWriter): RecordingWriter {
  return {
    write: (chunk) => writer.write(chunk),
    close: async (durationMs) => { await writer.close(durationMs); return null; },
    abort: () => writer.abort(),
    dispose: async () => {},
  };
}

export async function createPrivateDownloadWriter(): Promise<RecordingWriter> {
  const directory = await navigator.storage.getDirectory();
  const name = "meet-recording-" + crypto.randomUUID() + ".webm";
  const handle = await directory.getFileHandle(name, { create: true });
  const dispose = async () => {
    try { await directory.removeEntry(name); }
    catch (error) { console.warn("Não foi possível remover o arquivo temporário", error); }
  };
  try {
    const writer = new LocalFileWriter(await handle.createWritable());
    return {
      write: (chunk) => writer.write(chunk),
      close: async (durationMs) => { await writer.close(durationMs); return handle.getFile(); },
      abort: async () => { await writer.abort(); await dispose(); },
      dispose,
    };
  } catch (error) {
    await dispose();
    throw error;
  }
}
