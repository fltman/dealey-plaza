import {paintHotel,encodeAtlas} from './hotel-lighting.js'
import {readFileSync as read, writeFileSync as write,copyFileSync as copy,mkdirSync,readdirSync,existsSync,rmSync} from 'node:fs'
import * as T from 'three'
import {execFileSync} from 'node:child_process'
import {names,cast,world} from './public/data.js'
const resources='tvOS/GameData/'
mkdirSync(resources,{recursive:true})
const source=f=>read(f,'utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'')
const core=[source('public/world.js'),source('public/data.js').split('// Derive the card')[0],source('game.js'),source('party.js')].join('\n')
write(resources+'Engine.txt',core+`
const party=createParty()
function handle(ticket){ return JSON.stringify(party.request(JSON.parse(ticket))) }
function status(){return JSON.stringify(party.screen())}
function command(action){party.command(action)}
function preparePortrait(json){return JSON.stringify(party.preparePortrait(JSON.parse(json)))}
function portrait(id){return party.portrait(id)}
`)
for(const file of ['phone.html','phone.js','style.css','icon.svg','data.js','world.js','art/title.png','art/city.png','art/city.mp4','art/cast.png','art/weapons.png','art/rooms.png','art/dallas.jpg'])
 copy('public/'+file,resources+file.split('/').pop())
write(resources+'cast.json',JSON.stringify(cast))
for(const old of readdirSync(resources))if(/^(reply\d+\.mp3|witnesses\.(json|png)|f\d+\.mp3)$/.test(old))rmSync(resources+old)
for(const dir of ['people','places','clues']){
 rmSync(resources+dir,{recursive:true,force:true});mkdirSync(resources+dir)
 for(const f of readdirSync('public/art/'+dir))copy('public/art/'+dir+'/'+f,resources+dir+'/'+f)
}
write(resources+'names.json',JSON.stringify(names))
for(const file of [...Array.from({length:19},(_,i)=>'charge'+i+'.mp3'),...world.facts.map((_,j)=>'f'+j+'.mp3').filter(f=>existsSync('public/audio/'+f)),'theme.m4a','lounge.m4a','intro.mp3','bell.mp3','door.mp3','paper.mp3'])
 copy('public/audio/'+file,resources+file)

// Export the same architectural primitives and pawn models, with interleaved
// float positions, normals and baked vertex colours for the tvOS GPU.
const build=Function('T','world',source('public/detectives.js')+'\n'+source('public/sites-plaza.js')+'\n'+source('public/sites-dallas.js')+'\n'+source('public/sites-oakcliff.js')+'\n'+source('public/sites-far.js')+'\n'+source('public/sites.js')+'\n'+source('public/scene.js')+';return {buildHotel,spots,models,closeups,distant}')(T,world)
// What the tvOS screen needs to caption events and place pawns.
write(resources+'world.json',JSON.stringify({
 places:world.places.map(({id,name,short,model,coords})=>({id,name,short,model,coords})),
 people:world.people.map(({id,name,role,place,voice})=>({id,name,role,place,voice})),
 facts:world.facts.map(({id,title,person})=>({id,title,person})),
 spots:build.spots.map(s=>s&&[s[0],s[1],s[2],s[3]==='x'?1:0]),
 closeups:build.closeups.map(s=>s&&[s[0],s[1],s[2],s[3]==='x'?1:0]),
 sites:build.models.flatMap((m,i)=>m===i?[i]:[]),
 distant:build.distant.flatMap((d,i)=>d?[i]:[])}))
const scene=new T.Scene()
const {detectives,lights,halos,city,sites}=build.buildHotel(scene)
const lamps=list=>JSON.stringify(list.map(([s,opacity])=>[...s.position.toArray(),s.scale.x,opacity,s.material.color.b>s.material.color.r?1:0]))
const cityLights=lights.filter(l=>!sites.some(s=>s?.lights.includes(l)))
let {atlas,colours,coords}=paintHotel(city,cityLights)
write(resources+'Hotel.png',encodeAtlas(atlas))
write(resources+'Lamps.json',lamps(halos.filter(([s])=>s.parent===city)))
function geometry(parent,pawn=false){
 const vertices=[],triangles=[]
 for(const m of parent.children){
  if(!m.isMesh||m.userData.surface==='shade')continue
  const offset=vertices.length/11
  const {position:p,normal:n,color:c}=m.geometry.attributes
  const colour=colours.get(m),uv=coords.get(m)
  for(let i=0;i<p.count;i++){
   vertices.push(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i))
   if(pawn)vertices.push(c.getX(i)**.82,c.getY(i)**.82,c.getZ(i)**.82,0,0)
   else vertices.push((colour[i*3]/255)**2.2,(colour[i*3+1]/255)**2.2,(colour[i*3+2]/255)**2.2,uv[i*2],uv[i*2+1])
  }
  for(const idx of m.geometry.index.array)triangles.push(offset+idx)
 }
 const ints=new Uint32Array([vertices.length/11,triangles.length])
 return Buffer.concat([ints,new Float32Array(vertices),new Uint32Array(triangles)].map(a=>Buffer.from(a.buffer)))
}
write(resources+'Hotel.bin',Buffer.concat([geometry(city),...detectives.map(d=>geometry(d,true))]))
// Each place away from Dealey Plaza is a miniature of its own: Site<i>.bin/.png/.json.
for(const f of readdirSync(resources))if(/^Site\d+\./.test(f))rmSync(resources+f)
sites.forEach((site,i)=>{
 if(!site)return
 let size=2048
 for(;;){
  try{({atlas,colours,coords}=paintHotel(site.group,site.lights,size));break}
  catch(e){if(size>=4096)throw e;size*=2}
 }
 // JPEG keeps the site atlases small; fall back to PNG without ImageMagick.
 write(resources+'Site'+i+'.png',encodeAtlas(atlas))
 try{execFileSync('magick',[resources+'Site'+i+'.png','-quality','90',resources+'Site'+i+'.jpg']);rmSync(resources+'Site'+i+'.png')}catch{}
 write(resources+'Site'+i+'.bin',geometry(site.group))
 write(resources+'Site'+i+'.json',lamps(site.halos))
})
