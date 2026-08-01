export interface MixedAudioResult {
  stream: MediaStream;
  audioContext: AudioContext | null;
}

export async function requestMicrophone(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({ audio: true });
}

export function mixStreams(displayStream: MediaStream, microphoneStream: MediaStream | null): MixedAudioResult {
  const videoTracks = displayStream.getVideoTracks();
  if (!microphoneStream) return { stream: new MediaStream([...videoTracks, ...displayStream.getAudioTracks()]), audioContext: null };

  const audioContext = new AudioContext();
  const destination = audioContext.createMediaStreamDestination();
  const tabAudio = displayStream.getAudioTracks();
  if (tabAudio.length) audioContext.createMediaStreamSource(new MediaStream(tabAudio)).connect(destination);
  audioContext.createMediaStreamSource(microphoneStream).connect(destination);
  return { stream: new MediaStream([...videoTracks, ...destination.stream.getAudioTracks()]), audioContext };
}
