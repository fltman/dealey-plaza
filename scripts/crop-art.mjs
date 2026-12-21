// Crops the original game's illustrations to the 400 px squares in public/art.
//   node scripts/crop-art.mjs   (needs ImageMagick and swift for Vision face detection)
// People are framed around the largest face; places and clues are centre-cropped.
// Saturation is lowered to 78 % to sit with the print look of the board.
import {readdirSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const src=process.env.HOME+'/Projekt/jfkassassination/client/public/images/'
const run=(...a)=>execFileSync('magick',a)
for(const dir of ['people','places','clues'])mkdirSync('public/art/'+dir,{recursive:true})
const portraits=readdirSync(src+'characters').filter(f=>f.endsWith('.jpg'))
const faces=Object.fromEntries(execFileSync('swift',['scripts/faces.swift',...portraits.map(f=>src+'characters/'+f)]).toString().trim().split('\n')
  .map(l=>l.split(' ')).map(([f,...n])=>[f.split('/').pop(),n.map(Number)]))
for(const f of portraits){
  const [W,H]=execFileSync('magick',['identify','-format','%w %h',src+'characters/'+f]).toString().split(' ').map(Number)
  const [cx=W/2,cy=H/3,size=H/4]=faces[f]?.length===3?faces[f]:[]
  const side=Math.round(Math.min(H,W,Math.max(size*3.4,H*.62)))
  const x=Math.round(Math.min(W-side,Math.max(0,cx-side/2))),y=Math.round(Math.min(H-side,Math.max(0,cy+size*.45-side/2)))
  run(src+'characters/'+f,'-crop',`${side}x${side}+${x}+${y}`,'+repage','-resize','400x400','-modulate','100,78','-quality','86','public/art/people/'+f)
}
for(const [from,to] of [['locations','places'],['clues','clues']])
  for(const f of readdirSync(src+from).filter(f=>f.endsWith('.jpg')))
    run(src+from+'/'+f,'-gravity','center','-crop','1:1','+repage','-resize','400x400','-modulate','100,78','-quality','86','public/art/'+to+'/'+f)
console.log(portraits.length,'people,',readdirSync('public/art/places').length,'places,',readdirSync('public/art/clues').length,'clues')
