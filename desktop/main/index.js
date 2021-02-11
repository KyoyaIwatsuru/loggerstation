const isDev = require('electron-is-dev')
const prepareNext = require('electron-next')
const url = require('url')
const path = require('path')
const axios = require('axios')
const { app, protocol, BrowserWindow, Menu, Tray, ipcMain } = require('electron')

const lsURL = 'http://localhost:8765'

let tray
let menu
let windows = {
  document: null,
  dashboard: null,
}

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required')

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { secure: true, standard: true } },
])

const createTray = () => {
  tray = new Tray(path.join(__dirname, 'assets/tray_icon.png')) // eslint-disable-line no-undef
  tray.setIgnoreDoubleClickEvents(true)

  tray.on('click', async (e) => {
    let contextMenu = [
      { label: 'LoggerStation v' + app.getVersion(), enabled: false },
    ]

    try {
      const res = await axios.get(lsURL)

      const sensorMenu = { label: 'Connect sensor', submenu: [] }
      for (const [key, value] of Object.entries(res.data.devices)) {
        sensorMenu.submenu.push({
          type: 'checkbox',
          label: key,
          checked: value.is_connected,
          enabled: value.is_supported,
          click: () => {
            if (value.is_connected) {
              axios.get(lsURL + '/' + key + '/disconnect/')
            } else {
              axios.get(lsURL + '/' + key + '/connect/')
            }
          },
        })
      }
      sensorMenu.submenu.push({
        type: 'checkbox',
        label: 'camera',
        checked: windows['camera'],
        enabled: windows['camera'],
        click: () => {
          if (windows['camera']) {
            windows['camera'].close()
          } else {
            createWindow('camera')
          }
        },
      })
      const recordingMenu = res.data.is_recording
        ? {
            label: 'Stop recording',
            click: async () => {
              await axios.get(lsURL + '/recording/stop/')
              if (windows['camera']) {
                windows['camera'].webContents.send('stopRecording')
              }
            },
          }
        : {
            label: 'Start recording',
            click: async () => {
              const res = await axios.get(lsURL + '/recording/start/')
              if (windows['camera']) {
                windows['camera'].webContents.send(
                  'startRecording',
                  res.data.recording_dir
                )
              }
            },
          }

      contextMenu = [
        {
          label: 'LoggerStation Engine is running.',
          enabled: false,
          icon: path.join(__dirname, 'assets/green.png'),
        }, // eslint-disable-line no-undef
        { type: 'separator' },
        sensorMenu,
        recordingMenu,
        { type: 'separator' },
        {
          label: 'Dashboard',
          click: () => {
            createWindow('dashboard')
          },
        },
        {
          label: 'Documentation',
          click: () => {
            createWindow('document')
          },
        },
      ]
    } catch (error) {
      contextMenu = [
        {
          label: 'LoggerStation Engine is stopped.',
          enabled: false,
          icon: path.join(__dirname, 'assets/red.png'),
        },
      ] // eslint-disable-line no-undef
    }

    contextMenu = contextMenu.concat([
      { type: 'separator' },
      // { label: 'Launch on system startup', type: 'checkbox', checked: true, click: () => {} },
      {
        label: 'Quit LoggerStation',
        click: () => {
          app.quit()
        },
      },
    ])

    menu = Menu.buildFromTemplate(contextMenu)
    tray.popUpContextMenu(menu)
  })
}

