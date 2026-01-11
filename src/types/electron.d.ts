export interface ElectronAPI {
  sendAudioChunk: (audioData: Uint8Array) => void;
}

declare global {
  interface Window {
    electron: ElectronAPI;
  }
}
