import { formatDuration } from "../utils/formatDuration";
interface Props { fileName: string; durationMs: number; onNew: () => void; }
export function CompletionScreen({ fileName, durationMs, onNew }: Props) {
  return <main className="centered-card success-card" aria-labelledby="success-title"><span className="success-mark" aria-hidden="true">✓</span><span className="eyebrow">Gravação concluída</span><h1 id="success-title">Arquivo salvo com sucesso</h1><div className="completion-summary"><span><small>ARQUIVO</small><strong>{fileName}</strong></span><span><small>DURAÇÃO</small><strong>{formatDuration(durationMs)}</strong></span></div><p>O arquivo foi salvo no local escolhido por você. Nenhum conteúdo foi enviado para servidores.</p><div className="button-row"><button type="button" className="button primary" onClick={onNew}>Fazer nova gravação</button></div></main>;
}
