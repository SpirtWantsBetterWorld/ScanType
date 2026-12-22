const fs=require('node:fs'),crypto=require('node:crypto')
const p='ScanType.html';let text=fs.readFileSync(p,'utf8')
const script=text.split('<script>')[1].split('</script>')[0].replace(/\r\n?/g,'\n')
const hash=crypto.createHash('sha256').update(script).digest('base64')
text=text.replace(/script-src '[^']+'/, "script-src 'sha256-"+hash+"'")
fs.writeFileSync(p,text)
console.log('Inline script CSP sealed.')

