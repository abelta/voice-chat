export interface ElectronAPI {
  sendAudioChunk: (audioData: Uint8Array) => void
  onTranscript: (callback: (text: string) => void) => void
  onModelProgress: (callback: (status: string, message: string, progress?: number) => void) => void
  setLanguage: (language: string) => void
}

declare global {
  interface Window {
    electron: ElectronAPI
  }
}
