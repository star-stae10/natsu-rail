// Build a separate, local browser test document. It embeds the exact release bundle.
// This runner is never part of the normal game or its player's save.
import './build.mjs'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
const page=await readFile('dist/index.html','utf8')
const template=await readFile('test/browser-report.html','utf8')
await mkdir('reports',{recursive:true})
const output=template.replace('/* PAYLOAD */',()=>JSON.stringify(page).replaceAll('<','\\u003c'))
await writeFile('reports/acceptance.html',output)
console.log('Browser test page: reports/acceptance.html')
