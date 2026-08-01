import type { Compatibility } from "../types/recorder";

export function BrowserCompatibility({ compatibility }: { compatibility: Compatibility }) {
  const requirements = [
    ["Captura de aba", compatibility.hasDisplayMedia],
    ["Gravador de mídia", compatibility.hasMediaRecorder],
    ["Salvamento local", compatibility.hasFileSystemAccess],
    ["Contexto seguro", compatibility.isSecureContext],
  ];
  return (
    <main className="centered-card" aria-labelledby="compatibility-title">
      <span className="eyebrow">Verificação do navegador</span>
      <h1 id="compatibility-title">Este navegador não é compatível</h1>
      <p>Este gravador precisa ser aberto no Google Chrome ou Microsoft Edge atualizado, em um computador e por uma conexão HTTPS.</p>
      <ul className="requirement-list">
        {requirements.map(([label, passed]) => <li key={String(label)}><span aria-hidden="true">{passed ? "✓" : "×"}</span>{label}: {passed ? "disponível" : "indisponível"}</li>)}
      </ul>
      <p className="muted">O localhost é considerado seguro durante o desenvolvimento.</p>
    </main>
  );
}
