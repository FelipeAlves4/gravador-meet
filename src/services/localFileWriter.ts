import { prepareWebmHeader, durationBytes, type WebmHeader } from "./webmDuration";

export class LocalFileWriter {
  private queue: Promise<void> = Promise.resolve();
  private failure: unknown = null;
  private first = true;
  private header: Pick<WebmHeader, "offset" | "scale"> | null = null;

  constructor(private readonly writable: FileSystemWritableFileStream) {}

  write(chunk: Blob): Promise<void> {
    this.queue = this.queue.then(async () => {
      if (this.failure) throw this.failure;
      if (this.first) {
        this.first = false;
        const prepared = await prepareWebmHeader(chunk);
        if (prepared) {
          this.header = { offset: prepared.offset, scale: prepared.scale };
          chunk = prepared.blob;
        }
      }
      await this.writable.write(chunk);
    });
    this.queue = this.queue.catch((error: unknown) => {
      this.failure = error;
      throw error;
    });
    return this.queue;
  }

  async flush(): Promise<void> {
    await this.queue;
  }

  async close(durationMs?: number): Promise<void> {
    await this.flush();
    if (this.header && durationMs !== undefined) {
      await this.writable.write({ type: "write", position: this.header.offset, data: durationBytes(durationMs, this.header.scale) });
    }
    await this.writable.close();
  }

  async abort(): Promise<void> {
    try {
      await this.writable.abort?.(this.failure);
    } catch (error) {
      console.error("Falha ao abortar o arquivo", error);
    }
  }
}

export async function createLocalFileWriter(handle: FileSystemFileHandle): Promise<LocalFileWriter> {
  return new LocalFileWriter(await handle.createWritable());
}
