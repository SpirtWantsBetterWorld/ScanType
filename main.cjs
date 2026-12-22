const { app, BrowserWindow, Menu, session, clipboard, ipcMain, protocol } = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')

protocol.registerSchemesAsPrivileged([{scheme:'scantype-assets',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true,stream:true}}])
app.setName('ScanType')
const testRoot=process.env.SCANTYPE_QA_PROFILE
const qa=typeof testRoot==='string'&&(path.dirname(testRoot)===__dirname||(app.isPackaged&&path.dirname(testRoot)===path.dirname(process.execPath)))&&path.basename(testRoot).startsWith('.next-electron-')
app.setPath('userData', qa?testRoot:path.join(app.getPath('appData'), 'ScanType-Next-Development'))
app.commandLine.appendSwitch('disable-background-networking')
app.commandLine.appendSwitch('disable-component-update')
app.commandLine.appendSwitch('disable-domain-reliability')
app.commandLine.appendSwitch('no-pings')

let mainWindow
app.whenReady().then(async () => {
  Menu.setApplicationMenu(null)
  const page = pathToFileURL(path.join(__dirname, 'ScanType.html')).href
  const profile = session.defaultSession
  const gazeFiles=new Set(['vision_bundle.mjs','face_landmarker.task','wasm/vision_wasm_internal.js','wasm/vision_wasm_internal.wasm','wasm/vision_wasm_module_internal.js','wasm/vision_wasm_module_internal.wasm'])
  const assetURL=url=>{try{const u=new URL(url);return u.protocol==='scantype-assets:'&&u.hostname==='local'&&gazeFiles.has(u.pathname.slice(1))&&!u.search}catch{return false}}
  profile.protocol.handle('scantype-assets',async request=>{
    if(!assetURL(request.url))return new Response('Not found',{status:404})
    const name=new URL(request.url).pathname.slice(1)
    try{const bytes=await fs.promises.readFile(path.join(__dirname,'gaze-assets',...name.split('/')))
      return new Response(bytes,{headers:{'Access-Control-Allow-Origin':'*','Content-Type':name.endsWith('.wasm')?'application/wasm':name.endsWith('.mjs')||name.endsWith('.js')?'text/javascript':'application/octet-stream','Cache-Control':'no-store'}})
    }catch{return new Response('Local model missing',{status:404})}
  })
  let cameraAllowed=false
  profile.webRequest.onBeforeRequest(({ url }, done) => {
    done({ cancel: url.split('#')[0] !== page && !url.startsWith('data:') && !url.startsWith('blob:null/') && !assetURL(url) })
  })
  profile.setPermissionRequestHandler((contents,permission,done,details)=>done(permission==='clipboard-sanitized-write'||(permission==='media'&&cameraAllowed&&contents===mainWindow?.webContents&&Array.isArray(details.mediaTypes)&&details.mediaTypes.length===1&&details.mediaTypes[0]==='video')))
  profile.setPermissionCheckHandler((contents,permission,origin,details)=>permission==='clipboard-sanitized-write'||(permission==='media'&&cameraAllowed&&contents===mainWindow?.webContents&&details.mediaType==='video'))
  const exportsFolder=()=>qa?path.join(testRoot,'exports'):path.join(app.getPath('downloads'),'ScanType Exports')
  const cleanFilename=value=>String(value).replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').slice(0,120)||'ScanType'
  function uniqueExport(stem,ext){const folder=exportsFolder();fs.mkdirSync(folder,{recursive:true});let file=path.join(folder,cleanFilename(stem)+ext),i=1;while(fs.existsSync(file))file=path.join(folder,cleanFilename(stem)+' ('+(i++)+')'+ext);return file}
  mainWindow = new BrowserWindow({
    show: !qa,
    title: 'ScanType',
    width: 1200, height: 840,
    icon: path.join(__dirname, 'ScanType.ico'),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: !qa,
      webSecurity: true, webviewTag: false, preload: path.join(__dirname, 'preload.cjs')
    }
  })
  const allowedSender = event => event.sender === mainWindow.webContents && event.senderFrame?.url.split('#')[0] === page
  ipcMain.handle('scantype:gaze-camera',(event,allowed)=>{
    if(!allowedSender(event)||typeof allowed!=='boolean')return false
    cameraAllowed=allowed
    return true
  })
  mainWindow.on('closed',()=>{cameraAllowed=false})
  mainWindow.webContents.on('did-start-navigation',(_,url,isInPlace,isMainFrame)=>{if(isMainFrame&&!isInPlace)cameraAllowed=false})
  ipcMain.handle('scantype:clipboard:read', event => {
    if(!allowedSender(event)) throw Error('Invalid sender')
    const value=clipboard.readText(); if(value.length>20000000)throw Error('Clipboard exceeds supported size')
    return value
  })
  ipcMain.handle('scantype:clipboard:write', (event,value) => {
    if(!allowedSender(event)||typeof value!=='string'||value.length>20000000)return false
    clipboard.writeText(value);return true
  })
  ipcMain.handle('scantype:export-file', async (event,name,bytes) => {
    if(!allowedSender(event)||typeof name!=='string'||name.length>180||!/\.(txt|json|docx)$/i.test(name)||!(bytes instanceof ArrayBuffer)||bytes.byteLength>52428800)throw Error('Invalid export')
    const extension=path.extname(name);const stem=path.basename(name,extension),file=uniqueExport(stem,extension)
    await fs.promises.writeFile(file,Buffer.from(bytes),{flag:'wx'})
    return {ok:true,name:path.basename(file)}
  })
  ipcMain.handle('scantype:pdf', async (event,title,text) => {
    if(!allowedSender(event)||typeof title!=='string'||title.length>200||typeof text!=='string'||text.length>20000000)throw Error('Invalid PDF request')
    const escape=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    const tmp=path.join(app.getPath('userData'),'scantype-print-'+require('node:crypto').randomUUID()+'.html')
    const target=uniqueExport(title,'.pdf')
    let printer=null
    try{
      await fs.promises.writeFile(tmp,'<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><style>@page{margin:22mm}body{font:12pt/1.6 "Segoe UI",sans-serif;color:#151515}h1{font-size:22pt;line-height:1.2}article{white-space:pre-wrap;overflow-wrap:anywhere}</style><h1>'+escape(title)+'</h1><article>'+escape(text)+'</article>',{encoding:'utf8',flag:'wx'})
      const partition='scantype-print-'+require('node:crypto').randomUUID()
      const isolated=session.fromPartition(partition)
      const only=pathToFileURL(tmp).href
      isolated.webRequest.onBeforeRequest(({url},done)=>done({cancel:url!==only}))
      isolated.setPermissionRequestHandler((_,__,done)=>done(false))
      printer=new BrowserWindow({show:false,webPreferences:{partition,contextIsolation:true,sandbox:true,nodeIntegration:false,webSecurity:true,javascript:false}})
      printer.webContents.setWindowOpenHandler(()=>({action:'deny'}))
      await printer.loadURL(only)
      const pdf=await printer.webContents.printToPDF({pageSize:'A4',printBackground:false,preferCSSPageSize:false})
      await fs.promises.writeFile(target,pdf,{flag:'wx'})
      return {ok:true,name:path.basename(target)}
    }finally{if(printer&&!printer.isDestroyed())printer.destroy();await fs.promises.unlink(tmp).catch(()=>{})}
  })
  profile.on('will-download', (event,item,contents) => {
    if(contents!==mainWindow.webContents||!item.getURL().startsWith('blob:null/')){event.preventDefault();return}
    const folder=exportsFolder()
    try {
      fs.mkdirSync(folder,{recursive:true})
      const file=path.basename(item.getFilename()).replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').slice(0,140)
      if(!/\.(txt|json|docx)$/i.test(file)){event.preventDefault();return}
      const ext=path.extname(file); const stem=path.basename(file,ext)
      let target=path.join(folder,file),i=1
      while(fs.existsSync(target))target=path.join(folder,stem+' ('+(i++)+')'+ext)
      item.setSavePath(target)
      item.once('done',(_,state)=>{if(!contents.isDestroyed())contents.send('scantype:download',{ok:state==='completed',name:path.basename(target)})})
    }catch{event.preventDefault()}
  })
  mainWindow.on('page-title-updated', event => event.preventDefault())
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  mainWindow.webContents.on('will-navigate', event => event.preventDefault())
  let closeApproved=false,closePending=false
  ipcMain.handle('scantype:close-ready',(event,ok)=>{
    if(!allowedSender(event)||!closePending)return false
    closePending=false
    if(ok===true){closeApproved=true;profile.flushStorageData();mainWindow.close()}
    return true
  })
  mainWindow.on('close', event => {
    if(closeApproved||qa){profile.flushStorageData();return}
    event.preventDefault()
    if(!closePending){closePending=true;mainWindow.webContents.send('scantype:close-request')}
  })
  await mainWindow.loadURL(page)
}).catch(error => {
  console.error(error)
  app.quit()
})
app.on('window-all-closed', () => app.quit())
