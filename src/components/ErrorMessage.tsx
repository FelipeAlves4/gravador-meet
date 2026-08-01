export function ErrorMessage({ message, onReset }: { message: string; onReset: () => void }) {
  return <main className="centered-card error-card" role="alert"><span className="warning-icon" aria-hidden="true">!</span><h1>Não foi possível concluir a gravação</h1><p>{message}</p><p className="muted">Os detalhes técnicos foram registrados apenas no console deste navegador.</p><button type="button" className="button primary" onClick={onReset}>Voltar ao início</button></main>;
}
