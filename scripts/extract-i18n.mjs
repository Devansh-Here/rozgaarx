import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const files = []
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.tsx?$/.test(f)) files.push(p)
  }
}
walk('src')

const str = String.raw`('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|` + '`[^`$]*`)'
const re = new RegExp(String.raw`\bt\(\s*${str}\s*,\s*${str}\s*\)`, 'g')
const un = (s) => s.slice(1, -1).replace(/\\(['"`\\])/g, '$1')

const out = {}
for (const f of files) {
  const src = readFileSync(f, 'utf8')
  for (const m of src.matchAll(re)) out[un(m[2])] = un(m[1])
}
writeFileSync('i18n-strings.json', JSON.stringify(out, null, 1), 'utf8')
console.log(Object.keys(out).length, 'strings')