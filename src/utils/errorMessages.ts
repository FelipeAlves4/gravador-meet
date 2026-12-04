export function friendlyError(error: unknown, context: "file" | "capture" | "microphone" | "write" | "close" = "capture"): string {
  if (error instanceof Error) {
    if (error.message === "MEMORY_LIMIT") return "O limite de 256 MiB do modo memória foi atingido. A gravação não foi salva. Use o armazenamento temporário ou o salvamento direto para reuniões longas.";
    if (error.message === "PRIVATE_STORAGE_UNAVAILABLE") return "O armazenamento temporário não está disponível neste navegador. Tente novamente em uma janela normal ou escolha a alternativa em memória para uma gravação curta.";
    if (error.message === "CAPTURE_ENDED") return "O compartilhamento terminou antes de iniciar a gravação. Selecione a aba novamente.";
    if (error.message === "RECORDER_FAILED") return "O navegador encontrou um erro durante a gravação; não foi possível concluir o arquivo.";
  }
  const name = error instanceof DOMException ? error.name : "";
  if (name === "AbortError") return context === "file" ? "A escolha do arquivo foi cancelada." : "A seleção de compartilhamento foi cancelada.";
  if (name === "NotAllowedError") {
    if (context === "microphone") return "O acesso ao microfone foi negado. Você pode continuar só com o áudio da aba.";
    return context === "file" ? "Não foi possível usar esse arquivo. Verifique a permissão e tente outro local." : "O navegador não autorizou a captura. Selecione a aba e confirme o compartilhamento; confira as permissões do site.";
  }
  if (name === "QuotaExceededError") return "Não há espaço suficiente em disco para continuar salvando a gravação.";
  if (name === "NotFoundError") return "O dispositivo ou arquivo escolhido não está mais disponível.";
  if (context === "write") return "O arquivo não pôde receber novos dados. A gravação foi interrompida e o salvamento não pôde ser garantido.";
  if (context === "close") return "A gravação foi encerrada, mas houve um problema ao fechar o arquivo no disco.";
  if (context === "microphone") return "Não foi possível acessar o microfone. Você pode continuar só com o áudio da aba.";
  return "Não foi possível iniciar a captura. Tente novamente e escolha uma aba do navegador.";
}
