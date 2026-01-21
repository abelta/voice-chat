# AI Voice Chat

A cross-platform Electron application for real-time voice transcription and interaction with AI models. Built with React, TypeScript, and Python audio processing.

## Features

- 🎤 **Real-time Audio Input** - Capture and process microphone input with automatic voice activity detection (VAD)
- 🗣️ **Live Transcription** - Convert speech to text using advanced ML models
- 🌐 **Multi-language Support** - English and Spanish with extensible language framework
- 📝 **Transcript Management** - View, manage, and clear transcription history
- 🎚️ **Device Selection** - Choose from available audio input devices
- 📊 **Model Progress Tracking** - Monitor ML model initialization and status

## Tech Stack

**Frontend:**

- React 18 + TypeScript
- Tailwind CSS for styling

**Desktop:**

- Electron with Vite

**Backend:**

- Python 3.x for audio processing and ML inference
- Whisper AI model for speech transcription (via Transformers)
- Transformers library for loading and running pre-trained models

![Settings](docs/images/settings.png)
![Settings](docs/images/app.png)

## Installation

### Prerequisites

- Node.js 16+ and npm
- Python 3.8+

### Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/voice-chat.git
cd voice-chat

# Install dependencies
npm install

# Install Python dependencies
pip install -r python/requirements.txt
```

## Development

### Start Development Server

Runs on Linux, Windows and MacOS.

```bash
npm run dev
```

## Testing

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm test:watch

# Generate coverage report
npm test:coverage
```

## Project Structure

```
voice-chat/
├── src/
│   ├── components/          # React UI components
│   │   ├── __tests__/       # Component tests
│   │   ├── AudioBar.tsx
│   │   ├── DeviceSelector.tsx
│   │   ├── Drawer.tsx
│   │   ├── LanguageSelector.tsx
│   │   ├── ModelProgress.tsx
│   │   └── TranscriptsList.tsx
│   ├── context/             # React Context providers
│   │   ├── __tests__/
│   │   ├── DevicesContext.tsx
│   │   ├── DrawerContext.tsx
│   │   ├── LanguageContext.tsx
│   │   ├── MicrophoneContext.tsx
│   │   └── TranscriptsContext.tsx
│   ├── hooks/               # Custom React hooks
│   │   ├── __tests__/
│   │   ├── useDevices.ts
│   │   ├── useLanguages.ts
│   │   ├── useDrawer.ts
│   │   ├── useMicrophone.ts
│   │   ├── useModelProgress.ts
│   │   └── useTranscripts.ts
│   ├── lib/                 # Utilities
│   ├── types/               # TypeScript definitions
│   ├── __tests__/           # App and main tests
│   ├── main.ts              # Electron main process
│   ├── preload.ts           # Preload script for IPC
│   ├── renderer.tsx         # React entry point
│   └── App.tsx              # Root React component
├── python/
│   ├── audio_processor.py   # Audio processing & ML inference
│   └── requirements.txt
├── docs/
│   └── images/              # README images
├── jest.config.js
├── tsconfig.json
└── package.json
```
