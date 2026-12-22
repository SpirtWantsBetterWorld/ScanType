const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawn}=require('node:child_process')
const pkg=process.argv.includes('--packaged'),exe=pkg?path.resolve('dist/win-unpacked/ScanType.exe'):require('electron'),root=pkg?path.dirname(exe):__dirname,wait=ms=>new Promise(r=>setTimeout(r,ms))
const folders=[fs.mkdtempSync(path.join(root,'.next-electron-')),fs.mkdtempSync(path.join(root,'.next-electron-'))]
let proc,ws
async function stop(){ws?.close();ws=null;if(proc){proc.kill();proc=null;await wait(1200)}}
async function open(folder){
 const port=21000+Math.floor(Math.random()*15000)
 proc=spawn(exe,[...(pkg?[]:[__dirname]),'--remote-debugging-port='+port,'--remote-debugging-address=127.0.0.1'],{env:{...process.env,SCANTYPE_QA_PROFILE:folder},windowsHide:true,stdio:['ignore','pipe','pipe']})
 let logs='';proc.stderr.on('data',d=>logs+=d.toString())
 let tab
 for(let i=0;i<150&&!tab;i++){try{const list=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();tab=list.find(t=>t.url.endsWith('/ScanType.html'))}catch{};if(!tab)await wait(100)}
 assert.ok(tab,'Electron window unavailable: '+logs)
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j})
 let id=0;const pending=new Map(),urls=[]
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const a=pending.get(m.id);pending.delete(m.id);m.error?a.reject(m.error):a.resolve(m.result)}else if(m.method==='Network.requestWillBeSent')urls.push(m.params.request.url)}
 const send=(method,params={})=>new Promise((resolve,reject)=>{const i=++id;pending.set(i,{resolve,reject});ws.send(JSON.stringify({id:i,method,params}))})
 const call=async(expression)=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value}
 await send('Network.enable')
 await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0})
 await send('Emulation.setFocusEmulationEnabled',{enabled:true})
 for(let i=0;i<100;i++){if(await call('typeof docReady!=="undefined"&&docReady&&!!precision'))break;await wait(100)}
 return {call,urls}
}
;(async()=>{
 try{
  let a=await open(folders[0])
  const verified=await a.call('(async()=>{if(!window.scanTypeDesktop||typeof require!=="undefined"||typeof process!=="undefined")throw Error("renderer isolation");positionOn(keys[0]);const t=performance.now();pInput.down(t);pInput.up(t+80);if(box.value!=="q")throw Error("typing");await flushDraftSave();const pdf=await window.scanTypeDesktop.exportPdf("QA PDF","Offline test — Türkçe café.\\nSecond line.");if(!pdf.ok)throw Error("PDF failed");await downloadLocal("QA Unicode.docx",makeDocx("QA Title","Türkçe café"),"application/vnd.openxmlformats-officedocument.wordprocessingml.document");await createItem("note","Recovery QA");box.value="Persisted before unexpected exit";queueDraftSave();await flushDraftSave();profile.stats.words=5000;profile.stats.characters=25000;wordUnlocks(profile);profile.training.velocity=1.5;profile.training.status="completed";unlock(profile,"training-flash");prefs.theme="reef";saveProfile(true);await flushProfileMirror();return {pdf,note:currentDoc.id,id:encodeID(profile),isolated:typeof require==="undefined"}})()')
  const exp=path.join(folders[0],'exports')
  const pdf=fs.readFileSync(path.join(exp,verified.pdf.name));assert.equal(pdf.subarray(0,4).toString(),'%PDF')
  const docx=fs.readFileSync(path.join(exp,'QA Unicode.docx'));assert.ok(docx.toString('utf8').includes('Türkçe café'))
  assert.ok(a.urls.every(u=>!/^https?:/i.test(u)))
  // Kill only this isolated QA Electron process, without its normal close/flush path.
  await stop();a=await open(folders[0])
  const recovered=await a.call('(async()=>({text:(await docStore.get("content",'+JSON.stringify(verified.note)+')).text,words:profile.stats.words,speed:profile.training.velocity}))()')
  assert.equal(recovered.text,'Persisted before unexpected exit');assert.equal(recovered.words,5000);assert.equal(recovered.speed,1.5)
  await stop();const b=await open(folders[1])
  const fresh=await b.call('(async()=>{const before=profile.stats.words;previewImport('+JSON.stringify(verified.id)+');const unchanged=profile.stats.words===before;const button=[...options.querySelectorAll("button")].find(x=>x.textContent==="Replace local profile");button.click();await new Promise(r=>setTimeout(r,100));return {before,unchanged,words:profile.stats.words,speed:profile.training.velocity,theme:prefs.theme,achievement:profile.achievements.includes("training-flash"),backup:!!localStorage.getItem("scanTypeProfileBackupV2"),note:(await docStore.list()).some(x=>x.title==="Recovery QA")}})()')
  assert.equal(fresh.before,0);assert.equal(fresh.unchanged,true);assert.equal(fresh.words,5000);assert.equal(fresh.speed,1.5);assert.equal(fresh.theme,'reef');assert.equal(fresh.achievement,true);assert.equal(fresh.backup,true);assert.equal(fresh.note,false)
  assert.ok(b.urls.every(u=>!/^https?:/i.test(u)))
  console.log('ELECTRON PASS '+JSON.stringify({pdfBytes:pdf.length,docxBytes:docx.length,isolated:verified.isolated,unexpectedExitRecovered:recovered.text,restoredFresh:fresh,networkUrls:a.urls.length+b.urls.length}))
 }finally{await stop();for(const folder of folders)try{fs.rmSync(folder,{recursive:true,force:true,maxRetries:5,retryDelay:250})}catch{console.log('QA folder retained: '+folder)}}
})().catch(e=>{console.error(e);process.exitCode=1})

