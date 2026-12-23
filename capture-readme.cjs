const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const root=__dirname,out=path.join(root,'docs','media');fs.mkdirSync(out,{recursive:true});
const dir=fs.mkdtempSync(path.join(root,'.readme-preview-')),wait=ms=>new Promise(r=>setTimeout(r,ms));
let proc,ws;
(async()=>{
 try{
  proc=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-background-networking','--disable-component-update','--no-first-run','--remote-debugging-port=0','--user-data-dir='+dir,'--window-size=1440,1000','about:blank'],{windowsHide:true,stdio:'ignore'});
  for(let i=0;i<100&&!fs.existsSync(path.join(dir,'DevToolsActivePort'));i++)await wait(100);
  const port=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0];
  const [tab]=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
  let id=0;const pending=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const cb=pending.get(m.id);pending.delete(m.id);m.error?cb.reject(m.error):cb.resolve(m.result)}};
  const send=(method,params={})=>new Promise((resolve,reject)=>{const i=++id;pending.set(i,{resolve,reject});ws.send(JSON.stringify({id:i,method,params}))});
  const run=async(expression)=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value}
  await send('Network.enable');await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});await send('Emulation.setFocusEmulationEnabled',{enabled:true});await send('Emulation.setDeviceMetricsOverride',{width:1360,height:850,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:pathToFileURL(path.join(root,'ScanType.html')).href});
  for(let i=0;i<100;i++){try{if(await run('typeof docReady!=="undefined"&&docReady&&!!precision'))break}catch{};await wait(100)}
  await run("prefs.theme='reef';prefs.snow=false;prefs.sound='mute';prefs.mode='precision';applyPrefs();box.value='Every word matters.\u005cnYour voice belongs to you.';invalidatePrecision();scan();");
  await wait(250);
  async function shot(name){const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name),Buffer.from(r.data,'base64'))}
  await shot('precision-sweep.png');
  await run("openHome()");await wait(150);await shot('writing-home.png');
  await run("closeSettings();profile.stats.words=5000;profile.stats.characters=26842;profile.stats.activeMs=6*3600000;profile.stats.bestWpm=8.2;profile.training.velocity=1.25;profile.achievements=['words-1','words-50','words-100','words-500','words-1000','words-5000'];openProgress()");await wait(150);await shot('writing-journey-demo.png');
  console.log('Captured screenshots from actual source in an isolated offline profile. Example content only.');
 }finally{ws?.close();proc?.kill();await wait(800);const resolved=path.resolve(dir);if(resolved.startsWith(path.resolve(root)+path.sep)&&path.basename(resolved).startsWith('.readme-preview-'))fs.rmSync(resolved,{recursive:true,force:true,maxRetries:5,retryDelay:200})}
})().catch(e=>{console.error(e);process.exitCode=1})

