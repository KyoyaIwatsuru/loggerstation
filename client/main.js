'use strict';

const path = require('path');
const url = require('url');
const {
  app,
  BrowserWindow,
  protocol
} = require('electron');

var spawn = require('child_process').spawn;
var cmd = '';
var args = [];
if (process.env.NODE_ENV === "production") {
  if (process.platform == 'darwin') {
    cmd = process.resourcesPath + '/arfled-mac';
  } else {
    cmd = process.resourcesPath + '/arfled-win.exe';
  }
} else {
  cmd = 'python';
  args = ['-u', path.join(__dirname, '..', 'server', 'main.py'), '--debug=True'];
}
var arfledProcess = spawn(cmd, args, {
  detached: false
});
arfledProcess.stdout.setEncoding('utf-8');
arfledProcess.stdout.on('data', function(data) {
  console.log('\x1b[36m%s\x1b[0m', data.replace(/\n|\r/g, ''));
});
arfledProcess.stderr.setEncoding('utf-8');
arfledProcess.stderr.on('data', function(data) {
  console.error('\x1b[36m%s\x1b[0m', data.replace(/\n|\r/g, ''));
});

app.on('window-all-closed', function() {
  if (process.platform != 'darwin') {
    app.quit();
  }
});

app.on('ready', function() {
  protocol.interceptFileProtocol('file', (req, callback) => {
    const requestedUrl = req.url.substr(7);

    if (path.isAbsolute(requestedUrl)) {
      callback(path.normalize(path.join(__dirname, requestedUrl)));
    } else {
      callback(requestedUrl);
    }
  });
});

app.on('ready', function() {

  if (process.env.NODE_ENV !== 'production') {
    require('vue-devtools').install()
  }

  var mainWindow = new BrowserWindow({
    width: 400,
    height: 600,
  });
  mainWindow.loadURL(url.format({
    pathname: 'templates/index.html',
    protocol: 'file:',
    slashes: true
  }))
  const {
    screen
  } = require('electron');
  const size = screen.getPrimaryDisplay().workAreaSize
  mainWindow.setPosition(size.width - 400, size.height - 600);

  mainWindow.on('closed', function() {
    mainWindow = null;
  });
});
