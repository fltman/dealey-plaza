// Builds public/world.js from the original game's data
// (~/Projekt/jfkassassination/data/jfk_game_data.json, copied to
// content/jfk_game_data.json) and the written questions and replies in
// content/world-text.json.   node scripts/build-world.mjs
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'

const source=JSON.parse(readFileSync('content/jfk_game_data.json','utf8'))
const text=existsSync('content/world-text.json')?JSON.parse(readFileSync('content/world-text.json','utf8')):{people:{},facts:{},places:{}}

// The seven places that stand in the Dealey Plaza model, and the answer slot
// (firing point) a place represents, if any.
const model=['dealey_plaza','tsbd','grassy_knoll','triple_underpass','railroad_tower','dal_tex_building','dealey_plaza_periphery']
const answers=['tsbd','grassy_knoll','dal_tex_building','triple_underpass','dealey_plaza_periphery','railroad_tower']
const short={dealey_plaza:'Dealey Plaza',tsbd:'Book Depository',grassy_knoll:'Grassy Knoll',triple_underpass:'Triple Underpass',railroad_tower:'Railroad Tower',
  parkland_hospital:'Parkland',rooming_house:'Rooming House',tippit_scene:'Tippit Scene',texas_theatre:'Texas Theatre',dallas_police_hq:'Police HQ',
  carousel_club:'Carousel Club',western_union:'Western Union',camp_street_544:'544 Camp Street',mexico_city_embassies:'Mexico City',bethesda_naval:'Bethesda',
  love_field:'Love Field',hotel_texas:'Hotel Texas',trade_mart:'Trade Mart',irving_paine_house:'Paine House',ruby_apartment:"Ruby's Apartment",
  oak_cliff_tenth_patton:'Witness Row',dal_tex_building:'Dal-Tex Building',garrison_office:"Garrison's Office",camp_street_office:"Banister's Office",
  marcello_estate:'Churchill Farms',odio_apartment:"Odio's Apartment",dealey_plaza_periphery:'Elm Street',secret_service_detail:'The Limousine',
  midnight_press_conf:'Press Conference'}

// Places whose own key clue is only held by someone inside them also open
// when any clue that mentions them is found.
const mentionOpens={}
const placeIds=Object.keys(source.locations)
const personIds=Object.keys(source.characters)
const factIds=Object.keys(source.clues)
const placeOf=id=>placeIds.indexOf(id)

// Which items in the three answer categories a text touches. Used to give a
// lead the deduction that best matches what it is about.
const keys=[
  [/oswald(?!'s (mother|wife))|lone gunman|patsy/i,/badge man|second (gunman|shooter)|behind the (stockade )?fence|man (at|behind) the fence/i,/marcello|mafia|\bmob\b|organized crime|trafficante|hoffa|giancana/i,/\bcia\b|banister|ferrie|clay shaw|intelligence|anti-castro|exile/i,/castro|havana|kgb|kostikov|soviet embassy|cuban embassy|fair play/i,/secret service|kellerman|greer|follow-up car|landis|bolden|agent/i],
  [/carcano|c2766|6\.5|hidell|klein|curtain rod|blanket/i,/mauser|weitzman|7\.65/i,/ar-15|follow-up car|accidental/i,/rifle case|gun case|mercer/i,/umbrella/i,/pistol|handgun|fireball/i],
  [/sixth.floor|sniper|depository|tsbd|window/i,/fence|knoll|stockade|smoke/i,/dal-tex/i,/underpass|overpass/i,/storm drain|curb|elm street/i,/railroad|rail yard|tower|parking lot|boxcar|tramp/i],
]
const typeCategory={physical_evidence:1,medical_evidence:2,suspect_link:0,suspect_statement:0,suspicion:0,suspicious_behavior:0,connection:0,witness_account:2,escape_route:2}
function tags(...texts){
  const all=texts.join(' ')
  return keys.flatMap((row,k)=>row.flatMap((re,v)=>re.test(all)?[[k,v]]:[]))
}

const duration=f=>{
  if(!existsSync(f))return 0
  try{return Math.round(1000*Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).toString()))}catch{return 0}
}

