'use strict';

var spawn = require('child_process').spawn;
var arfledCommand;
if (process.platform == 'darwin') {
    arfledCommand = './pyinstaller-dist/arfled-mac';
} else {
    arfledCommand = './pyinstaller-dist/arfled-win.exe';
}
var arfledProcess = spawn(arfledCommand, {detached: true});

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

  // ブラウザ(Chromium)の起動, 初期画面のロード
  mainWindow = new BrowserWindow({width: 800, height: 600});
  mainWindow.loadURL('http://localhost:8765');

  mainWindow.on('closed', function() {
    mainWindow = null;
    process.kill(-arfledProcess.pid);
  });
});
