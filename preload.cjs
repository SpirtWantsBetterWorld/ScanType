const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('scanTypeDesktop',{
  allowGazeCamera:allowed=>ipcRenderer.invoke('scantype:gaze-camera',allowed===true),
  readClipboard:()=>ipcRenderer.invoke('scantype:clipboard:read'),
  writeClipboard:value=>ipcRenderer.invoke('scantype:clipboard:write',value),
  exportFile:(name,bytes)=>ipcRenderer.invoke('scantype:export-file',name,bytes),
  exportPdf:(title,text)=>ipcRenderer.invoke('scantype:pdf',title,text),
  closeReady:ok=>ipcRenderer.invoke('scantype:close-ready',ok===true),
  onClose:callback=>{if(typeof callback==='function')ipcRenderer.on('scantype:close-request',()=>callback())},
  onDownload:callback=>{if(typeof callback==='function')ipcRenderer.on('scantype:download',(_,result)=>callback({ok:result.ok===true,name:String(result.name)}))}
})
