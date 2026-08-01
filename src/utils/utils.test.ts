import { describe, expect, it } from "vitest";
import { friendlyError } from "./errorMessages";
import { formatDuration, recordedDuration } from "./formatDuration";
import { isStatusTransitionAllowed } from "./recorderState";
import { sanitizeFilename } from "./sanitizeFilename";
import { selectMimeType } from "./selectMimeType";

describe("sanitizeFilename", () => {
  it("removes invalid characters and avoids duplicate extensions", () => {
    expect(sanitizeFilename("  reunião: final.webm  ")).toBe("reunião final.webm");
    expect(sanitizeFilename("reunião.webm.webm")).toBe("reunião.webm");
    expect(sanitizeFilename("a/b\\c")).toBe("a b c.webm");
  });

  it("uses a fallback for an empty name", () => {
    expect(sanitizeFilename("   ", "reuniao-meet-2026-08-01-10-30.webm")).toBe("reuniao-meet-2026-08-01-10-30.webm");
  });
});

describe("formatDuration and recordedDuration", () => {
  it("formats a duration as HH:MM:SS", () => {
    expect(formatDuration(3_723_999)).toBe("01:02:03");
  });

  it("excludes paused time from a recorded duration", () => {
    expect(recordedDuration(10_000, 5_000, 14_250)).toBe(9_250);
    expect(recordedDuration(null, 9_250, 99_999)).toBe(9_250);
  });
});

describe("selectMimeType", () => {
  it("uses VP9 before VP8 and generic WebM", () => {
    expect(selectMimeType((type) => type === "video/webm;codecs=vp8,opus")).toBe("video/webm;codecs=vp8,opus");
  });

  it("returns null when WebM is unavailable", () => {
    expect(selectMimeType(() => false)).toBeNull();
  });
});

describe("recorder state machine", () => {
  it("allows expected transitions and rejects contradictory ones", () => {
    expect(isStatusTransitionAllowed("file-selected", "requesting-capture")).toBe(true);
    expect(isStatusTransitionAllowed("recording", "completed")).toBe(false);
    expect(isStatusTransitionAllowed("paused", "recording")).toBe(true);
  });
});

describe("friendlyError", () => {
  it("maps browser errors to useful messages", () => {
    expect(friendlyError(new DOMException("", "AbortError"), "file")).toContain("cancelada");
    expect(friendlyError(new DOMException("", "QuotaExceededError"), "write")).toContain("espaço");
  });
});
