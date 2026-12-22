const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm')
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url')
const html=fs.readFileSync('ScanType.html','utf8')
const model=html.split('// BEGIN PRECISION MODEL')[1].split('// END PRECISION MODEL')[0]
const {SweepModel,PrecisionInput}=vm.runInNewContext(model+'\n;({SweepModel,PrecisionInput})')
let count=0
function test(name,fn){fn();count++;console.log('PASS '+name)}
const segments=[{type:'key',length:60,x1:0,x2:60,y1:0,y2:0},{type:'safety',length:10,x1:60,x2:70,y1:0,y2:0},{type:'reverse',length:30,x1:70,x2:100,y1:0,y2:0},{type:'key',length:60,x1:100,x2:160,y1:0,y2:0}]
const route=new SweepModel(segments,.75)
test('zone boundaries and exact 75% speed',()=>{assert.equal(route.length,170);assert.equal(route.at(85).x,81.25);assert.equal(route.at(110).x,100)})
test('delayed frame crosses two boundaries correctly in both directions',()=>{assert.equal(route.at(route.move(50,45,1,1)).x,88.75);assert.equal(route.at(route.move(95,45,1,-1)).x,50)})
test('relative multipliers 2x and 5x',()=>{for(const v of [2,5])assert.equal(route.at(route.move(72,4,v,1)).x-route.at(72).x,4*v*.75)})
test('frame rates 30/60/144/240 and long pause agree',()=>{for(const fps of [30,60,144,240]){let pos=5;for(let i=0;i<fps;i++)pos=route.move(pos,1000/fps,.7,1);assert.ok(Math.abs(pos-route.move(5,1000,.7,1))<1e-8)}})
test('wrap forward and backward traverses every region',()=>{for(const d of [-1,1]){const seen=new Set();for(let i=0;i<171;i++)seen.add(route.at(route.move(0,i,1,d)).region.type);assert.equal(seen.size,3)}})
function input(){const log=[];const p=new PrecisionInput({threshold:250,move:t=>log.push(['move',t]),begin:t=>log.push(['begin',t]),confirm:t=>log.push(['confirm',t]),stop:t=>log.push(['stop',t])});return {p,log}}
test('short release, no keydown confirmation, repeat rejected',()=>{const {p,log}=input();assert.equal(p.down(10),true);assert.equal(p.down(40),false);assert.equal(log.length,0);assert.equal(p.up(130),'confirm');assert.equal(p.up(140),'ignored');assert.deepEqual(log,[['confirm',130]])})
test('long hold and delayed timer never confirms',()=>{const {p,log}=input();p.down(10);assert.equal(p.up(5200),'stop');assert.deepEqual(log,[['begin',260],['move',5200],['stop',5200]])})
test('release stops after timer; next short tap confirms once',()=>{const {p,log}=input();p.down(10);p.tick(300);p.up(330);p.down(500);p.up(560);assert.deepEqual(log,[['begin',260],['move',330],['stop',330],['confirm',560]])})
test('blur or missing keyup cancels safely',()=>{const {p,log}=input();p.down(0);p.cancel();p.up(100);assert.equal(log.length,0);p.down(1000);p.tick(1300);p.cancel();p.up(1450);assert.deepEqual(log,[['begin',1250]])})
console.log('PURE: '+count+' tests passed')
if(process.argv.includes('--unit'))process.exit(0)

