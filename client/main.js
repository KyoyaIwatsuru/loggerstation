'use strict'

const path = require('path')
const url = require('url')
const {
  app,
  BrowserWindow,
  protocol,
  Menu
} = require('electron')

const spawn = require('child_process').spawn
var cmd = ''
var args = []
if (process.env.NODE_ENV === 'development') {
  cmd = 'python'
  args = ['-u', path.join(__dirname, '..', 'server', 'main.py'), '--debug=True']
} else {
  if (process.platform === 'darwin') {
    cmd = path.join(process.resourcesPath, '/loggerstation-mac')
  } else {
    cmd = path.join(process.resourcesPath, '/loggerstation-win.exe')
  }
}
var loggerstationProcess = spawn(cmd, args, {
  detached: false
})
loggerstationProcess.stdout.setEncoding('utf-8')
loggerstationProcess.stdout.on('data', function (data) {
  console.log('\x1b[36m%s\x1b[0m', data.replace(/\n|\r/g, ''))
})
loggerstationProcess.stderr.setEncoding('utf-8')
loggerstationProcess.stderr.on('data', function (data) {
  console.error('\x1b[36m%s\x1b[0m', data.replace(/\n|\r/g, ''))
})

app.on('ready', function () {
  protocol.interceptFileProtocol('file', (req, callback) => {
    const requestedUrl = req.url.substr(7)

    if (path.isAbsolute(requestedUrl)) {
      callback(path.normalize(path.join(__dirname, requestedUrl)))
    } else {
      callback(requestedUrl)
    }
  })

  if (process.env.NODE_ENV === 'development') {
    require('vue-devtools').install()
  }

  createMenu()
  createWindow()
})

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

function createMenu () {
  const template = [
    {
      label: 'View',
      submenu: [
        {role: 'reload'},
        {role: 'forcereload'},
        {role: 'toggledevtools'}
      ]
    },
    {
      role: 'help',
      submenu: [
        {
          label: 'Learn More',
          click () { require('electron').shell.openExternal('https://electronjs.org') }
        }
      ]
    }
  ]

  if (process.platform === 'darwin') {
    template.unshift({
      label: app.getName(),
      submenu: [
        {role: 'about'},
        {type: 'separator'},
        {role: 'hide'},
        {role: 'hideothers'},
        {role: 'unhide'},
        {type: 'separator'},
        {role: 'quit'}
      ]
    })
  }

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

function createWindow () {
  var mainWindow = new BrowserWindow({
    width: 400,
    height: 600
  })
  mainWindow.loadURL(url.format({
    pathname: 'templates/index.html',
    protocol: 'file:',
    slashes: true
  }))
  const {screen} = require('electron')
  const size = screen.getPrimaryDisplay().workAreaSize
  mainWindow.setPosition(size.width - 400, size.height - 600)

  mainWindow.on('closed', function () {
    mainWindow = null
  })
}
