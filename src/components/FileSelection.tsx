interface Props { fileName: string | null; onSelect: () => void; disabled?: boolean; }

export function FileSelection({ fileName, onSelect, disabled }: Props) {
  return (
    <section className="step-card" aria-labelledby="file-title">
      <div><span className="step-number">1</span><h2 id="file-title">Escolha onde salvar</h2><p>O vídeo será escrito diretamente neste arquivo durante a gravação.</p></div>
      <button type="button" className="button secondary" onClick={onSelect} disabled={disabled}>{fileName ? "Trocar arquivo" : "Escolher arquivo"}</button>
      {fileName && <p className="file-name" aria-live="polite"><span className="file-check" aria-hidden="true">✓</span><span><small>ARQUIVO PRONTO</small><strong>{fileName}</strong></span></p>}
      <p className="muted">Por segurança, o navegador não informa o caminho completo.</p>
    </section>
  );
}
