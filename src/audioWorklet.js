// Audio worklet processor for capturing raw audio samples
class AudioProcessorWorklet extends AudioWorkletProcessor {
  constructor() {
    super()
    this.isSpeaking = false
    this.port.onmessage = (event) => {
      if (event.data.command === 'setConfig') {
        this.isSpeaking = event.data.isSpeaking
      }
    }
  }

  process(inputs) {
    const inputData = inputs[0]?.[0]

    if (this.isSpeaking && inputData) {
      // Convert float32 to int16
      const int16Data = new Int16Array(inputData.length)
      for (let i = 0; i < inputData.length; i++) {
        int16Data[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7fff
      }

      // Send audio data back to main thread
      this.port.postMessage({
        audioData: int16Data,
        type: 'audioData',
      })
    }

    // Return true to keep the processor alive
    return true
  }
}

registerProcessor('audio-processor', AudioProcessorWorklet)
