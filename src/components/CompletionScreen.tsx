import { useState } from "react";
import { formatDuration } from "../utils/formatDuration";

interface Props { fileName: string; durationMs: number; downloadUrl: string | null; onNew: () => void; }

export function CompletionScreen({ fileName, durationMs, downloadUrl, onNew }: Props) {
  const [downloadRequested, setDownloadRequested] = useState(false);
  return <main className="centered-card success-card" aria-labelledby="success-title">
    <span className="success-mark" aria-hidden="true">✓</span><span className="eyebrow">Gravação concluída</span>
    <h1 id="success-title">{downloadUrl ? "Arquivo pronto para baixar" : "Arquivo salvo com sucesso"}</h1>
    <div className="completion-summary"><span><small>ARQUIVO</small><strong>{fileName}</strong></span><span><small>DURAÇÃO</small><strong>{formatDuration(durationMs)}</strong></span></div>
    <p>{downloadUrl ? "Baixe o vídeo e confirme que ele foi salvo e pode ser reproduzido antes de iniciar outra gravação ou fechar esta página." : "O arquivo foi salvo no local escolhido por você."} Nenhum conteúdo foi enviado para servidores.</p>
    <div className="button-row">
      {downloadUrl && <a className="button primary" href={downloadUrl} download={fileName} onClick={() => setDownloadRequested(true)}>Baixar gravação (.webm)</a>}
      <button type="button" className={downloadUrl ? "button secondary" : "button primary"} onClick={() => {
        if (!downloadUrl || window.confirm(downloadRequested ? "Confirme que o download terminou e o vídeo abre corretamente. Iniciar nova gravação?" : "A gravação ainda não foi baixada. Descartar e iniciar outra?")) onNew();
      }}>Fazer nova gravação</button>
    </div>
  </main>;
}
