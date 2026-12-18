import fs from 'node:fs'
const add = JSON.parse(fs.readFileSync('translations/voicefill.json', 'utf8').replace(/^\uFEFF/, ''))
for (const [code, tx] of Object.entries(add)) {
  const p = `src/lang/locales/${code}.json`
  const j = JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''))
  j.tx = { ...(j.tx ?? {}), ...tx }
  fs.writeFileSync(p, JSON.stringify(j, null, 2) + '\n', 'utf8')
  console.log(code, Object.keys(tx).length)
}