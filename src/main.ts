import { spawn, ChildProcess } from 'child_process'
import { app, BrowserWindow, ipcMain } from 'electron'
import started from 'electron-squirrel-startup'
import path from 'node:path'

let pythonProcess: ChildProcess | null = null
let currentLanguage: string = 'es'

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit()
}

const createWindow = () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  })

  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`))
  }

  // Open the DevTools.
  mainWindow.webContents.openDevTools()
}

function startPythonAudioProcess() {
  const scriptPath = path.join(__dirname, '../../python/audio_processor.py')
  pythonProcess = spawn('python3', [scriptPath])

  pythonProcess.stdout.on('data', (data: Buffer) => {
    // Parse JSON from Python stdout
    const lines = data.toString().trim().split('\n')
    for (const line of lines) {
      try {
        const parsed = JSON.parse(line)
        if (parsed.type === 'transcript') {
          // Send transcript to all renderer windows
          BrowserWindow.getAllWindows().forEach((win) => {
            win.webContents.send('transcript', parsed.text)
          })
        } else if (parsed.type === 'model_progress') {
          // Send model progress to all renderer windows
          BrowserWindow.getAllWindows().forEach((win) => {
            win.webContents.send('model-progress', {
              status: parsed.status,
              message: parsed.message,
            })
          })
        }
      } catch {
        // Not JSON, just log it
        console.log(`Python stdout: ${line}`)
      }
    }
  })

  pythonProcess.on('close', (code: number) => {
    console.log(`Python process exited with code ${code}`)
  })
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.on('ready', () => {
  createWindow()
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

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

ipcMain.on('audio-chunk', (event, audioData: Uint8Array) => {
  if (pythonProcess && pythonProcess.stdin.writable) {
    // Send audio data to Python process
    pythonProcess.stdin.write(Buffer.from(audioData))
  }
})

ipcMain.on('set-language', (event, language: string) => {
  currentLanguage = language
  if (pythonProcess && pythonProcess.stdin.writable) {
    // Send language preference to Python using special marker
    // 0xFFFFFFFE is the marker for JSON command
    const marker = Buffer.allocUnsafe(4)
    marker.writeUInt32LE(0xfffffffe, 0)
    const commandJson = JSON.stringify({ type: 'set_language', language })
    pythonProcess.stdin.write(marker)
    pythonProcess.stdin.write(Buffer.from(commandJson + '\n', 'utf-8'))
  }
})

app.on('quit', () => {
  if (pythonProcess) {
    pythonProcess.kill()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
