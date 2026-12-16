const expected = require('./package.json').devDependencies.electron
const locked = require('./package-lock.json').packages['node_modules/electron'].version
const installed = require('./node_modules/electron/package.json').version
if (installed !== expected || locked !== expected) {
  throw new Error(`Electron mismatch (expected ${expected}, locked ${locked}, installed ${installed}). Run npm ci before continuing.`)
}
