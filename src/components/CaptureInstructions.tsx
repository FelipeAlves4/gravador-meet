interface Props { onStart: () => void; busy: boolean; }

export function CaptureInstructions({ onStart, busy }: Props) {
  return (
    <section className="step-card capture-card" aria-labelledby="capture-title">
      <div><span className="step-number">3</span><h2 id="capture-title">Selecione a aba do Meet</h2></div>
      <ol>
        <li>Selecione <strong>“Aba do Brave”, “Aba do Chrome” ou “Aba do navegador”</strong> no seletor.</li>
        <li>Escolha a aba em que o Google Meet está aberto.</li>
        <li>Ative <strong>“Compartilhar áudio da guia”</strong> (ou “Compartilhar áudio da aba”), se disponível.</li>
        <li>Não escolha a tela inteira nem esta aba do gravador.</li>
      </ol>
      <button type="button" className="button primary start-button" onClick={onStart} disabled={busy}>{busy ? "Abrindo seletor…" : <><span aria-hidden="true">●</span> Selecionar aba e iniciar</>}</button>
      <p className="muted">A escolha da aba é feita pelo navegador; este site não consegue identificar seu endereço.</p>
    </section>
  );
}
