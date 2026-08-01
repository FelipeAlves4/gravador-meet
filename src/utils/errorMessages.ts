export function friendlyError(error: unknown, context: "file" | "capture" | "microphone" | "write" | "close" = "capture"): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "AbortError") return context === "file" ? "A escolha do arquivo foi cancelada." : "A seleção de compartilhamento foi cancelada.";
  if (name === "NotAllowedError") {
    if (context === "microphone") return "O acesso ao microfone foi negado. Você pode continuar só com o áudio da aba.";
    return context === "file" ? "Não foi possível usar esse arquivo. Verifique a permissão e tente outro local." : "A permissão necessária foi negada pelo navegador.";
  }
  if (name === "QuotaExceededError") return "Não há espaço suficiente em disco para continuar salvando a gravação.";
  if (name === "NotFoundError") return "O dispositivo ou arquivo escolhido não está mais disponível.";
  if (context === "write") return "O arquivo não pôde receber novos dados. A gravação foi finalizada para proteger o conteúdo já salvo.";
  if (context === "close") return "A gravação foi encerrada, mas houve um problema ao fechar o arquivo no disco.";
  if (context === "microphone") return "Não foi possível acessar o microfone. Você pode continuar só com o áudio da aba.";
  return "Não foi possível iniciar a captura. Tente novamente e escolha uma aba do navegador.";
}
