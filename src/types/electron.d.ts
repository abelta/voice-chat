export interface ElectronAPI {
  sendAudioChunk: (audioData: Uint8Array) => void
  onTranscript: (callback: (text: string) => void) => void
}

declare global {
  interface Window {
    electron: ElectronAPI
  }
}
