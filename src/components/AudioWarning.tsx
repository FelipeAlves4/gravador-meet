interface Props { onBack: () => void; onContinue: () => void; }

export function AudioWarning({ onBack, onContinue }: Props) {
  return (
    <section className="warning-card" role="alert" aria-labelledby="audio-warning-title">
      <span className="warning-icon" aria-hidden="true">!</span>
      <div><h2 id="audio-warning-title">A aba foi selecionada sem áudio</h2><p>Volte e marque “Compartilhar áudio da guia” para gravar o som da reunião.</p></div>
      <div className="button-row"><button type="button" className="button secondary" onClick={onBack}>Selecionar novamente</button><button type="button" className="button primary" onClick={onContinue}>Continuar sem áudio</button></div>
    </section>
  );
}
