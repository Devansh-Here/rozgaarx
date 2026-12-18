import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

for (const f of readdirSync('translations')) {
  if (!f.endsWith('.json')) continue
  const code = f.replace('.json', '')
  const add = JSON.parse(readFileSync(`translations/${f}`, 'utf8'))
  const path = `src/lang/locales/${code}.json`
  const cur = JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''))
  cur.tx = { ...(cur.tx || {}), ...(add.tx || {}) }
  cur.ob = { ...(cur.ob || {}), ...(add.ob || {}) }
  writeFileSync(path, JSON.stringify(cur, null, 1), 'utf8')
  console.log(code, Object.keys(cur.tx).length, 'tx')
}