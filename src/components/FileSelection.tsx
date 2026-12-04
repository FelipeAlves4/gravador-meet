import type { Compatibility, SaveMode } from "../types/recorder";

interface Props {
  fileName: string | null;
  saveMode: SaveMode | null;
  compatibility: Compatibility;
  onSelect: (mode: SaveMode) => void;
  disabled?: boolean;
}

export function FileSelection({ fileName, saveMode, compatibility, onSelect, disabled }: Props) {
  const downloadMode = compatibility.hasPrivateStorage ? "opfs" : "memory";
  return (
    <section className="step-card" aria-labelledby="file-title">
      <div><span className="step-number">2</span><h2 id="file-title">Escolha como salvar</h2><p>Salve diretamente em um arquivo ou faça o download ao finalizar.</p></div>
      <div className="button-row">
        {compatibility.hasFileSystemAccess && <button type="button" className="button secondary" onClick={() => onSelect("direct")} disabled={disabled}>{saveMode === "direct" ? "Trocar arquivo" : "Escolher arquivo"}</button>}
        <button type="button" className="button secondary" onClick={() => onSelect(downloadMode)} disabled={disabled}>Preparar download {downloadMode === "memory" ? "(memória)" : "(recomendado no Brave)"}</button>
        {compatibility.hasPrivateStorage && <button type="button" className="button secondary" onClick={() => onSelect("memory")} disabled={disabled}>Alternativa em memória</button>}
      </div>
      {fileName && <p className="file-name" aria-live="polite"><span className="file-check" aria-hidden="true">✓</span><span><small>{saveMode === "direct" ? "ARQUIVO PRONTO" : "DOWNLOAD PREPARADO"}</small><strong>{fileName}</strong></span></p>}
      {saveMode === "direct" && <p className="muted">O navegador não informa o caminho completo do arquivo.</p>}
      {saveMode === "opfs" && <p className="muted">O vídeo será armazenado temporariamente no disco pelo navegador. Baixe o arquivo antes de fechar a página.</p>}
      {(saveMode === "memory" || !compatibility.hasPrivateStorage) && <p className="important-note">Modo memória: somente gravações curtas, limite de 256 MiB. Se exceder o limite, a gravação falhará e não poderá ser baixada. Não feche a página antes de baixar.</p>}
    </section>
  );
}