;(async()=>{
 const chrome=process.argv[2]||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 const dir=fs.mkdtempSync(path.join(__dirname,'.next-test-'))
 let proc,ws
 try{
  // Open the actual source HTML, not a replacement test page.
  proc=spawn(chrome,['--headless=new','--disable-background-networking','--disable-component-update','--no-first-run','--remote-debugging-port=0','--user-data-dir='+dir,'--window-size=1200,840','about:blank'],{windowsHide:true,stdio:'ignore'})
  const wait=ms=>new Promise(r=>setTimeout(r,ms))
  for(let i=0;i<100&&!fs.existsSync(path.join(dir,'DevToolsActivePort'));i++)await wait(100)
  const port=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]
  const [tab]=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()
  ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j})
  let id=0;const pending=new Map(),requests=[]
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const a=pending.get(m.id);pending.delete(m.id);m.error?a.reject(m.error):a.resolve(m.result)}else if(m.method==='Network.requestWillBeSent')requests.push(m.params.request.url)}
  const send=(method,params={})=>new Promise((resolve,reject)=>{const i=++id;pending.set(i,{resolve,reject});ws.send(JSON.stringify({id:i,method,params}))})
  const evalJS=async(expression)=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value}
  await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled',{enabled:true}); await send('Network.enable')
  await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0})
  await send('Page.navigate',{url:pathToFileURL(path.resolve('ScanType.html')).href})
  for(let i=0;i<100;i++){try{if(await evalJS('typeof precision!=="undefined"&&!!precision'))break}catch{};await wait(100)}
  const result=await evalJS(`(async()=>{
    const assert=(x,m)=>{if(!x)throw Error(m)}
    await new Promise(r=>setTimeout(r,150))
    assert(prefs.mode==='precision','default')
    assert(document.querySelectorAll('.reverse-zone').length===7,'reverse count')
    const revs=[...document.querySelectorAll('.reverse-zone')];assert(revs.every(b=>b.previousElementSibling.classList.contains('key')&&b.nextElementSibling.classList.contains('key')),'reverse adjacency')
    const tap=async(ms=70)=>{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));await new Promise(r=>setTimeout(r,ms));document.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter'}))}
    positionOn(keys[0]);await tap();assert(box.value==='q','short confirm '+JSON.stringify({value:box.value,focused:document.hasFocus(),state:pInput.state,region:precision.at(precisionCursor).region.el?.dataset.key}))
    const before=precisionCursor
    await tap(700);assert(box.value==='q'&&Math.abs(precisionCursor-before)>1,'long hold moves without typing')
    const safe=precision.regions.find(r=>r.type==='safety'&&r.el);precisionCursor=precision.middle(safe);await tap();assert(box.value==='q','safety none')
    const reverse=precision.regions.find(r=>r.type==='reverse');precisionCursor=precision.middle(reverse);const orig=sweepDirection;await tap();assert(sweepDirection===-orig&&box.value==='q','reverse confirmation')
    positionOn(keys.find(k=>k.dataset.key==='Menu'));await tap();await new Promise(r=>setTimeout(r,80));assert(settings.open&&get('heading').textContent==='Smart Menu','enter-only menu')
    positionOn([...options.querySelectorAll('button')].find(k=>k.textContent==='Settings'));await tap();await new Promise(r=>setTimeout(r,80));assert(get('heading').textContent==='Settings','settings via switch')
    positionOn([...options.querySelectorAll('button')].find(k=>k.textContent==='Done'));await tap();await new Promise(r=>setTimeout(r,80));assert(!settings.open,'return')
    assert(pInput.state==='STATIONARY','idle after dialog')
    return {word:box.value,reverseZones:revs.length,mode:prefs.mode,network:'offline',routeRegions:precision.regions.length}
  })()`)
  const writer=await evalJS(`(async()=>{
    const assert=(x,m)=>{if(!x)throw Error(m)}
    for(let i=0;i<100&&!docReady;i++)await new Promise(r=>setTimeout(r,50))
    assert(docReady,'IndexedDB initialized')
    await flushDraftSave()
    await createItem('note','Offline note')
    const noteId=currentDoc.id
    box.value='Tuna — café, dünya, 日本語.'
    currentLedger=new WordLedger({frontier:box.value.length})
    queueDraftSave();await flushDraftSave()
    let record=await docStore.get('content',noteId)
    assert(record.text===box.value,'note exact persisted')
    const oldSave=docStore.save;docStore.save=async()=>{throw Error('simulated quota error')}
    box.value+=' Keep me.';queueDraftSave()
    try{await flushDraftSave()}catch{}
    assert(docDirty&&get('saveStatus').textContent.startsWith('NOT SAVED'),'quota failure is visible')
    docStore.save=oldSave
    await flushDraftSave()
    record=await docStore.get('content',noteId);assert(record.text.endsWith(' Keep me.'),'retry preserved text')
    const big='The quick brown fox jumps over the lazy dog.\\n'.repeat(8000)
    const start=performance.now()
    const count=await countDocumentWords(big)
    const workerMs=performance.now()-start
    assert(count===72000,'large document word count '+count)
    await createItem('book','Offline book')
    const book=(await docStore.list()).find(m=>m.title==='Offline book')
    await createItem('chapter','Chapter One',book.id)
    const chapterId=currentDoc.id;box.value=big;currentLedger=new WordLedger({frontier:big.length});queueDraftSave()
    const began=performance.now();await flushDraftSave();const savedMs=performance.now()-began
    assert((await docStore.get('content',chapterId)).text.length===big.length,'large chapter persisted')
    await createItem('chapter','Chapter Two',book.id)
    box.value='Independent second chapter — Écriture.';currentLedger=new WordLedger({frontier:box.value.length});queueDraftSave();await flushDraftSave()
    const second=currentDoc.id
    assert((await docStore.get('content',chapterId)).text===big,'first chapter unchanged')
    const docx=Array.from(new Uint8Array(await makeDocx('Title','Hello dünya — café\\n日本語').arrayBuffer()))
    profile.stats.words=5000;profile.stats.characters=30000;wordUnlocks(profile);profile.training.velocity=1.5;profile.training.status='completed';unlock(profile,'training-flash');saveProfile(true)
    const id=encodeID(profile);assert(decodeID(id).stats.words===5000,'identity reflects latest progress')
    const sampleTimes=[]
    const q=keys.find(k=>k.dataset.key==='Q')
    for(let i=0;i<60;i++){positionOn(q);const t=performance.now();pInput.down(t);pInput.up(t+1);sampleTimes.push(performance.now()-t)}
    sampleTimes.sort((a,b)=>a-b)
    await flushDraftSave();saveProfile(true)
    return {noteId,chapterId,second,largeChars:big.length,workerMs,savedMs,docx,id,p95SyntheticInput:sampleTimes[Math.floor(sampleTimes.length*.95)],meanSyntheticInput:sampleTimes.reduce((a,b)=>a+b,0)/sampleTimes.length}
  })()`)
  const zip=Buffer.from(writer.docx)
  let pos=0,xml=''
  while(zip.readUInt32LE(pos)===0x04034b50){
    const size=zip.readUInt32LE(pos+18),n=zip.readUInt16LE(pos+26),ex=zip.readUInt16LE(pos+28),name=zip.subarray(pos+30,pos+30+n).toString()
    const data=zip.subarray(pos+30+n+ex,pos+30+n+ex+size)
    if(name==='word/document.xml')xml=data.toString('utf8')
    pos+=30+n+ex+size
  }
  assert.ok(xml.includes('dünya — café')&&xml.includes('日本語'),'DOCX Unicode content')
  const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false})
  fs.writeFileSync(path.join(__dirname,'preview-next.png'),Buffer.from(shot.data,'base64'))
  await send('Page.reload')
  for(let i=0;i<100;i++){try{if(await evalJS('typeof docReady!=="undefined"&&docReady'))break}catch{};await wait(100)}
  const replay=await evalJS(`(async()=>({words:profile.stats.words,velocity:profile.training.velocity,chapter:(await docStore.get('content',${JSON.stringify(writer.chapterId)})).text.length,note:(await docStore.get('content',${JSON.stringify(writer.noteId)})).text,second:(await docStore.get('content',${JSON.stringify(writer.second)})).text}))()`)
  assert.equal(replay.words,5000);assert.equal(replay.velocity,1.5);assert.equal(replay.chapter,writer.largeChars);assert.ok(replay.note.endsWith(' Keep me.'));assert.ok(replay.second.startsWith('Independent second chapter'))
  delete writer.docx;delete writer.id
  console.log('WRITER AND PROFILE PASS '+JSON.stringify(writer))
  assert.equal(result.word,'q')
  assert.ok(requests.every(u=>!/^https?:/i.test(u)),'no remote page requests '+requests.join(','))
  console.log('BROWSER PASS '+JSON.stringify(result))
 }finally{ws?.close();proc?.kill();await new Promise(r=>setTimeout(r,500));fs.rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:200})}
})().catch(e=>{console.error(e);process.exitCode=1})

