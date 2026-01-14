import { contextBridge, ipcRenderer } from 'electron'

// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

contextBridge.exposeInMainWorld('electron', {
  sendAudioChunk: (audioData: Uint8Array) => {
    ipcRenderer.send('audio-chunk', audioData)
  },
  onTranscript: (callback: (text: string) => void) => {
    ipcRenderer.on('transcript', (_event, text: string) => callback(text))
  },
  onModelProgress: (callback: (status: string, message: string) => void) => {
    ipcRenderer.on('model-progress', (_event, data: { status: string; message: string }) => {
      callback(data.status, data.message)
    })
  },
  setLanguage: (language: string) => {
    ipcRenderer.send('set-language', language)
  },
})
