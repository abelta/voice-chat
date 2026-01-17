import { spawn, ChildProcess } from 'child_process'
import { app, BrowserWindow, ipcMain } from 'electron'
import started from 'electron-squirrel-startup'
import path from 'node:path'

let pythonAudioProcess: ChildProcess | null = null
let mainWindow: BrowserWindow | null = null

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit()
}

const createWindow = (): BrowserWindow => {
  // Create the browser window.
  const window = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  })

  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    window.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL)
  } else {
    window.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`))
  }

  // Enable dev tools with F12 only in development mode
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    window.webContents.on('before-input-event', (event, input) => {
      if (input.key.toLowerCase() === 'f12') {
        window.webContents.toggleDevTools()
        event.preventDefault()
      }
    })
  }

  // Remove the application menu
  window.removeMenu()

  return window
}

const startPythonAudioProcess = () => {
  const scriptPath = path.join(__dirname, '../../python/audio_processor.py')
  console.log(`Starting Python process from: ${scriptPath}`)
  pythonAudioProcess = spawn('python3', [scriptPath])

  pythonAudioProcess.stdout.on('data', (data: Buffer) => {
    // Parse JSON from Python stdout
    const lines = data.toString().trim().split('\n')
    for (const line of lines) {
      try {
        const parsed = JSON.parse(line)
        if (parsed.type === 'transcript') {
          // Send transcript to all renderer windows

          mainWindow?.webContents.send('transcript', parsed.text)
        } else if (parsed.type === 'model_progress') {
          // Send model progress to all renderer windows
          console.log(
            `Model progress: ${parsed.status} - ${parsed.message}` +
              (parsed.progress !== undefined ? ` (${parsed.progress}%)` : ''),
          )
          mainWindow?.webContents.send('model-progress', {
            status: parsed.status,
            message: parsed.message,
            progress: parsed.progress,
          })
        }
      } catch {
        // Not JSON, just log it
        console.log(`Python stdout: ${line}`)
      }
    }
  })

  pythonAudioProcess.stderr.on('data', (data: Buffer) => {
    console.log(`Python stderr: ${data.toString()}`)
  })

  pythonAudioProcess.on('close', (code: number) => {
    console.log(`Python process exited with code ${code}`)
  })

  pythonAudioProcess.on('error', (err: any) => {
    console.error(`Failed to start Python process: ${err}`)
  })

  // Initialize the model as soon as the process starts (with retry logic)
  const initializeModelWithRetry = (attempts = 0, maxAttempts = 5) => {
    if (attempts >= maxAttempts) {
      console.error('Failed to send initialize_model command after multiple attempts')
      return
    }

    if (!pythonAudioProcess || !pythonAudioProcess.stdin.writable) {
      console.log(`Python process not ready, retrying... (attempt ${attempts + 1}/${maxAttempts})`)
      setTimeout(() => initializeModelWithRetry(attempts + 1, maxAttempts), 500)
      return
    }

    try {
      console.log('Sending initialize_model command to Python process')
      const marker = Buffer.allocUnsafe(4)
      marker.writeUInt32LE(0xfffffffe, 0)
      const commandJson = JSON.stringify({ type: 'initialize_model' })
      pythonAudioProcess.stdin.write(marker)
      pythonAudioProcess.stdin.write(Buffer.from(commandJson + '\n', 'utf-8'))
      console.log('Model initialization command sent successfully')
    } catch (err) {
      console.error('Error sending initialize_model command:', err)
      // Retry if write failed
      setTimeout(() => initializeModelWithRetry(attempts + 1, maxAttempts), 500)
    }
  }

  initializeModelWithRetry()
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.on('ready', () => {
  mainWindow = createWindow()
  startPythonAudioProcess()
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// On OS X it's common to re-create a window in the app when the
app.on('activate', () => {
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    mainWindow = createWindow()
  }
})

ipcMain.on('audio-chunk', (event, audioData: Uint8Array) => {
  if (pythonAudioProcess && pythonAudioProcess.stdin.writable) {
    // Send audio data to Python process
    pythonAudioProcess.stdin.write(Buffer.from(audioData))
  }
})

ipcMain.on('set-language', (event, language: string) => {
  if (pythonAudioProcess && pythonAudioProcess.stdin.writable) {
    // Send language preference to Python using special marker
    // 0xFFFFFFFE is the marker for JSON command
    const marker = Buffer.allocUnsafe(4)
    marker.writeUInt32LE(0xfffffffe, 0)
    const commandJson = JSON.stringify({ type: 'set_language', language })
    pythonAudioProcess.stdin.write(marker)
    pythonAudioProcess.stdin.write(Buffer.from(commandJson + '\n', 'utf-8'))
  }
})

app.on('quit', () => {
  if (pythonAudioProcess) {
    pythonAudioProcess.kill()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