const createWindow = (pageName) => {
  if (windows[pageName] != null) {
    windows[pageName].focus()
    return
  }

  if (pageName === 'camera') {
    const windowWidth = 480
    const windowHeight = 360
    windows[pageName] = new BrowserWindow({
      frame: false,
      width: windowWidth,
      height: windowHeight,
      minWidth: windowWidth,
      minHeight: windowHeight,
      maxWidth: windowWidth,
      maxHeight: windowHeight,
      useContentSize: true,
      skipTaskbar: true,
      webPreferences: {
        nodeIntegration: true,
      },
    })
    const { screen } = require('electron')
    const size = screen.getPrimaryDisplay().workAreaSize
    windows[pageName].setPosition(
      size.width - windowWidth,
      size.height - windowHeight
    )
    windows[pageName].loadURL(
      url.format({
        pathname: path.join(__dirname, `camera.html`),
        protocol: 'file:',
        slashes: true,
      })
    )
  } else {
    windows[pageName] = new BrowserWindow({
      width: 800,
      height: 600,
      minWidth: 800,
      minHeight: 600,
      useContentSize: true,
      skipTaskbar: true,
      webPreferences: {
        scrollBounce: true,
        nodeIntegration: false,
        preload: path.join(__dirname, 'preload.js'),
      },
    })
    const rendererURL = isDev
      ? `http://localhost:8000/${pageName}`
      : url.format({
          pathname: path.join(__dirname, `../renderer/out/${pageName}.html`),
          protocol: 'file:',
          slashes: true,
        })
    windows[pageName].loadURL(rendererURL)
  }

  windows[pageName].on('closed', () => {
    windows[pageName] = null
  })

  windows[pageName].on('focus', () => {
    if (process.platform === 'darwin') {
      Menu.setApplicationMenu(createMenu(pageName))
    }
  })

  if (process.platform !== 'darwin') {
    windows[pageName].setMenu(createMenu(pageName))
  }
}

const createMenu = (pageName) => {
  if (pageName === 'camera') {
    return null
  }
  const template = [
    {
      label: 'Edit',
      submenu: [
        { label: 'Undo', accelerator: 'CmdOrCtrl+Z', selector: 'undo:' },
        { label: 'Redo', accelerator: 'Shift+CmdOrCtrl+Z', selector: 'redo:' },
        { type: 'separator' },
        { label: 'Cut', accelerator: 'CmdOrCtrl+X', selector: 'cut:' },
        { label: 'Copy', accelerator: 'CmdOrCtrl+C', selector: 'copy:' },
        { label: 'Paste', accelerator: 'CmdOrCtrl+V', selector: 'paste:' },
        {
          label: 'Select All',
          accelerator: 'CmdOrCtrl+A',
          selector: 'selectAll:',
        },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forcereload' },
        { role: 'toggledevtools' },
      ],
    },
    {
      label: 'Window',
      submenu: [{ role: 'minimize' }, { role: 'zoom' }, { role: 'close' }],
    },
  ]

  if (pageName === 'dashboard') {
    template.unshift({
      label: 'File',
      submenu: [
        {
          label: 'New Monitor',
          accelerator: 'CmdOrCtrl+N',
          click: (i, fw) => {
            if (fw) {
              fw.webContents.send('New Monitor')
            }
          },
        },
        {
          label: 'Save Layout',
          accelerator: 'CmdOrCtrl+S',
          click: (i, fw) => {
            if (fw) {
              fw.webContents.send('Save Layout')
            }
          },
        },
        {
          label: 'Open Layout',
          accelerator: 'CmdOrCtrl+O',
          click: (i, fw) => {
            if (fw) {
              fw.webContents.send('Open Layout')
            }
          },
        },
        {
          label: 'Revert Layout',
          click: (i, fw) => {
            if (fw) {
              fw.webContents.send('Revert Layout')
            }
          },
        },
      ],
    })
  }
  if (process.platform === 'darwin') {
    template.unshift({
      label: app.getName(),
      submenu: [{ role: 'about' }, { role: 'quit' }],
    })
  }

  return Menu.buildFromTemplate(template)
}

if (!app.requestSingleInstanceLock()) {
  app.exit()
} else {
  app.on('ready', async () => {
    await prepareNext(path.join(__dirname, '../renderer'))

    if (isDev) {
      if (process.platform === 'win32') {
        process.on('message', (data) => {
          if (data === 'graceful-exit') {
            app.quit()
          }
        })
      } else {
        process.on('SIGTERM', () => {
          app.quit()
        })
      }
    } else {
      const spawn = require('child_process').spawn
      const exeFile =
        'LoggerStation-Engine' + (process.platform === 'darwin' ? '' : '.exe')
      spawn(path.join(process.resourcesPath, exeFile), [], { detached: false })
    }

    createTray()

    app.on('window-all-closed', (e) => {
      e.preventDefault()
    })
  })
}

ipcMain.handle('screenSize', (event, args) => {
  const { screen } = require('electron')
  return screen.getPrimaryDisplay().size
})
