const fs = require('node:fs')
const crypto = require('node:crypto')
const { execFileSync } = require('node:child_process')
const path = require('node:path')
const file = path.join(__dirname, 'dist', 'ScanType.exe')
// Query the staged binary directly, since packaging can strip Electron's version file.
const runtime = execFileSync(path.join(__dirname, 'dist', 'win-unpacked', 'ScanType.exe'),
  ['-p', 'process.versions.electron'], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    encoding: 'utf8',
    windowsHide: true,
    timeout: 15000
  }).trim()
if (runtime !== require('./package.json').devDependencies.electron) {
  throw new Error(`Unexpected staged Electron runtime ${runtime}. Checksum generation stopped.`)
}
const hash = crypto.createHash('sha256')
fs.createReadStream(file).on('data', chunk => hash.update(chunk)).on('end', () => {
  const line = hash.digest('hex') + '  ScanType.exe\n'
  fs.writeFileSync(file + '.sha256', line)
  console.log(line)
})
