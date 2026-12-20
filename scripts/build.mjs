import { build } from 'esbuild'
import { readFile, mkdir, writeFile, rename } from 'node:fs/promises'
const js = (await build({
  entryPoints:['src/main.js'], bundle:true, minify:true, format:'iife', 
  write:false, target:['es2020'], legalComments:'inline', charset:'utf8'
})).outputFiles[0].text
const read = f => readFile(f,'utf8')
const styles=await read('src/style.css')
const html = (await read('src/index.html')).replace('/* STYLE */',()=>styles).replace('/* BOOT */',()=>js.replaceAll('</script','<\\/script'))
await mkdir('dist', {recursive:true})
await writeFile('dist/index.tmp',html)
await rename('dist/index.tmp','dist/index.html')
await writeFile('dist/NOTICE.txt', '夏境线 / Natsu Rail\nOriginal procedural environments and sound. Unofficial tribute.\n\nThree.js\n'+await read('node_modules/three/LICENSE'))
console.log('Single-file build • '+Math.round(Buffer.byteLength(html)/1024)+' KiB')
