const { app, BrowserWindow, Menu, session } = require('electron')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

app.setName('ScanType')
app.setPath('userData', path.join(app.getPath('appData'), 'ScanType'))
app.commandLine.appendSwitch('disable-background-networking')
app.commandLine.appendSwitch('disable-component-update')
app.commandLine.appendSwitch('disable-domain-reliability')
app.commandLine.appendSwitch('no-pings')

let mainWindow
app.whenReady().then(async () => {
  Menu.setApplicationMenu(null)
  const page = pathToFileURL(path.join(__dirname, 'ScanType.html')).href
  const profile = session.defaultSession
  profile.webRequest.onBeforeRequest(({ url }, done) => {
    done({ cancel: url.split('#')[0] !== page && !url.startsWith('data:') })
  })
  profile.setPermissionRequestHandler((_, permission, done) => done(permission === 'clipboard-sanitized-write'))
  profile.setPermissionCheckHandler((_, permission) => permission === 'clipboard-sanitized-write')
  mainWindow = new BrowserWindow({
    title: 'ScanType',
    width: 1200, height: 840,
    icon: path.join(__dirname, 'ScanType.ico'),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true, sandbox: true, nodeIntegration: false,
      webSecurity: true, webviewTag: false
    }
  })
  mainWindow.on('page-title-updated', event => event.preventDefault())
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  mainWindow.webContents.on('will-navigate', event => event.preventDefault())
  mainWindow.on('close', () => profile.flushStorageData())
  await mainWindow.loadURL(page)
}).catch(error => {
  console.error(error)
  app.quit()
})
app.on('window-all-closed', () => app.quit())
