import type { Quality } from "../types/recorder";
import { QUALITY_LABELS } from "../types/recorder";
import { RecordingPreview } from "./RecordingPreview";
import { RecordingStatus } from "./RecordingStatus";
import { RecordingTimer } from "./RecordingTimer";

interface Props {
  paused: boolean; durationMs: number; fileName: string; quality: Quality; stream: MediaStream | null; tabHasAudio: boolean;
  microphoneStatus: "not-requested" | "active" | "denied"; onPause: () => void; onResume: () => void; onFinalize: () => void;
}
export function RecordingPanel(props: Props) {
  return <main className="recording-layout" aria-live="polite">
    <section className="recording-card">
      <div className="recording-heading"><span className={props.paused ? "record-dot paused" : "record-dot"} aria-hidden="true" /><div><p>{props.paused ? "Gravação pausada" : "Gravando"}</p><RecordingTimer durationMs={props.durationMs} /></div></div>
      <RecordingStatus tabHasAudio={props.tabHasAudio} microphoneStatus={props.microphoneStatus} />
      {props.microphoneStatus === "denied" && <p className="inline-message">O microfone não foi autorizado; a gravação segue somente com o áudio disponível da aba.</p>}
      <div className="recording-details"><span>{props.fileName}</span><span>{QUALITY_LABELS[props.quality]}</span></div>
      <div className="button-row">{props.paused ? <button type="button" className="button secondary" onClick={props.onResume}>Continuar</button> : <button type="button" className="button secondary" onClick={props.onPause}>Pausar</button>}<button type="button" className="button danger" onClick={props.onFinalize}>Finalizar e salvar</button></div>
      <p className="important-note">Você pode mudar de aba, janela ou abrir outros programas. A aba selecionada continuará sendo gravada. Não feche esta página nem a aba do Meet.</p>
      <p className="muted">Não atualize nem feche esta página durante a gravação. O aviso do navegador reduz o risco, mas não impede totalmente a perda do arquivo.</p>
    </section>
    <RecordingPreview stream={props.stream} />
  </main>;
}
