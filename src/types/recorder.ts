export type RecorderStatus =
  | "idle"
  | "file-selected"
  | "requesting-capture"
  | "audio-warning"
  | "recording"
  | "paused"
  | "finalizing"
  | "completed"
  | "error";

export type Quality = "economica" | "padrao" | "alta";

export interface RecordingSettings {
  name: string;
  quality: Quality;
  includeMicrophone: boolean;
}

export type SaveMode = "direct" | "opfs" | "memory";

export interface Compatibility {
  hasDisplayMedia: boolean;
  hasMediaRecorder: boolean;
  hasFileSystemAccess: boolean;
  hasPrivateStorage: boolean;
  isSecureContext: boolean;
}

export interface RecorderError {
  message: string;
  detail?: unknown;
}

export const QUALITY_BITRATES: Record<Quality, number> = {
  economica: 1_500_000,
  padrao: 3_000_000,
  alta: 5_000_000,
};

export const QUALITY_LABELS: Record<Quality, string> = {
  economica: "Econômica · 1,5 Mbps",
  padrao: "Padrão · 3 Mbps",
  alta: "Alta · 5 Mbps",
};
