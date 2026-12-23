const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawn}=require('node:child_process')
const exe=require('electron'),wait=ms=>new Promise(r=>setTimeout(r,ms))
const folders=[fs.mkdtempSync(path.join(__dirname,'.next-electron-')),fs.mkdtempSync(path.join(__dirname,'.next-electron-'))]
let proc,ws
async function stop(){ws?.close();ws=null;if(proc){proc.kill();proc=null;await wait(1200)}}
async function open(folder,fixture){
 const port=21000+Math.floor(Math.random()*15000)
 proc=spawn(exe,[__dirname,'--remote-debugging-port='+port,'--remote-debugging-address=127.0.0.1',...(fixture?['--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+fixture]:[])],{env:{...process.env,SCANTYPE_QA_PROFILE:folder},windowsHide:true,stdio:['ignore','pipe','pipe']})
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
 const fixture=path.join(folders[0],'virtual-sample.y4m')
 try{
  let app=await open(folders[0])
  const data=fs.readFileSync(path.join(__dirname,'.gaze-assets-stage','public-test-person.png')).toString('base64')
  const base64=await app.call('(async()=>{const b=await createImageBitmap(new Blob([Uint8Array.from(atob('+JSON.stringify(data)+'),c=>c.charCodeAt(0))],{type:"image/png"}));const w=640,h=480,c=new OffscreenCanvas(w,h),ctx=c.getContext("2d");ctx.fillStyle="#808080";ctx.fillRect(0,0,w,h);const k=Math.min(w/b.width,h/b.height);ctx.drawImage(b,(w-b.width*k)/2,(h-b.height*k)/2,b.width*k,b.height*k);const rgba=ctx.getImageData(0,0,w,h).data;const out=new Uint8Array(w*h*1.5),clamp=v=>Math.max(0,Math.min(255,Math.round(v)));for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,R=rgba[i],G=rgba[i+1],B=rgba[i+2];out[y*w+x]=clamp(16+.257*R+.504*G+.098*B);if(x%2===0&&y%2===0){const j=(y/2)*(w/2)+x/2;out[w*h+j]=clamp(128-.148*R-.291*G+.439*B);out[w*h*1.25+j]=clamp(128+.439*R-.368*G-.071*B)}}let str="";for(let i=0;i<out.length;i+=16384)str+=String.fromCharCode(...out.subarray(i,i+16384));return btoa(str)})()')
  const frame=Buffer.from(base64,'base64')
  const handle=fs.openSync(fixture,'w');fs.writeSync(handle,'YUV4MPEG2 W640 H480 F20:1 Ip A1:1 C420jpeg\n');for(let i=0;i<40;i++){fs.writeSync(handle,'FRAME\n');fs.writeSync(handle,frame)}fs.closeSync(handle)
  await stop()
  app=await open(folders[1],fixture)
  const denied=await app.call('(async()=>{try{const stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});stream.getTracks().forEach(t=>t.stop());return false}catch{return true}})()')
  assert.equal(denied,true,'camera permission before explicit enabling')
  const result=await app.call('(async()=>{await gaze.start("direct");for(let i=0;i<100&&gaze.count<5&&gaze.running;i++)await new Promise(r=>setTimeout(r,50));const tracks=gaze.stream?.getTracks()||[],result={running:gaze.running,frames:gaze.count,video:tracks.filter(t=>t.kind==="video").length,audio:tracks.filter(t=>t.kind==="audio").length,indicator:!get("gazeStatus").hidden,calibrating:!!gaze.calibration,activeTrack:tracks[0]?.readyState};await gaze.stop();result.ended=tracks.every(t=>t.readyState==="ended");result.closed=gaze.stream===null;return result})()')
  assert.ok(result.running&&result.frames>=5&&result.video===1&&result.audio===0&&result.indicator&&result.calibrating&&result.ended&&result.closed,JSON.stringify(result))
  console.log('VIRTUAL CAMERA PERMISSION/REAL PIPELINE PASS '+JSON.stringify(result))
  const head=await app.call('(async()=>{await gaze.start("switch","head");for(let i=0;i<120&&gaze.running&&(!gaze.headStage||gaze.headStage.index<1);i++)await new Promise(r=>setTimeout(r,50));const tracks=gaze.stream?.getTracks()||[],result={running:gaze.running,relative:gaze.headRelative,stage:gaze.headStage?.index,frames:gaze.count,quality:gaze.quality,video:tracks.filter(t=>t.kind==="video").length,audio:tracks.filter(t=>t.kind==="audio").length,overlay:!get("headSetup").hidden,untouched:box.value===""};await new Promise(r=>setTimeout(r,500));result.stillWaiting=gaze.headStage?.index===1;await gaze.stop();result.ended=tracks.every(t=>t.readyState==="ended");return result})()')
  assert.ok(head.running&&head.relative&&head.stage===1&&head.frames>=5&&head.quality>=.55&&head.video===1&&head.audio===0&&head.overlay&&head.untouched&&head.stillWaiting&&head.ended,JSON.stringify(head))
  console.log('VIRTUAL HEAD CAMERA PIPELINE PASS '+JSON.stringify(head))
 }finally{await stop();for(const f of folders)try{fs.rmSync(f,{recursive:true,force:true,maxRetries:5,retryDelay:250})}catch{}}
})().catch(e=>{console.error(e);process.exitCode=1})
