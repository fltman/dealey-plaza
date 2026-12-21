// node scripts/imagegen.mjs <out.png> "<prompt>" [styleReference.jpg ...]
// Generates one image through OpenRouter (Gemini). Needs OPENROUTER_API_KEY.
import {readFileSync,writeFileSync} from 'node:fs'
const [out,prompt,...refs]=process.argv.slice(2)
const content=[{type:'text',text:prompt},...refs.map(f=>({type:'image_url',image_url:{url:'data:image/jpeg;base64,'+readFileSync(f).toString('base64')}}))]
const body={model:process.env.IMAGE_MODEL||'google/gemini-nano-banana-3',modalities:['image','text'],image_config:{aspect_ratio:process.env.ASPECT||'1:1'},messages:[{role:'user',content}]}
const r=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENROUTER_API_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)})
const j=await r.json()
const url=j.choices?.[0]?.message?.images?.[0]?.image_url?.url
if(!url){console.error('FAILED',JSON.stringify(j).slice(0,600));process.exit(1)}
writeFileSync(out,Buffer.from(url.split(',')[1],'base64'))
console.log('SUCCESS',out)
