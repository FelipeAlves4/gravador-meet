import { formatDuration } from "../utils/formatDuration";
interface Props { fileName: string; durationMs: number; onNew: () => void; }
export function CompletionScreen({ fileName, durationMs, onNew }: Props) {
  return <main className="centered-card success-card" aria-labelledby="success-title"><span className="success-mark" aria-hidden="true">✓</span><span className="eyebrow">Gravação concluída</span><h1 id="success-title">Arquivo salvo com sucesso</h1><p><strong>{fileName}</strong></p><p>Duração gravada: <strong>{formatDuration(durationMs)}</strong></p><p>O arquivo foi salvo no local escolhido por você. Nenhum conteúdo foi enviado para servidores.</p><div className="button-row"><button type="button" className="button primary" onClick={onNew}>Nova gravação</button><button type="button" className="button secondary" onClick={onNew}>Voltar ao início</button></div></main>;
}
