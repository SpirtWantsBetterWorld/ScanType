const fs = require('node:fs')
const crypto = require('node:crypto')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {spawnSync} = require('node:child_process')

function checkPage(){
  const check = (value,label)=>{if(!value)throw Error(label)}
  try {
    const tap = key=>{
      for(const type of ['keydown','keyup'])document.dispatchEvent(new KeyboardEvent(type,{key}))
    }
    const click = name=>keys.find(k=>k.dataset.key===name).click()
    tap('Enter')
    check(box.value==='q','Enter')
    tap('Backspace')
    check(direction===-1 && index===0,'reverse')
    click('Caps')
    click('A')
    click('Space')
    click('123')
    click('1')
    click('New line')
    click('ABC')
    check(box.value==='qA 1\n','layouts')
    click('Delete')
    check(box.value==='qA 1','delete')
    get('undo').click()
    check(box.value==='qA 1\n','undo')
    pause.click()
    check(paused,'pause')
    tap('Enter')
    check(!paused,'resume')
    get('snowToggle').click()
    check(!prefs.snow,'snow')
    for(const [id,section] of Object.entries(sections)){
      section.choices.forEach(([value],i)=>{
        showMenu(id)
        options.children[i].click()
        check(prefs[id]===value && JSON.parse(localStorage.scanTypePrefs)[id]===value,id)
      })
    }
    tap('Backspace')
    check(settings.open && !category,'back')
    tap('Backspace')
    check(!settings.open,'close')
    document.title='PASS'
  } catch(error) { document.title='FAIL '+error.message }
}
if(process.argv.includes('--mock')){
  const noop=()=>{}
  class Element {
    children=[];dataset={};style={setProperty:noop};classList={toggle:noop,add:noop,remove:noop}
    value='';selectionStart=0;selectionEnd=0;open=false
    append(item){this.children.push(item)}
    replaceChildren(){this.children=[]}
    click(){this.onclick()}
    showModal(){this.open=true}
    close(){this.open=false}
    setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b}
    setRangeText(s,a,b){
      this.value=this.value.slice(0,a)+s+this.value.slice(b)
      this.setSelectionRange(a+s.length,a+s.length)
    }
    setAttribute=noop;querySelectorAll=()=>[];prepend=noop;insertAdjacentHTML=noop;focus=noop
  }
  const elements={},listeners={}
  const document={body:new Element(),getElementById:id=>elements[id]??=new Element(),
    createElement:()=>new Element(),querySelectorAll:()=>[],querySelector:()=>null,
    addEventListener:(type,fn)=>listeners[type]=fn,dispatchEvent:event=>listeners[event.type](event)}
  class KeyboardEvent {
    constructor(type,{key}){Object.assign(this,{type,key,preventDefault:noop})}
  }
  const localStorage={scanTypePrefs:'{"mode":"discrete"}',getItem(k){return this[k]},setItem(k,v){this[k]=v}}
  const script=fs.readFileSync('ScanType.html','utf8').split('<script>')[1].split('</script>')[0]
  require('node:vm').runInNewContext(script+';('+checkPage+')()',{
    document,KeyboardEvent,localStorage,performance,window:{addEventListener:noop},setTimeout:noop,clearTimeout:noop})
  console.log(document.title)
  process.exit(document.title==='PASS'?0:1)
}
const dir = fs.mkdtempSync(path.resolve('.test-'))
try {
  const file=path.join(dir,'test.html')
  let page=fs.readFileSync('ScanType.html','utf8').replace('<script>', '<script>localStorage.setItem("scanTypePrefs",JSON.stringify({mode:"discrete"}));').replace('</script>',()=>';('+checkPage+')()</script>')
  const hash=crypto.createHash('sha256').update(page.split('<script>')[1].split('</script>')[0].replace(/\r\n?/g,'\n')).digest('base64')
  page=page.replace(/script-src '[^']+'/,'script-src \'sha256-'+hash+'\'')
  fs.writeFileSync(file,page)
  const result=spawnSync(process.argv[2] || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    ['--headless','--disable-gpu','--in-process-gpu','--disable-background-networking','--no-first-run','--user-data-dir='+path.join(dir,'profile'),'--dump-dom',pathToFileURL(file).href],
    {encoding:'utf8',timeout:20000,windowsHide:true})
  const title=result.stdout?.match(/<title>(.*?)<\/title>/)?.[1]
  console.log(title || result.error || result.stderr.slice(-500))
  if(title!=='PASS')process.exitCode=1
} finally {
  fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})
}



