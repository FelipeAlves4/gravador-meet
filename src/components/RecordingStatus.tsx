interface Props { tabHasAudio: boolean; microphoneStatus: "not-requested" | "active" | "denied"; }
export function RecordingStatus({ tabHasAudio, microphoneStatus }: Props) {
  const microphone = microphoneStatus === "active" ? "ativo" : microphoneStatus === "denied" ? "não autorizado" : "desativado";
  return <dl className="status-list"><div><dt>Áudio da aba</dt><dd>{tabHasAudio ? "ativo" : "não incluído"}</dd></div><div><dt>Microfone</dt><dd>{microphone}</dd></div><div><dt>Salvamento local</dt><dd>em andamento</dd></div></dl>;
}
