const MIME_TYPES = [
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
] as const;

export function selectMimeType(isSupported = MediaRecorder.isTypeSupported.bind(MediaRecorder)): string | null {
  return MIME_TYPES.find((mimeType) => isSupported(mimeType)) ?? null;
}
