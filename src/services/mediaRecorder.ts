import { selectMimeType } from "../utils/selectMimeType";

export function createRecorder(stream: MediaStream, videoBitsPerSecond: number): MediaRecorder {
  const mimeType = selectMimeType();
  if (!mimeType) throw new Error("UNSUPPORTED_CODEC");
  return new MediaRecorder(stream, { mimeType, videoBitsPerSecond });
}
