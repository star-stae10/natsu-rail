import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const port=Number(process.env.PORT||4173)
createServer(async(req,res)=>{
  const target=new URL(req.url,'http://localhost').pathname
  if(!['/','/index.html','/NOTICE.txt'].includes(target))return res.writeHead(404).end()
  const file=target==='/NOTICE.txt'?'NOTICE.txt':'index.html'
  try{
    const data=await readFile(new URL('../dist/'+file,import.meta.url))
    res.writeHead(200,{'Content-Type':(file==='index.html'?'text/html':'text/plain')+'; charset=utf-8','Cache-Control':'no-cache'})
    res.end(data)
  }catch{res.writeHead(503).end('Run npm run build first')}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