const places=placeIds.map(id=>{
  const l=source.locations[id]
  const unlock=factIds.filter(f=>source.clues[f].unlocksLocation===id).concat(l.unlockedBy||[]).map(f=>factIds.indexOf(f)).filter(i=>i>=0)
  return {id,name:l.name,short:short[id]||l.name,description:l.description,search:text.places[id]?.search||l.description,
    model:model.includes(id),answer:answers.indexOf(id),start:id==='dealey_plaza',unlock:[...new Set(unlock)],coords:l.coords,
    tags:tags(l.name,l.description,text.places[id]?.search||'')}
})
const female=/^(jean|mary|helen|jacqueline|nellie|marina|ruth|acquilla|julia|sylvia|marguerite|karen|earlene)\b/i
const people=personIds.map(id=>{
  const c=source.characters[id],t=text.people[id]||{}
  return {id,name:c.name,role:c.role,bio:t.bio||c.role,place:placeOf(c.location),voice:t.voice||'self',gender:t.gender||(female.test(c.name)?'f':'m')}
})
// Every clue is asked of one person. Prefer the written holder, then someone
// who is not inside the place the clue opens.
const facts=factIds.map((id,j)=>{
  const c=source.clues[id],t=text.facts[id]
  const holders=personIds.filter(p=>source.characters[p].clues?.[id])
  let holder=t?.person||holders[0]
  // A clue cannot be locked inside the place it opens.
  if(source.characters[holder].location===c.unlocksLocation){
    const other=holders.filter(p=>source.characters[p].location!==c.unlocksLocation)
    if(other.length)holder=other.find(p=>source.characters[p].location==='dealey_plaza')||other[0]
  }
  const own=source.characters[holder].clues[id]
  const written=t&&t.person===holder
  const question=written?t.question:own.triggerCondition
  const reply=written?t.reply:own.knowledge
  // Locations can name several unlocking clues (unlockedBy); each opens it.
  const opensBy=placeIds.filter(p=>(source.locations[p].unlockedBy||[]).includes(id))
  return {id,title:c.title,description:c.description,type:c.type,person:personIds.indexOf(holder),question,reply,
    opens:[...new Set([c.unlocksLocation,...opensBy,...Object.entries(mentionOpens).filter(([,re])=>re.test(c.title+' '+c.description+' '+reply)).map(([p])=>p)].filter(Boolean).map(placeOf))],
    tags:tags(c.title,c.description,reply),cat:typeCategory[c.type]??-1,ms:duration('public/audio/f'+j+'.mp3')}
})
const types=Object.fromEntries(Object.entries(source.clueTypes).map(([k,v])=>[k,v.label]))
Object.assign(types,{suspicious_behavior:'Suspicious Behavior'})

// Every place must be reachable from Dealey Plaza by asking people in places
// that are already open.
const open=new Set(places.flatMap((p,i)=>p.start?[i]:[]))
for(let grew=true;grew;){
  grew=false
  for(const f of facts)if(open.has(people[f.person].place))for(const o of f.opens)if(!open.has(o)){open.add(o);grew=true}
}
const stranded=places.filter((p,i)=>!open.has(i)).map(p=>p.id)
if(stranded.length){console.error('Unreachable places:',stranded.join(', '));process.exitCode=1}

const world={places,people,facts,types}
writeFileSync('public/world.js','// Generated by scripts/build-world.mjs from the original game. Do not edit.\nexport const world='+JSON.stringify(world)+'\n')
const missing=factIds.filter(id=>!text.facts[id]).length
console.log('world.js:',places.length,'places,',people.length,'people,',facts.length,'facts',missing?`(${missing} facts without written Q&A)`:'')
