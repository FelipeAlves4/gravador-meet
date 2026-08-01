import { formatDuration } from "../utils/formatDuration";

export function RecordingTimer({ durationMs }: { durationMs: number }) { return <time className="timer">{formatDuration(durationMs)}</time>; }
