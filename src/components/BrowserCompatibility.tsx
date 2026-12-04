import type { Compatibility } from "../types/recorder";

export function BrowserCompatibility({ compatibility }: { compatibility: Compatibility }) {
  const requirements = [
    ["Captura de aba", compatibility.hasDisplayMedia],
    ["Gravador de mídia", compatibility.hasMediaRecorder],
    ["Contexto seguro", compatibility.isSecureContext],
  ];
  return (
    <main className="centered-card" aria-labelledby="compatibility-title">
      <span className="eyebrow">Verificação do navegador</span>
      <h1 id="compatibility-title">Este navegador não é compatível</h1>
      <p>Abra o gravador no Brave, Google Chrome ou Microsoft Edge atualizado, em um computador e por HTTPS. O salvamento direto não é obrigatório: existe uma opção de download.</p>
      <ul className="requirement-list">
        {requirements.map(([label, passed]) => <li key={String(label)}><span aria-hidden="true">{passed ? "✓" : "×"}</span>{label}: {passed ? "disponível" : "indisponível"}</li>)}
      </ul>
      <p className="muted">O localhost é considerado seguro durante o desenvolvimento.</p>
    </main>
  );
}
