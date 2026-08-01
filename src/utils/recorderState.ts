import type { RecorderStatus } from "../types/recorder";

const transitions: Record<RecorderStatus, RecorderStatus[]> = {
  idle: ["file-selected", "error"],
  "file-selected": ["requesting-capture", "idle", "error"],
  "requesting-capture": ["audio-warning", "recording", "file-selected", "error"],
  "audio-warning": ["recording", "file-selected", "error"],
  recording: ["paused", "finalizing", "error"],
  paused: ["recording", "finalizing", "error"],
  finalizing: ["completed", "error"],
  completed: ["idle", "file-selected"],
  error: ["idle", "file-selected", "finalizing"],
};

export function isStatusTransitionAllowed(from: RecorderStatus, to: RecorderStatus): boolean {
  return transitions[from].includes(to);
}
