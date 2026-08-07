import type { Dispatch, SetStateAction } from "react";
import { QUALITY_LABELS, type RecordingSettings } from "../types/recorder";

interface Props {
  settings: RecordingSettings;
  setSettings: Dispatch<SetStateAction<RecordingSettings>>;
}

export function RecorderSetup({ settings, setSettings }: Props) {
  return (
    <section className="setup-card" aria-labelledby="setup-title">
      <div>
        <span className="eyebrow">Gravação local</span>
        <h1 id="setup-title">Grave sua reunião com controle</h1>
        <p className="lead">Defina suas preferências. Em seguida, escolha o arquivo e a aba do Meet — tudo permanece no seu computador.</p>
      </div>
      <div className="form-grid">
        <label>
          <span>Nome da gravação</span>
          <input value={settings.name} onChange={(event) => setSettings((current) => ({ ...current, name: event.target.value }))} placeholder="reuniao-meet" autoComplete="off" />
        </label>
        <label>
          <span>Qualidade</span>
          <select value={settings.quality} onChange={(event) => setSettings((current) => ({ ...current, quality: event.target.value as RecordingSettings["quality"] }))}>
            {Object.entries(QUALITY_LABELS).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
          <small className="field-hint">A opção padrão equilibra nitidez e tamanho do arquivo.</small>
        </label>
      </div>
      <label className="check-row">
        <input type="checkbox" checked={settings.includeMicrophone} onChange={(event) => setSettings((current) => ({ ...current, includeMicrophone: event.target.checked }))} />
        <span><strong>Incluir minha voz pelo microfone</strong><small>O microfone será solicitado somente ao iniciar a gravação.</small></span>
      </label>
      <div className="privacy-note"><span aria-hidden="true">✓</span><p><strong>Privacidade local.</strong> A gravação é processada e salva no seu dispositivo. Nenhum vídeo ou áudio é enviado para servidores.</p></div>
    </section>
  );
}
