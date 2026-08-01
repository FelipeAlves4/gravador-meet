import { useEffect, useRef } from "react";

export function RecordingPreview({ stream }: { stream: MediaStream | null }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => { if (videoRef.current) videoRef.current.srcObject = stream; }, [stream]);
  return <video className="preview" ref={videoRef} muted playsInline autoPlay aria-label="Prévia sem áudio da aba capturada" />;
}
