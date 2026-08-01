export class LocalFileWriter {
  private queue: Promise<void> = Promise.resolve();
  private failure: unknown = null;

  constructor(private readonly writable: FileSystemWritableFileStream) {}

  write(chunk: Blob): Promise<void> {
    this.queue = this.queue.then(async () => {
      if (this.failure) throw this.failure;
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

  async close(): Promise<void> {
    await this.flush();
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
