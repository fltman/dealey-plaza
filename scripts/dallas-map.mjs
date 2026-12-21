// Draws public/art/dallas.jpg from OpenStreetMap data (Overpass, out geom):
// highways down to residential streets, rail, the Trinity River, water and parks
// inside data.js mapBounds.   node scripts/dallas-map.mjs osm.json
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mapBounds} from '../public/data.js'
const data=JSON.parse(readFileSync(process.argv[2],'utf8'))
const W=1800
const merc=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))
const {west,east,north,south}=mapBounds
const H=Math.round(W*(merc(north)-merc(south))/((east-west)*Math.PI/180))
const X=lon=>((lon-west)/(east-west)*W).toFixed(1)
const Y=lat=>((merc(north)-merc(lat))/(merc(north)-merc(south))*H).toFixed(1)
const pts=g=>g.map(p=>X(p.lon)+','+Y(p.lat))
const line=g=>'M'+pts(g).join('L')
// Join the member ways of a multipolygon into closed rings.
function rings(ways){
  const left=ways.map(w=>w.slice()),out=[]
  const key=p=>p.lat+','+p.lon
  while(left.length){
    let ring=left.shift()
    for(let grown=true;grown&&key(ring[0])!==key(ring.at(-1));){
      grown=false
      for(let i=0;i<left.length;i++){
        const w=left[i],end=key(ring.at(-1))
        if(key(w[0])===end)ring=ring.concat(w.slice(1))
        else if(key(w.at(-1))===end)ring=ring.concat(w.slice(0,-1).reverse())
        else continue
        left.splice(i,1);grown=true;break
      }
    }
    out.push(ring)
  }
  return out
}
const water=[],rivers=[],parks=[],roads={major:[],minor:[]},rail=[]
for(const e of data.elements){
  const t=e.tags||{}
  if(e.type==='relation'){
    if(t.natural!=='water')continue
    const outer=rings(e.members.filter(m=>m.role==='outer'&&m.geometry).map(m=>m.geometry))
    const inner=rings(e.members.filter(m=>m.role==='inner'&&m.geometry).map(m=>m.geometry))
    water.push([...outer,...inner].map(r=>line(r)+'Z').join(''))
    continue
  }
  if(!e.geometry)continue
  if(t.natural==='water')water.push(line(e.geometry)+'Z')
  else if(t.waterway)rivers.push(line(e.geometry))
  else if(t.leisure==='park'||t.landuse)parks.push(line(e.geometry)+'Z')
  else if(t.railway)rail.push(line(e.geometry))
  else if(t.highway)(/^(motorway|trunk|primary|secondary)$/.test(t.highway)?roads.major:roads.minor).push(line(e.geometry))
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
 <radialGradient id="lamp" cx="66%" cy="30%" r="75%"><stop offset="0" stop-color="#2a2119"/><stop offset=".55" stop-color="#15130f"/><stop offset="1" stop-color="#08090b"/></radialGradient>
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="1963"/><feColorMatrix values="0 0 0 0 .9  0 0 0 0 .8  0 0 0 0 .6  0 0 0 .06 0"/></filter>
</defs>
<rect width="100%" height="100%" fill="url(#lamp)"/>
<g fill="#1d2a2a" opacity=".55">${parks.map(d=>`<path d="${d}"/>`).join('')}</g>
<g fill="#0d2536" stroke="#2c4a5c" stroke-width="1.2" fill-rule="evenodd">${water.map(d=>`<path d="${d}"/>`).join('')}</g>
<g fill="none" stroke="#1d4258" stroke-width="9" stroke-linecap="round">${rivers.map(d=>`<path d="${d}"/>`).join('')}</g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
 <g stroke="#342c23" stroke-width="1.1">${roads.minor.map(d=>`<path d="${d}"/>`).join('')}</g>
 <g stroke="#6b5638" stroke-width="3.4">${roads.major.map(d=>`<path d="${d}"/>`).join('')}</g>
 <g stroke="#4a4a52" stroke-width="2" stroke-dasharray="7 5">${rail.map(d=>`<path d="${d}"/>`).join('')}</g>
</g>
<rect width="100%" height="100%" filter="url(#grain)"/>
</svg>`
const tmp=join(tmpdir(),'dallas-map')
writeFileSync(tmp+'.svg',svg)
execFileSync('rsvg-convert',['-w',String(W),'-o',tmp+'.png',tmp+'.svg'])
execFileSync('magick',[tmp+'.png','-quality','86','public/art/dallas.jpg'])
console.log('dallas',W+'x'+H,'water',water.length,'rivers',rivers.length,'roads',roads.major.length+roads.minor.length)
