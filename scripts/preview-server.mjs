// Development only: serves public/ and three.js for public/preview.html, so
// the 3D models can be checked without the game server.
//   node scripts/preview-server.mjs [port]   then open /preview.html?place=<id>
import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,normalize} from 'node:path'
const port=Number(process.argv[2])||4199
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4'}
http.createServer(async(req,res)=>{
  let file=normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^\/+/,'')||'preview.html'
  if(file.includes('..'))return res.writeHead(403).end()
  const path=['three.module.js','three.core.js'].includes(file)?'node_modules/three/build/'+file:'public/'+file
  let body
  try{body=await readFile(path)}catch{return res.writeHead(404).end()}
  res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-store'}).end(body)
}).listen(port,'127.0.0.1',()=>console.log('preview on http://127.0.0.1:'+port+'/preview.html'))
