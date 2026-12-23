const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawn}=require('node:child_process')
const pkg=process.argv.includes('--packaged'),exe=pkg?path.resolve('dist/win-unpacked/ScanType.exe'):require('electron'),root=pkg?path.dirname(exe):__dirname,wait=ms=>new Promise(r=>setTimeout(r,ms))
const folders=[fs.mkdtempSync(path.join(root,'.next-electron-'))]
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

const vm=require('node:vm')
const html=fs.readFileSync('ScanType.html','utf8')
const {calibrateGaze,predictGaze,DwellSelection,CalibrationCapture,calibrationLayout,irisFeatures,refineGazeAlignment,GazeStabilizer,headFeatures,fitHeadController,HeadController}=vm.runInNewContext(html.split('// BEGIN GAZE CORE')[1].split('// END GAZE CORE')[0]+';({calibrateGaze,predictGaze,DwellSelection,CalibrationCapture,calibrationLayout,irisFeatures,refineGazeAlignment,GazeStabilizer,headFeatures,fitHeadController,HeadController})')
const samples=[]
for(const y of [.15,.5,.85])for(const x of [.15,.5,.85])samples.push({x,y,f:[1,(x-.5)*.22,(y-.5)*.17,.025*Math.sin(x*3),.04*Math.cos(y*4)]})
const model=calibrateGaze(samples),p=predictGaze(model,[1,(.3-.5)*.22,(.7-.5)*.17,.025*Math.sin(.3*3),.04*Math.cos(.7*4)])
assert.ok(Math.hypot(p.x-.3,p.y-.7)<.06)
const directional={center:[0,0,0,0,0],spread:[1,1,1,1,1],x:[.18,.7,0,0,0],y:[-.12,0,1.18,0,0]};
const alignment=[[.5,.5],[.2,.2],[.8,.8]].map(([x,y])=>({x,y,f:[1,x,y,0,0]}));
const corrected=refineGazeAlignment(directional,alignment);
for(const [x,y] of [[.8,.2],[.2,.8],[.33,.71]]){const p=predictGaze(corrected,[1,x,y,0,0]);assert.ok(Math.hypot(p.x-x,p.y-y)<1e-8)}
assert.throws(()=>refineGazeAlignment(directional,alignment.map(s=>({...s,f:[1,.5,.5,0,0]}))))
console.log('ALIGNMENT PASS: known offset/gain corrected on unseen targets; stationary input rejected')
// Reproducible severe fixation noise and isolated large landmark spikes.
const smooth=new GazeStabilizer();let old=null,rawSq=0,oldSq=0,newSq=0,n=0,clock=0
for(let i=0;i<150;i++){
 clock+=1000/24
 const noiseX=24*Math.sin(i*2.4)+9*Math.cos(i*.7)+(i%19===0?135:0)
 const noiseY=20*Math.cos(i*2.1)+(i%23===0?-120:0)
 const raw={x:500+noiseX,y:400+noiseY}
 old=old?{x:old.x*.55+raw.x*.45,y:old.y*.55+raw.y*.45}:raw
 const filtered=smooth.update(raw,clock,.35,1000)
 if(i>20){rawSq+=(raw.x-500)**2+(raw.y-400)**2;oldSq+=(old.x-500)**2+(old.y-400)**2;newSq+=(filtered.x-500)**2+(filtered.y-400)**2;n++}
}
const rawRms=Math.sqrt(rawSq/n),oldRms=Math.sqrt(oldSq/n),newRms=Math.sqrt(newSq/n)
assert.ok(newRms<oldRms*.65,JSON.stringify({rawRms,oldRms,newRms}))
let settle=0
for(let i=1;i<=12;i++){clock+=1000/24;const p=smooth.update({x:900,y:600},clock,.35,1000);if(i===1)assert.equal(smooth.settled,false,'a saccade cannot confirm the previous key');if(Math.hypot(p.x-900,p.y-600)<20){settle=i*1000/24;break}}
assert.ok(settle>0&&settle<=250,settle)
const reacquired=smooth.update({x:200,y:300},clock+500,.35,1000);assert.equal(reacquired.x,200);assert.equal(smooth.settled,false)
console.log('STABILIZER PASS: raw RMS '+rawRms.toFixed(1)+' px; old EMA '+oldRms.toFixed(1)+' px; adaptive '+newRms.toFixed(1)+' px; 400px movement settled '+Math.round(settle)+' ms')
const d=new DwellSelection(),pt={x:20,y:20},q='Q'
assert.equal(d.update(q,pt,true,100,800,'direct'),null)
for(let i=200;i<900;i+=100)assert.equal(d.update(q,pt,true,i,800,'direct'),null)
assert.equal(d.update(q,pt,true,900,800,'direct'),q)
assert.equal(d.update(q,pt,true,1000,800,'direct'),null)
d.update(null,null,false,1200,800,'direct')
assert.equal(d.confirm(1300),null)
assert.equal(d.update(q,pt,true,1400,800,'direct'),null)
for(let i=1500;i<=2400;i+=100)assert.equal(d.update(q,pt,true,i,800,'direct'),null)
d.update('W',pt,true,2500,800,'switch');d.update('W',pt,true,2650,800,'switch');assert.equal(d.confirm(2650),'W');assert.equal(d.confirm(2700),null)
console.log('GAZE CORE PASS: calibrated regression; dwell; repeat lock; loss; switch')
const landmarks=Array.from({length:478},()=>({x:.5,y:.5,z:0}))
function eyeFixture(vertical){
 for(const [a,b,top,bottom,iris,x] of [[33,133,159,145,468,.35],[362,263,386,374,473,.65]]){
  landmarks[a]={x:x-.05,y:.4};landmarks[b]={x:x+.05,y:.4}
  landmarks[top]={x,y:.4+vertical-.014};landmarks[bottom]={x,y:.4+vertical+.014};landmarks[iris]={x,y:.4+vertical}
 }
 landmarks[1]={x:.5,y:.5}
 return irisFeatures(landmarks,640,480)
}
const headLandmarks=Array.from({length:468},()=>({x:.5,y:.5,z:0}))
headLandmarks[234]={x:.3,y:.48,z:0};headLandmarks[454]={x:.7,y:.48,z:0};headLandmarks[10]={x:.5,y:.2,z:0};headLandmarks[152]={x:.5,y:.8,z:0};headLandmarks[1]={x:.5,y:.48,z:-.12}
const neutral=headFeatures(headLandmarks,640,480)
headLandmarks[1]={x:.56,y:.54,z:-.12};const moved=headFeatures(headLandmarks,640,480)
assert.ok(neutral&&moved&&Math.abs(moved.features[1]-neutral.features[1])>.1&&Math.abs(moved.features[2]-neutral.features[2])>.05)
assert.equal(irisFeatures(headLandmarks,640,480),null,'head tracking requires no iris landmarks')
assert.equal(headFeatures(null),null)
console.log('HEAD CORE PASS: head yaw and pitch signals independent of iris landmarks')
const hn=[1,0,0,.5,.4,0,0,-1],hr=[1,-.08,0,.47,.4,0,-.09,-1],hd=[1,0,.09,.5,.45,.08,0,-1]
const hm=fitHeadController(hn,hr,hd);
assert.throws(()=>fitHeadController(hn,hr,hr))
const hp=new HeadController(hm,{speed:1,deadzone:.20});
let tick=0,px=null;
for(let i=0;i<15;i++){tick+=42;const noisy=hn.slice();noisy[1]+=.003*Math.sin(i*2);noisy[2]+=.003*Math.cos(i*3);px=hp.update(noisy,tick,1600,900)}
assert.equal(px.x,800);assert.equal(px.y,450);assert.equal(px.settled,true);
for(let i=0;i<14;i++){tick+=42;px=hp.update(hr,tick,1600,900)}
assert.ok(px.x>1100&&Math.abs(px.y-450)<5&&!px.settled,'right movement without accidental dwell');
const stopX=px.x;tick+=42;px=hp.update(hn,tick,1600,900);assert.equal(px.x,stopX,'neutral stops immediately')
for(let i=0;i<8;i++){tick+=42;px=hp.update(hn,tick,1600,900)}
assert.equal(px.x,stopX);assert.equal(px.settled,true);
for(let i=0;i<30;i++){tick+=42;px=hp.update(hd,tick,1600,900)}
assert.ok(px.y>800&&px.y<=899);
hp.lose();tick+=500;const lost=hp.update(hn,tick,1600,900);assert.equal(lost.x,px.x);assert.equal(lost.settled,false)
console.log('HEAD RATE CONTROL PASS: neutral noise stationary, calibrated right/down, immediate stop, full viewport clamp, tracking loss safe')
const low=eyeFixture(-.015),high=eyeFixture(.015)
assert.ok(low&&high&&low.features.length===8)
assert.ok(Math.abs(high.features[2]-low.features[2])>.15,'fixed canthus preserves vertical iris movement')
assert.ok(Math.abs(high.features[5]-low.features[5])<1e-6,'moving lids obscure the former vertical signal')
const eight=[]
for(const y of [.15,.5,.85])for(const x of [.15,.5,.85])eight.push({x,y,f:[1,(x-.5)*.24,(y-.5)*.17,Math.sin(x*4)*.02,Math.cos(y*5)*.02,(y-.5)*.014,.15,Math.log(.25)]})
const eightModel=calibrateGaze(eight),eightPoint=predictGaze(eightModel,[1,(.3-.5)*.24,(.7-.5)*.17,Math.sin(.3*4)*.02,Math.cos(.7*5)*.02,(.7-.5)*.014,.15,Math.log(.25)])
assert.ok(Math.hypot(eightPoint.x-.3,eightPoint.y-.7)<.07)
console.log('GEOMETRY PASS: fixed canthus retains vertical movement despite moving eyelids; eight-feature training fit')

