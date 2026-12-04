import { useState } from "react";
import { AudioWarning } from "./components/AudioWarning";
import { BrowserCompatibility } from "./components/BrowserCompatibility";
import { CaptureInstructions } from "./components/CaptureInstructions";
import { CompletionScreen } from "./components/CompletionScreen";
import { ErrorMessage } from "./components/ErrorMessage";
import { FileSelection } from "./components/FileSelection";
import { RecorderSetup } from "./components/RecorderSetup";
import { RecordingPanel } from "./components/RecordingPanel";
import { useMeetRecorder } from "./hooks/useMeetRecorder";
import type { RecordingSettings } from "./types/recorder";

const initialSettings: RecordingSettings = { name: "", quality: "padrao", includeMicrophone: false };

function App() {
  const [settings, setSettings] = useState<RecordingSettings>(initialSettings);
  const recorder = useMeetRecorder();
  const { hasDisplayMedia, hasMediaRecorder, isSecureContext } = recorder.compatibility;
  const compatible = hasDisplayMedia && hasMediaRecorder && isSecureContext;

  if (!compatible) return <BrowserCompatibility compatibility={recorder.compatibility} />;
  if (recorder.status === "completed") return <CompletionScreen fileName={recorder.fileName ?? "gravação.webm"} durationMs={recorder.durationMs} downloadUrl={recorder.downloadUrl} onNew={recorder.reset} />;
  if (recorder.status === "error") return <ErrorMessage message={recorder.error?.message ?? "Ocorreu um erro inesperado."} onReset={recorder.reset} />;
  if (recorder.status === "audio-warning") return <AppShell><AudioWarning onBack={recorder.chooseAnotherTab} onContinue={() => void recorder.continueWithoutTabAudio(settings)} /></AppShell>;
  if (recorder.status === "recording" || recorder.status === "paused") {
    return <AppShell><RecordingPanel paused={recorder.status === "paused"} durationMs={recorder.durationMs} fileName={recorder.fileName ?? "gravação.webm"} quality={settings.quality} stream={recorder.previewStream} tabHasAudio={recorder.tabHasAudio} microphoneStatus={recorder.microphoneStatus} onPause={recorder.pause} onResume={recorder.resume} onFinalize={() => void recorder.finalizeRecording()} /></AppShell>;
  }
  if (recorder.status === "finalizing") return <AppShell><section className="centered-card compact"><span className="spinner" aria-hidden="true" /><h1>Finalizando e salvando…</h1><p>Os últimos blocos estão sendo processados. Não feche esta página.</p></section></AppShell>;

  const selectingCapture = recorder.status === "requesting-capture";
  return <AppShell>
    <ProgressSteps fileSelected={Boolean(recorder.fileName)} />
    <RecorderSetup settings={settings} setSettings={setSettings} />
    <FileSelection fileName={recorder.fileName} saveMode={recorder.saveMode} compatibility={recorder.compatibility} onSelect={(mode) => void recorder.selectFile(settings.name, mode)} disabled={selectingCapture} />
    {recorder.fileName && <CaptureInstructions busy={selectingCapture} onStart={() => void recorder.startCapture(settings)} />}
    {recorder.error && <p className="inline-message" role="status">{recorder.error.message}</p>}
    <p className="legal-note">Avise os participantes e obtenha as autorizações necessárias antes de iniciar uma gravação.</p>
  </AppShell>;
}

function AppShell({ children }: { children: React.ReactNode }) {
  return <main className="app-shell"><header className="site-header"><a className="brand" href="/" aria-label="Meet Recorder — início"><span className="logo-mark" aria-hidden="true">●</span><span>Meet Recorder <small>Local</small></span></a><span className="local-badge"><span aria-hidden="true">⌁</span> Só no seu dispositivo</span></header>{children}</main>;
}

function ProgressSteps({ fileSelected }: { fileSelected: boolean }) {
  return <nav className="progress-steps" aria-label="Etapas da gravação">
    <span className="progress-step done"><b>1</b> Configure</span>
    <span className={`progress-line${fileSelected ? " done" : ""}`} aria-hidden="true" />
    <span className={`progress-step${fileSelected ? " done" : ""}`}><b>2</b> Salve o arquivo</span>
    <span className={`progress-line${fileSelected ? " done" : ""}`} aria-hidden="true" />
    <span className={`progress-step${fileSelected ? " active" : ""}`}><b>3</b> Selecione a aba</span>
  </nav>;
}

export default App;
