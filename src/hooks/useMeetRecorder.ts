import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mixStreams, requestMicrophone } from "../services/audioMixer";
import { requestDisplayCapture, stopStream } from "../services/displayCapture";
import { createLocalFileWriter } from "../services/localFileWriter";
import { createPrivateDownloadWriter, MemoryDownloadWriter, wrapDirectWriter, type RecordingWriter } from "../services/downloadWriter";
import { createRecorder } from "../services/mediaRecorder";
import type { Compatibility, RecorderError, RecorderStatus, RecordingSettings, SaveMode } from "../types/recorder";
import { QUALITY_BITRATES } from "../types/recorder";
import { friendlyError } from "../utils/errorMessages";
import { recordedDuration } from "../utils/formatDuration";
import { formatDuration } from "../utils/formatDuration";
import { sanitizeFilename } from "../utils/sanitizeFilename";
import { useBeforeUnloadWarning } from "./useBeforeUnloadWarning";
import { useRecordingTimer } from "./useRecordingTimer";

const pageTitle = document.title;

function getCompatibility(): Compatibility {
  return {
    hasDisplayMedia: typeof navigator.mediaDevices?.getDisplayMedia === "function",
    hasMediaRecorder: typeof window.MediaRecorder !== "undefined",
    hasFileSystemAccess: "showSaveFilePicker" in window && typeof window.showSaveFilePicker === "function",
    hasPrivateStorage: typeof navigator.storage?.getDirectory === "function" &&
      typeof FileSystemFileHandle !== "undefined" && typeof FileSystemFileHandle.prototype.createWritable === "function",
    isSecureContext: window.isSecureContext,
  };
}

export interface MeetRecorder {
  status: RecorderStatus;
  compatibility: Compatibility;
  fileName: string | null;
  saveMode: SaveMode | null;
  downloadUrl: string | null;
  previewStream: MediaStream | null;
  tabHasAudio: boolean;
  microphoneStatus: "not-requested" | "active" | "denied";
  error: RecorderError | null;
  durationMs: number;
  selectFile: (name: string, mode: SaveMode) => Promise<void>;
  startCapture: (settings: RecordingSettings) => Promise<void>;
  continueWithoutTabAudio: (settings: RecordingSettings) => Promise<void>;
  chooseAnotherTab: () => void;
  pause: () => void;
  resume: () => void;
  finalizeRecording: () => Promise<void>;
  reset: () => void;
}