const capture=new CalibrationCapture(),feat={quality:.48,features:[1,.12,.05,.02,.01]}
let result
for(let t=1000;t<=1420;t+=60)result=capture.add(feat,t)
const before=capture.progress
assert.ok(before>0&&before<1)
for(let t=1480;t<=1780;t+=60){const paused=capture.add(null,t);assert.equal(paused.state,'pause');assert.equal(paused.progress,before)}
for(let t=1840;t<=2400;t+=60){result=capture.add(feat,t);if(result.state==='complete')break}
assert.equal(result.state,'complete');assert.equal(result.progress,1)
const unusable=new CalibrationCapture()
for(let t=0;t<3000;t+=100)assert.notEqual(unusable.add({quality:.2,features:feat.features},t).state,'complete')
const layout=calibrationLayout({left:430,right:1490,top:40,bottom:850},1920,1010,5)
assert.equal(layout.points.length,5);assert.equal(layout.verify.length,2);assert.ok(layout.points.every(([x,y])=>x>.2&&x<.8&&y>.15&&y<.85))
const clean=new CalibrationCapture();let firstComplete=0
for(let t=1000;t<2000;t+=50){const r=clean.add(feat,t);if(r.state==='complete'){firstComplete=t-1000;break}}
assert.ok(firstComplete>=700&&firstComplete<=900,firstComplete)
console.log('CALIBRATION PASS: paused through blinking at '+Math.round(before*100)+'%, resumed without reset; clean point '+firstComplete+' ms; five fit + two validation targets; no low-quality acceptance')
if(process.argv.includes('--unit')){for(const f of folders)fs.rmSync(f,{recursive:true,force:true});process.exit(0)}
;(async()=>{
 try{
  const app=await open(folders[0])
  const data=fs.readFileSync(path.join(__dirname,'.gaze-assets-stage','public-test-person.png')).toString('base64')
  const result=await app.call('(async()=>{const w=createGazeWorker();try{await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error("model load timeout")),30000);w.onmessage=e=>{if(e.data.type==="ready"){clearTimeout(timer);resolve()}else if(e.data.type==="error"){clearTimeout(timer);reject(Error(e.data.message))}};w.onerror=e=>reject(Error(e.message));w.postMessage({type:"init"})});const source=new Blob([Uint8Array.from(atob('+JSON.stringify(data)+'),c=>c.charCodeAt(0))],{type:"image/png"});const timings=[];let result;for(let i=0;i<5;i++){const bmp=await createImageBitmap(source,{resizeWidth:640});result=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error("inference timeout")),10000);w.onmessage=e=>{clearTimeout(timer);e.data.type==="error"?reject(Error(e.data.message)):resolve(e.data)};w.postMessage({type:"frame",bitmap:bmp,time:performance.now()},[bmp])});timings.push(result.inferenceMs)}return {landmarkCount:result.landmarkCount,hasFeature:!!result.feature,hasHead:!!result.headFeature,headQuality:result.headFeature?.quality,quality:result.feature?.quality,timings,stream:gaze.stream!==null,mode:gaze.mode}}finally{w.terminate()}})()')
  assert.equal(result.landmarkCount,478);assert.equal(result.hasFeature,true);assert.equal(result.hasHead,true);assert.equal(result.stream,false);assert.equal(result.mode,'off');assert.ok(app.urls.every(u=>!/^https?:/i.test(u)))
  console.log('ACTUAL LOCAL MEDIAPIPE PASS '+JSON.stringify(result))
  const integration=await app.call(`(async()=>{
    const check=(x,m)=>{if(!x)throw Error(m)}
    const delay=ms=>new Promise(r=>setTimeout(r,ms))
    gaze.running=true;gaze.mode='direct';gaze.model={center:[0,0,0,0,0],spread:[1,1,1,1,1],x:[0,1,0,0,0],y:[0,0,1,0,0],error:.01};gaze.settings=profile.gaze.prefs;gaze.settings.dwell=500;gaze.settings.smoothing=.75
    gaze.updateUI('Camera off — deterministic test only')
    const beam=el=>{const r=el.getBoundingClientRect();return {features:[1,(r.left+r.width/2)/innerWidth,(r.top+r.height/2)/innerHeight,0,0],quality:1}}
    const dwell=async(el)=>{gaze.point=null;gaze.cache=null;const f=beam(el);for(let i=0;i<10;i++){gaze.accept(f,performance.now());await delay(75)}}
    const q=keys.find(k=>k.dataset.key==='Q')
    if(!q)throw Error('no key')
    await dwell(q);check(box.value==='q','dwell selected exactly one character '+box.value)
    await dwell(q);check(box.value==='q','repeated dwell did not duplicate')
    gaze.accept(null,performance.now());await delay(100);await dwell(q);check(box.value==='q','brief eye loss did not duplicate')
    gaze.mode='switch';gaze.dwell.reset();gaze.point=null;gaze.cache=null
    const w=keys.find(k=>k.dataset.key==='W'),f=beam(w)
    gaze.accept(f,performance.now());await delay(60);gaze.accept(f,performance.now());await delay(60);gaze.accept(f,performance.now());await delay(130);gaze.accept(f,performance.now())
    check(box.value==='q','switch mode cannot dwell type')
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));document.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter'}))
    check(box.value==='qw','switch confirms gaze target')
    gaze.mode='direct';gaze.dwell.reset();await dwell(keys.find(k=>k.dataset.key==='Menu'))
    await delay(100);check(settings.open&&get('heading').textContent==='Smart Menu','gaze opens menu')
    const home=[...options.querySelectorAll('button')].find(e=>e.textContent==='ScanType Home');home.scrollIntoView({block:'nearest'});await delay(100);await dwell(home);check(get('heading').textContent.includes('ScanType Home'),'gaze navigates home')
    closeSettings()
    // A poor calibration must never activate letters or menus, even when
    // an old model is present and the predicted point remains on a key.
    gaze.showGazePreview({model:gaze.model},.208)
    await dwell(q)
    check(box.value==='qw','failed calibration preview cannot type')
    check(!get('gazePreview').hidden&&!get('gazePreviewDot').hidden,'live preview cursor rendered')
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));document.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter'}))
    await delay(100)
    check(box.value==='qw'&&get('gazePreview').hidden,'enter exits diagnostic without selection')
    // Fabricated geometry drives the actual holdout branch without camera access.
    gaze.running=true;gaze.mode='direct'
    const samples=[[.15,.15],[.85,.15],[.5,.5],[.15,.85],[.85,.85]].map(([x,y])=>({x,y,f:[1,x,y,0,0]}))
    const baseline=calibrateGaze(samples),points=samples.map(s=>[s.x,s.y])
    gaze.calibration={points,samples,model:baseline,verify:[[.25,.25],[.75,.75]],alternate:[[.25,.75],[.75,.25]],validationSamples:[{x:.25,y:.25,f:[1,.8,.8,0,0]}],valid:[.6],index:1,phase:'validate',retries:0,capture:{add:()=>({state:'complete',progress:1,features:[1,.2,.2,0,0]})}}
    gaze.calibrationSample({quality:1,features:[1,.2,.2,0,0]},performance.now())
    check(gaze.calibration.samples.length===7&&gaze.calibration.verify[0][1]===.75&&gaze.calibration.index===0,'failed points reused with independent holdout')
    gaze.calibration=null
    gaze.showGazePreview({model:baseline,samples,points,verify:[[.25,.25],[.75,.75]],valid:[.04,.04]},.042)
    get('gazePreviewAlign').click()
    check(gaze.calibration.points.length===3&&gaze.calibration.alignmentBase===baseline,'alignment retains directional model')
    let time=performance.now()
    for(let j=0;j<5;j++){
     const c=gaze.calibration,coords=(c.phase==='fit'?c.points:c.verify)[c.index]
     c.capture={add:()=>({state:'complete',progress:1,features:[1,...coords,0,0]})}
     gaze.calibrationSample({quality:1,features:[1,...coords,0,0]},time+=1000)
    }
    check(gaze.previewModel&&!get('gazePreview').hidden&&!get('gazePreviewDirect').hidden,'alignment requires explicit preview acceptance and independent validation')
    check(box.value==='qw','alignment did not type')
    gaze.previewModel=null;gaze.previewCalibration=null;get('gazePreview').hidden=true
    gaze.trackingKind='head';gaze.mode='switch';gaze.model={center:[0,0,0,0,0],spread:[1,1,1,1,1],x:[0,1,0,0,0],y:[0,0,1,0,0],error:.01};gaze.dwell.reset()
    const e=keys.find(k=>k.dataset.key==='E')
    await dwell(e);check(box.value==='qw','head plus switch never dwell types')
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));document.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter'}))
    check(box.value==='qwe','head plus switch selects correctly')
    check(gaze.calibrationKey()==='scanTypeHeadCalibrationV1','head calibration isolated from eye')
    gaze.headRelative=true;gaze.headPrefs={speed:1,deadzone:.2};gaze.mode='switch';gaze.beginHeadSetup()
    check(!get('headSetup').hidden&&gaze.headStage.index===0,'actual head setup opened')
    const neutral=[1,0,0,.5,.4,0,0,-1],right=[1,-.08,0,.47,.4,0,-.09,-1],down=[1,0,.09,.5,.45,.08,0,-1]
    let fakeTime=performance.now()
    for(const f of [neutral,right,down]){
     gaze.headStage.capture={add:()=>({state:'complete',progress:1,features:f})}
     gaze.sampleHeadSetup({quality:1,features:f},fakeTime+=1000)
    }
    check(gaze.headStage.preview&&gaze.headController&&!get('headBegin').hidden,'head setup directional calibration preview')
    check(box.value==='qwe','head calibration/preview cannot type')
    // Reach the actual Start button using calibrated head motion, not a mouse.
    const startRect=get('headBegin').getBoundingClientRect(),goal={x:startRect.left+startRect.width/2,y:startRect.top+startRect.height/2}
    const toward=(a,b)=>neutral.map((v,i)=>v+(right[i]-v)*a+(down[i]-v)*b)
    for(let i=0;i<160&&gaze.headStage;i++){
     const ctrl=gaze.headController,x=ctrl.x*innerWidth,y=ctrl.y*innerHeight,dx=goal.x-x,dy=goal.y-y,dist=Math.hypot(dx,dy)
     const f=dist<18?neutral:toward(dx/Math.max(80,dist),dy/Math.max(80,dist))
     gaze.headPreviewFrame({quality:1,features:f},fakeTime+=42)
     if(dist<18&&ctrl.settled&&gaze.headDwell.target===get('headBegin'))break
    }
    check(gaze.headDwell.target===get('headBegin'),'head motion reaches Start using real UI geometry')
    // Confirm preview via the same switch confirmation path with a fresh observation.
    const selection=gaze.headDwell.confirm(fakeTime+150);check(selection===get('headBegin'),'head preview confirmation')
    selection.click();check(!gaze.headStage&&get('headSetup').hidden,'head preview start')
    const r=keys.find(k=>k.dataset.key==='R'),rr=r.getBoundingClientRect()
    gaze.headController.reset((rr.left+rr.width/2)/innerWidth,(rr.top+rr.height/2)/innerHeight);gaze.headController.moved=true;gaze.headArmed=true
    for(let i=0;i<10;i++){gaze.accept({quality:1,features:neutral},performance.now());await delay(75)}
    check(box.value==='qwe','head rate switch mode waits for Enter')
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));document.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter'}))
    check(box.value==='qwer','head rate mode selected a key with Enter')
    gaze.headRelative=false;gaze.headController=null;gaze.trackingKind='eye'
    const state={direct:profile.gaze.direct.characters,switch:profile.gaze.switch.characters,camera:gaze.stream!==null,code:encodeID(profile).slice(0,4)}
    gaze.running=false;gaze.mode='off';gaze.clearTarget();gaze.updateUI('Camera off');closeSettings()
    check(state.direct===1&&state.switch===1&&!state.camera&&state.code==='ST3-','separate metrics and ST3')
    return state
  })()`)
  console.log('GAZE UI SAFETY PASS '+JSON.stringify(integration))

 }finally{await stop();for(const f of folders)try{fs.rmSync(f,{recursive:true,force:true,maxRetries:5,retryDelay:250})}catch{}}
})().catch(e=>{console.error(e);process.exitCode=1})
