'use strict';

const path = require('path');
const electron = require('electron');

var spawn = require('child_process').spawn;
var cmd = ''; var args = [];
if (process.env.DEV_MODE) {
  cmd = 'python';
  args = ['-u', path.join(__dirname, 'app', 'main.py'), '--debug=True'];
} else {
  if (process.platform == 'darwin') {
      cmd = process.resourcesPath + '/app/pyinstaller-dist/arfled-mac';
  } else {
      cmd = process.resourcesPath + '/app/pyinstaller-dist/arfled-win.exe';
  }
}
var arfledProcess = spawn(cmd, args, {detached: true});
arfledProcess.stdout.setEncoding('utf-8');
arfledProcess.stdout.on('data', function (data) {
  console.log(data);
  if ( data.match(/Application is running./)) {
  mainWindow.webContents.reload();
  }
});
arfledProcess.stderr.setEncoding('utf-8');
arfledProcess.stderr.on('data', function (data) {
  console.error(data);
});

var app = electron.app;
var BrowserWindow = electron.BrowserWindow;

var mainWindow = null;

app.on('window-all-closed', function() {
  if (process.platform != 'darwin'){
    app.quit();
  }
});

app.on('ready', function() {

  mainWindow = new BrowserWindow({
      width: 400,
      height: 600,
      resizable: false
  });
  mainWindow.loadURL('http://localhost:8765');
  const size = electron.screen.getPrimaryDisplay().workAreaSize
  mainWindow.setPosition(size.width - 400, size.height - 600);

  mainWindow.on('closed', function() {
    mainWindow = null;
    process.kill(arfledProcess.pid);
  });
});