export function useMeetRecorder(): MeetRecorder {
  const compatibility = useMemo(getCompatibility, []);
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [fileName, setFileName] = useState<string | null>(null);
  const [saveMode, setSaveMode] = useState<SaveMode | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [previewStream, setPreviewStream] = useState<MediaStream | null>(null);
  const [tabHasAudio, setTabHasAudio] = useState(false);
  const [microphoneStatus, setMicrophoneStatus] = useState<"not-requested" | "active" | "denied">("not-requested");
  const [error, setError] = useState<RecorderError | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [accumulatedMs, setAccumulatedMs] = useState(0);
  const [completedDurationMs, setCompletedDurationMs] = useState(0);

  const fileHandleRef = useRef<FileSystemFileHandle | null>(null);
  const displayStreamRef = useRef<MediaStream | null>(null);
  const microphoneStreamRef = useRef<MediaStream | null>(null);
  const outputStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const writerRef = useRef<RecordingWriter | null>(null);
  const completedWriterRef = useRef<RecordingWriter | null>(null);
  const downloadUrlRef = useRef<string | null>(null);
  const recordingFailureRef = useRef<unknown>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const stopPromiseRef = useRef<Promise<void> | null>(null);
  const stopResolverRef = useRef<(() => void) | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const accumulatedRef = useRef(0);
  const finalizationRef = useRef<Promise<void> | null>(null);

  const liveDuration = useRecordingTimer(startedAt, accumulatedMs);
  useBeforeUnloadWarning(status === "recording" || status === "paused" || status === "finalizing" || status === "requesting-capture" || (status === "completed" && !!downloadUrl));

  useEffect(() => {
    if (status === "recording" || status === "paused") {
      document.title = `🔴 Gravando Meet — ${formatDuration(liveDuration)}`;
    }
  }, [liveDuration, status]);

  const setFailure = useCallback((message: string, detail?: unknown) => {
    console.error(message, detail);
    setError({ message, detail });
  }, []);

  const releaseResources = useCallback(async () => {
    stopStream(outputStreamRef.current);
    stopStream(displayStreamRef.current);
    stopStream(microphoneStreamRef.current);
    outputStreamRef.current = null;
    displayStreamRef.current = null;
    microphoneStreamRef.current = null;
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      try {
        await audioContextRef.current.close();
      } catch (resourceError) {
        console.error("Falha ao fechar AudioContext", resourceError);
      }
    }
    audioContextRef.current = null;
    recorderRef.current = null;
    stopPromiseRef.current = null;
    stopResolverRef.current = null;
    setPreviewStream(null);
    document.title = pageTitle;
  }, []);

  const finalizeRecording = useCallback(async () => {
    if (finalizationRef.current) return finalizationRef.current;

    const finish = async () => {
      setStatus("finalizing");
      const duration = recordedDuration(startedAtRef.current, accumulatedRef.current);
      startedAtRef.current = null;
      setStartedAt(null);
      setCompletedDurationMs(duration);
      let failure: RecorderError | null = null;
      const recorder = recorderRef.current;

      try {
        if (recorder && recorder.state !== "inactive") {
          try {
            recorder.requestData();
          } catch (requestDataError) {
            console.warn("Não foi possível solicitar o último bloco", requestDataError);
          }
          recorder.stop();
          await stopPromiseRef.current;
        }
        if (recordingFailureRef.current) throw recordingFailureRef.current;
        if (writerRef.current) {
          const result = await writerRef.current.close(duration);
          if (result) {
            const url = URL.createObjectURL(result);
            downloadUrlRef.current = url;
            completedWriterRef.current = writerRef.current;
            setDownloadUrl(url);
          }
        }
      } catch (finishError) {
        console.error("Falha ao finalizar gravação", finishError);
        failure = { message: friendlyError(finishError, "close"), detail: finishError };
        await writerRef.current?.abort();
      } finally {
        writerRef.current = null;
        await releaseResources();
        finalizationRef.current = null;
        if (failure) {
          setError(failure);
          setStatus("error");
        } else {
          setStatus("completed");
        }
      }
    };

    finalizationRef.current = finish();
    return finalizationRef.current;
  }, [releaseResources]);

  const beginRecording = useCallback(async (settings: RecordingSettings) => {
    const displayStream = displayStreamRef.current;
    const fileHandle = fileHandleRef.current;
    if (!displayStream || !saveMode || (saveMode === "direct" && !fileHandle)) return;
    setStatus("requesting-capture");
    recordingFailureRef.current = null;

    try {
      if (saveMode === "direct" && fileHandle) {
        writerRef.current = wrapDirectWriter(await createLocalFileWriter(fileHandle));
      } else if (saveMode === "opfs") {
        try { writerRef.current = await createPrivateDownloadWriter(); }
        catch { throw new Error("PRIVATE_STORAGE_UNAVAILABLE"); }
      } else {
        writerRef.current = new MemoryDownloadWriter();
      }
      let microphoneStream: MediaStream | null = null;
      if (settings.includeMicrophone) {
        try {
          microphoneStream = await requestMicrophone();
          microphoneStreamRef.current = microphoneStream;
          setMicrophoneStatus("active");
        } catch (microphoneError) {
          console.warn("Microfone indisponível", microphoneError);
          setMicrophoneStatus("denied");
          setError({ message: friendlyError(microphoneError, "microphone"), detail: microphoneError });
        }
      }

      if (displayStream.getVideoTracks().every((track) => track.readyState === "ended")) {
        throw new Error("CAPTURE_ENDED");
      }
      const mixed = mixStreams(displayStream, microphoneStream);
      outputStreamRef.current = mixed.stream;
      audioContextRef.current = mixed.audioContext;
      const recorder = createRecorder(mixed.stream, QUALITY_BITRATES[settings.quality]);
      recorderRef.current = recorder;
      stopPromiseRef.current = new Promise<void>((resolve) => {
        stopResolverRef.current = resolve;
      });
      recorder.onstop = () => stopResolverRef.current?.();
      recorder.onerror = (event) => {
        console.error("MediaRecorder reportou erro", event);
        recordingFailureRef.current = new Error("RECORDER_FAILED");
        setFailure("O navegador encontrou um erro durante a gravação.", event);
        void finalizeRecording();
      };
      recorder.ondataavailable = (event) => {
        if (event.data.size === 0 || !writerRef.current) return;
        void writerRef.current.write(event.data).catch((writeError) => {
          recordingFailureRef.current = writeError;
          setFailure(friendlyError(writeError, "write"), writeError);
          void finalizeRecording();
        });
      };

      const startTime = Date.now();
      startedAtRef.current = startTime;
      accumulatedRef.current = 0;
      setAccumulatedMs(0);
      setStartedAt(startTime);
      setError((current) => current?.detail ? current : null);
      recorder.start(2_000);
      setStatus("recording");
    } catch (startError) {
      setFailure(startError instanceof Error && startError.message === "UNSUPPORTED_CODEC"
        ? "Este navegador não oferece um formato WebM compatível para a gravação."
        : friendlyError(startError, "write"), startError);
      await writerRef.current?.abort();
      writerRef.current = null;
      await releaseResources();
      setStatus("error");
    }
  }, [finalizeRecording, releaseResources, saveMode, setFailure]);

  const selectFile = useCallback(async (requestedName: string, mode: SaveMode) => {
    setError(null);
    if (mode !== "direct") {
      fileHandleRef.current = null;
      setFileName(sanitizeFilename(requestedName));
      setSaveMode(mode);
      setStatus("file-selected");
      return;
    }
    if (!window.showSaveFilePicker) return;
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: sanitizeFilename(requestedName),
        types: [{ description: "Gravação WebM", accept: { "video/webm": [".webm"] } }],
      });
      fileHandleRef.current = handle;
      setFileName(handle.name);
      setSaveMode("direct");
      setStatus("file-selected");
    } catch (fileError) {
      if (fileError instanceof DOMException && fileError.name === "AbortError") {
        setError({ message: friendlyError(fileError, "file") });
      } else {
        setFailure(friendlyError(fileError, "file"), fileError);
      }
    }
  }, [setFailure]);

  const startCapture = useCallback(async (settings: RecordingSettings) => {
    if (!saveMode || (saveMode === "direct" && !fileHandleRef.current)) return;
    setError(null);
    setStatus("requesting-capture");
    try {
      const displayStream = await requestDisplayCapture();
      const videoTrack = displayStream.getVideoTracks()[0];
      if (!videoTrack) {
        stopStream(displayStream);
        throw new Error("NO_VIDEO");
      }
      const displaySurface = videoTrack.getSettings().displaySurface;
      if (displaySurface && displaySurface !== "browser") {
        stopStream(displayStream);
        setError({ message: "Selecione uma aba do navegador, e não a tela inteira ou uma janela." });
        setStatus("file-selected");
        return;
      }

      displayStreamRef.current = displayStream;
      setPreviewStream(displayStream);
      const hasAudio = displayStream.getAudioTracks().length > 0;
      setTabHasAudio(hasAudio);
      videoTrack.addEventListener("ended", () => {
        if (recorderRef.current) {
          void finalizeRecording();
          return;
        }
        stopStream(displayStreamRef.current);
        displayStreamRef.current = null;
        setPreviewStream(null);
        setStatus("file-selected");
        setError({ message: "O compartilhamento foi encerrado antes de a gravação começar. Selecione a aba novamente." });
      }, { once: true });
      if (!hasAudio) {
        setStatus("audio-warning");
        return;
      }
      await beginRecording(settings);
    } catch (captureError) {
      if (captureError instanceof DOMException && captureError.name === "AbortError") {
        setError({ message: friendlyError(captureError, "capture") });
        setStatus("file-selected");
      } else if (captureError instanceof Error && captureError.message === "NO_VIDEO") {
        setFailure("A fonte escolhida não contém vídeo. Selecione uma aba do navegador.", captureError);
        setStatus("file-selected");
      } else {
        setFailure(friendlyError(captureError, "capture"), captureError);
        setStatus("file-selected");
      }
    }
  }, [beginRecording, finalizeRecording, saveMode, setFailure]);

  const continueWithoutTabAudio = useCallback(async (settings: RecordingSettings) => {
    setError(null);
    await beginRecording(settings);
  }, [beginRecording]);

  const chooseAnotherTab = useCallback(() => {
    stopStream(displayStreamRef.current);
    displayStreamRef.current = null;
    setPreviewStream(null);
    setTabHasAudio(false);
    setStatus("file-selected");
  }, []);

  const pause = useCallback(() => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "recording") return;
    const elapsed = recordedDuration(startedAtRef.current, accumulatedRef.current);
    accumulatedRef.current = elapsed;
    startedAtRef.current = null;
    setAccumulatedMs(elapsed);
    setStartedAt(null);
    recorder.pause();
    setStatus("paused");
  }, []);

  const resume = useCallback(() => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "paused") return;
    const resumedAt = Date.now();
    startedAtRef.current = resumedAt;
    setStartedAt(resumedAt);
    recorder.resume();
    setStatus("recording");
  }, []);

  const reset = useCallback(() => {
    stopStream(displayStreamRef.current);
    stopStream(microphoneStreamRef.current);
    displayStreamRef.current = null;
    microphoneStreamRef.current = null;
    fileHandleRef.current = null;
    if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
    downloadUrlRef.current = null;
    void completedWriterRef.current?.dispose();
    completedWriterRef.current = null;
    setDownloadUrl(null);
    setSaveMode(null);
    recordingFailureRef.current = null;
    setPreviewStream(null);
    setFileName(null);
    setTabHasAudio(false);
    setMicrophoneStatus("not-requested");
    setError(null);
    setCompletedDurationMs(0);
    setAccumulatedMs(0);
    setStartedAt(null);
    startedAtRef.current = null;
    accumulatedRef.current = 0;
    document.title = pageTitle;
    setStatus("idle");
  }, []);

  return {
    status,
    compatibility,
    fileName,
    saveMode,
    downloadUrl,
    previewStream,
    tabHasAudio,
    microphoneStatus,
    error,
    durationMs: status === "completed" ? completedDurationMs : liveDuration,
    selectFile,
    startCapture,
    continueWithoutTabAudio,
    chooseAnotherTab,
    pause,
    resume,
    finalizeRecording,
    reset,
  };
}
