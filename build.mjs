import { readFileSync, writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const core = stripTypeScriptTypes(read('./src/materials.ts')).replace(/^export /gm, '')
const html = read('./src/template.html').replace('/* MATERIALS */', () => core.trimEnd())
const target = new URL('./demo.html', import.meta.url)
if (process.argv.includes('--check')) {
  if (read('./demo.html') !== html) throw new Error('Rebuild demo.html with node build.mjs')
} else {
  writeFileSync(target, html)
}
