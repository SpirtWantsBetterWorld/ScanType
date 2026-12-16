const fs = require('node:fs')
const { deflateSync, crc32 } = require('node:zlib')
function u32(n) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function chunk(name, bytes) {
  const data = Buffer.concat([Buffer.from(name), bytes])
  return Buffer.concat([u32(bytes.length), data, u32(crc32(data))])
}
// Rounded indigo tile with a white T and a mint scanning beam.
function pixel(x,y) {
  const a = Math.abs(x-50)
  const b = Math.abs(y-50)
  if (Math.hypot(Math.max(0,a-27), Math.max(0,b-27)) > 21) return [0,0,0,0]
  if (Math.hypot(Math.max(0,a-34), y-57)<3.6) return [80,255,210,255]
  if ((a<26 && y>21 && y<32) || (a<6 && y>30 && y<80 && (y<50 || y>64))) return [255,255,255,255]
  const t = (x+2*y)/300
  return [94-77*t,88-56*t,231-149*t,255]
}
function png(n) {
  const raw = Buffer.alloc(n*(4*n+1))
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    const sum = [0,0,0,0]
    for(let i=0;i<4;i++) for(let j=0;j<4;j++){
      pixel((x+(i+.5)/4)*100/n,(y+(j+.5)/4)*100/n).forEach((v,k)=>sum[k]+=v)
    }
    sum.forEach((v,k)=>raw[y*(4*n+1)+1+x*4+k]=Math.round(k===3?v/16:v*255/sum[3]))
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([u32(n),u32(n),Buffer.from([8,6,0,0,0])])),
    chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])
}
const sizes = [16,20,24,32,40,48,64,128,256]
const header = Buffer.alloc(6+sizes.length*16)
header[2]=1
header[4]=sizes.length
let offset=header.length
const images=sizes.map((n,i)=>{
  const image=png(n)
  const p=6+i*16
  header[p]=header[p+1]=n%256
  header[p+4]=1
  header[p+6]=32
  header.writeUInt32LE(image.length,p+8)
  header.writeUInt32LE(offset,p+12)
  offset+=image.length
  return image
})
fs.writeFileSync('ScanType.ico',Buffer.concat([header,...images]))

