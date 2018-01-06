'use strict';

if (process.env.DEV_MODE === undefined) {
    var spawn = require('child_process').spawn;
    var arfledCommand;
    if (process.platform == 'darwin') {
        arfledCommand = process.resourcesPath + '/app/pyinstaller-dist/arfled-mac';
    } else {
        arfledCommand = process.resourcesPath + '/app/pyinstaller-dist/arfled-win.exe';
    }
    var arfledProcess = spawn(arfledCommand, {detached: true});
}

var electron = require('electron');
var app = electron.app;
var BrowserWindow = electron.BrowserWindow;

var mainWindow = null;

app.on('window-all-closed', function() {
  if (process.platform != 'darwin'){
    app.quit();
  }
});

app.on('ready', function() {

  mainWindow = new BrowserWindow({width: 800, height: 600});
  mainWindow.loadURL('http://localhost:8765');

  mainWindow.on('closed', function() {
    mainWindow = null;
    if (process.env.DEV_MODE === undefined) {
      process.kill(-arfledProcess.pid);
    }
  });
});
