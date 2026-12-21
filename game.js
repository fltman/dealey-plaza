import {randomInt,randomUUID} from 'node:crypto'
import {names,categories,negatives,suspectStatement,weaponStatement,placeStatement,linkTemplates,clueTypes,chance,world,PLACES,isFact,factOf,placeOfLead} from './public/data.js'
export {PLACES,isFact,factOf,placeOfLead}
const indices=n=>Array.from({length:n},(_,i)=>i)
function shuffle(list){
  const copy=list.slice()
  for(let i=copy.length-1;i>0;i--){
    const j=randomInt(i+1)
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
function statement([k,v]){
  return [suspectStatement,weaponStatement,placeStatement][k][v]
}
const capital=t=>t[0].toUpperCase()+t.slice(1)
function link(kind,a,b){
  const A=statement(a),B=statement(b)
  const lines=linkTemplates[kind]
  const text=lines[randomInt(lines.length)].replace('{A}',A).replace('{B}',B)
  return {kind,options:[a,b],type:clueTypes[kind],text:capital(text)}
}
function leavesAlternatives(clues){
  let count=0
  for(let n=0;n<216;n++){
    const guess=[n%6,Math.floor(n/6)%6,Math.floor(n/36)]
    if(clues.every(c=>{
      if(c.kind==='exclude')return !c.vals.includes(guess[c.k])
      const [a,b]=c.options.map(([k,v])=>guess[k]===v)
      return c.kind==='same'?a===b:c.kind==='implies'?!a||b:!a||!b
    })&&++count>=3)return true
  }
  return false
}
export function makeCase(){
  const orders=indices(3).map(()=>shuffle(indices(6)))
  const solution=orders.map(o=>o[0])
  const clues=[]
  // Six roots and nine dependent eliminations. Every conditional points to
  // an already disprovable statement from a different category.
  const paths=indices(3).map(k=>shuffle(negatives[k]))
  for(const [k,order] of orders.entries()){
    for(const v of order.slice(1,3)){
      const text=paths[k].pop().replace('@',names[k][v])
      clues.push({kind:'exclude',k,vals:[v],type:clueTypes.exclude[k],text})
    }
  }
  for(const layer of [3,4,5]){
    const direction=randomInt(2)+1
    for(const k of indices(3)){
      const other=(k+direction)%3
      const prior=layer===3?1:layer===4?2:3+randomInt(2)
      const a=[k,orders[k][layer]],b=[other,orders[other][prior]]
      if(randomInt(3)===0)clues.push(link('same',...shuffle([a,b])))
      else clues.push(link('implies',a,b))
    }
  }
  // True implications and incompatible reports keep a link from being
  // an automatic exclusion. None of these can contradict the chosen case.
  for(const k of indices(3)){
    const o=(k+1)%3
    if(randomInt(2))clues.push(link('implies',[k,solution[k]],[o,solution[o]]))
    else clues.push(link('conflict',...shuffle([[k,orders[k][1+randomInt(5)]],[o,orders[o][randomInt(6)]]])))
  }
  // Reserve one root in each category for private forensic follow-ups.
  const late=shuffle([clues[0],clues[2],clues[4]])
  const pool=[clues[1],clues[3],clues[5],...clues.slice(6)]
  let early=shuffle(pool)
  if(!leavesAlternatives(early.slice(0,12))){
    // Leave the entire last layer untested. Either the real answer or
    // the final untested candidate in each category still fits.
    return {solution,clues:[...shuffle(clues.slice(0,12)),...shuffle(clues.slice(12))]}
  }
  return {solution,clues:[...early.slice(0,12),...shuffle([...late,...early.slice(12)])]}
}
// A lead is one action in the world: searching place L (L < PLACES) or
// asking about fact L - PLACES, which belongs to one person at one place.
const start=Math.max(0,world.places.findIndex(p=>p.start))
export function newPlayer(name){
  return {token:randomUUID(),id:randomUUID(),name,seen:[],found:{},log:[],searched:[],room:start,failed:false,socket:null}
}
// The case's eighteen deductions are not tied to places. Each new lead hands
// the detective the unseen deduction that best matches what the lead is about:
// items it names first, then its category. Ties keep the designed order.
function leadTags(lead){
  if(!isFact(lead)){
    const p=world.places[lead]
    return {tags:p.answer>=0?[[2,p.answer],...p.tags]:p.tags,cat:2}
  }
  const f=factOf(lead)
  return {tags:f.tags,cat:f.cat}
}
export function pick(g,p,lead){
  const {tags,cat}=leadTags(lead)
  let best=null,top=-1
  g.clues.forEach((c,i)=>{
    if(p.seen.includes(i))return
    const score=linksOf(c).reduce((s,[k,v])=>s+(tags.some(([a,b])=>a===k&&b===v)?4:k===cat?1:0),0)
    if(score>top){top=score;best=i}
  })
  return best
}
// Functions stay with the host. A phone gets only the current card,
// legal choices and its own tips. There is no client-side random draw.
const incidentDeck=[]
function incident(id,_title,_detail,allow=null,hint=null){
  const card=chance.find(c=>c.id===id)
  incidentDeck.push({id,title:card.title,detail:card.detail,allow,hint})
}
const linksOf=c=>c?.options??(c?[[c.k,c.vals[0]]]:[])
const mentions=(c,k)=>linksOf(c).some(([group])=>group===k)
const linkedName=([k,v])=>names[k][v]
const nearFile=(c,p,g)=>linksOf(c).some(([k,v])=>p.seen.some(i=>linksOf(g.clues[i]).some(([a,b])=>a===k&&b===v)))
const flag=test=>(i,c,p,g)=>c&&test(i,c,p,g)?'◆ Priority':null
const placeId=lead=>world.places[placeOfLead(lead)].id
const at=(...ids)=>lead=>ids.includes(placeId(lead))
const role=re=>lead=>isFact(lead)&&re.test(world.people[factOf(lead).person].role)
const factType=(...types)=>lead=>isFact(lead)&&types.includes(factOf(lead).type)

// Dispatches that change where the detectives can go.
incident('blackout','','',lead=>!isFact(lead))
incident('press','','',isFact)
incident('cordon','','',lead=>!at('dealey_plaza','tsbd')(lead))
incident('model','','',lead=>world.places[placeOfLead(lead)].model)
incident('taxi','','',lead=>!world.places[placeOfLead(lead)].model)
incident('witnesses','','',role(/witness|bystander|photograph|eyewitness/i))
incident('police','','',role(/police|officer|sheriff|deputy|agent|district attorney|captain|chief/i))
incident('reporters','','',role(/wife|mother|first lady/i))
incident('escape','','',at('rooming_house','tippit_scene','oak_cliff_tenth_patton','texas_theatre'))
incident('origin','','',at('tsbd','grassy_knoll','dal_tex_building'))
incident('corner','','',at('dealey_plaza','dealey_plaza_periphery','triple_underpass'))
incident('weapons','','',factType('physical_evidence','medical_evidence'))
incident('conspiracy','','',factType('connection','deduction'))
incident('suspects','','',factType('suspect_link','suspect_statement','suspicion','suspicious_behavior'))
incident('failures','','',factType('investigation_failure','contradiction'))
incident('timeline','','',factType('witness_account','escape_route','foreshadowing','prelude'))
incident('aftermath','','',lead=>factType('aftermath')(lead)||at('parkland_hospital','secret_service_detail','love_field','bethesda_naval')(lead))
incident('searches','','',lead=>!isFact(lead)&&world.places[lead].answer>=0)
incident('north','','',at('irving_paine_house','hotel_texas','camp_street_544','camp_street_office','garrison_office','marcello_estate','mexico_city_embassies','bethesda_naval'))
incident('unasked','','',lead=>isFact(lead)&&world.people[factOf(lead).person].place!==start)

// Private previews. A hint names the subject of the deduction a lead would
// give you now, never the solution.
incident('index','','',null,(i,c)=>c?.type)
incident('wire','','',null,(i,c)=>c&&linkedName(linksOf(c)[0]))
incident('margin','','',null,(i,c)=>c?.options?linkedName(c.options[1]):null)
incident('portraits','','',null,(i,c)=>linksOf(c).filter(([k])=>k===0).map(linkedName).join(''))
incident('inventory','','',null,(i,c)=>linksOf(c).filter(([k])=>k===1).map(linkedName).join(''))
incident('map','','',null,(i,c)=>linksOf(c).filter(([k])=>k===2).map(linkedName).join(''))
incident('alibi','','',null,flag((i,c)=>c.kind==='exclude'))
incident('twins','','',null,flag((i,c)=>c.kind==='same'))
incident('dispute','','',null,flag((i,c)=>c.kind==='conflict'))
incident('conditions','','',null,flag((i,c)=>c.kind==='implies'))
incident('thread','','',null,flag((i,c,p,g)=>nearFile(c,p,g)))
incident('fresh','','',null,flag((i,c,p,g)=>!nearFile(c,p,g)))
incident('file','','',null,(i,c)=>linksOf(c).map(([k])=>categories[k]).join(' + '))
incident('kinds','','',null,(i)=>isFact(i)?world.types[factOf(i).type]:null)

// A change of procedure can both restrict a search and help choose it.
incident('inspector','','',(i,c)=>mentions(c,0),(i,c)=>c?.type)
incident('examiner','','',(i,c)=>mentions(c,1),(i,c)=>c?.type)
incident('survey','','',(i,c)=>mentions(c,2),(i,c)=>c?.type)
incident('chain','','',(i,c)=>!!c?.options,(i,c)=>c&&linkedName(linksOf(c)[0]))

export function newLap(g,roll=randomInt){
  g.lap++
  g.chance=null
  if(g.chances===false||g.lap-g.lastDraw<=2||roll(5)!==0)return
  if(!g.deck.length)g.deck=shuffle(incidentDeck)
  const {id,title,detail}=g.deck.pop()
  g.chance={id,title,detail}
  g.lastDraw=g.lap
}
function openLeads(g,p){
  const searches=g.unlocked.filter(i=>!p.searched.includes(i))
  const asks=world.facts.map((f,j)=>j).filter(j=>!g.asked.includes(j)&&g.unlocked.includes(world.people[world.facts[j].person].place)).map(j=>j+PLACES)
  return [...searches,...asks]
}
function choices(g,p){
  const all=openLeads(g,p)
  const rule=g.chance&&incidentDeck.find(c=>c.id===g.chance.id)
  const preview=lead=>{const i=pick(g,p,lead);return i==null?null:g.clues[i]}
  const allowed=rule?.allow?all.filter(lead=>rule.allow(lead,preview(lead),p,g)):all
  const available=allowed.length?allowed:all
  const tips={}
  if(rule?.hint)for(const lead of available){
    const tip=rule.hint(lead,preview(lead),p,g)
    if(tip)tips[lead]=tip
  }
  return {available,tips,exempt:!allowed.length&&all.length>0,restricted:!!rule?.allow&&allowed.length>0}
}
export function reset(game){
  Object.assign(game,makeCase(),{result:null,phase:game.code?'lobby':'play',winner:null,round:randomUUID()})
  game.turn=null
  game.ply=0
  game.chance=null
  game.lap=1
  game.deck??=[]
  game.lastDraw=-2
  game.acted=false
  game.leadUntil=null
  game.unlocked=world.places.flatMap((p,i)=>p.start?[i]:[])
  game.asked=[]
  game.last=null
  for(const p of game.players) Object.assign(p,{seen:[],found:{},log:[],searched:[],room:start,failed:false})
}
function check(condition,reason){if(!condition) throw new Error(reason)}
// Seat order is authoritative. The turn number rejects delayed taps even
// when the same detective becomes active again.
export function advanceTurn(g,now=Date.now()){
  g.acted=false
  g.leadUntil=null
  if(g.phase!=='play'){g.turn=null;g.chance=null;return}
  const start=g.players.findIndex(x=>x.id===g.turn)
  for(let offset=1;offset<=g.players.length;offset++){
    const next=g.players[(start+offset)%g.players.length]
    if(next.failed||(!next.socket&&next.last!=null&&now-next.last>=60000))continue
    if(start+offset>=g.players.length)newLap(g)
    g.turn=next.id
    g.ply++
    return
  }
}
// Both hosts use the same presentation clock. Only the server can release a
// completed lead, even if the detective's phone goes to sleep mid-interview.
export function finishLead(g,now=Date.now()){
  if(g.leadUntil==null||now<g.leadUntil||g.pending||g.phase!=='play')return false
  advanceTurn(g,now)
  return true
}
export function move(g,p,m,now=Date.now()){
  const host=g.players[0]===p
  if(m.action==='start'){
    // The TV table can be played alone; a web room is for several detectives.
    const min=g.minPlayers??2
    check(host&&g.phase==='lobby'&&g.players.filter(x=>x.socket).length>=min,min>1?'Wait for at least two detectives.':'Waiting for detectives.')
    g.players=g.players.filter(x=>x.socket)
    g.phase='play'
    advanceTurn(g,now)
    return
  }
  if(m.action==='again'){
    check(host&&g.phase==='end','Only the host can open the next case.')
    g.number++
    reset(g)
    return
  }
  check(g.phase==='play'&&!p.failed,'This investigation is closed.')
  if(g.turn){
    check(p.id===g.turn,'Wait for your turn.')
    check(m.round===g.round&&m.ply===g.ply,'The turn has changed. Check the board.')
    check(!g.acted,'Please wait for the next turn.')
  }
  if(m.action==='lead'){
    const lead=m.lead
    check(Number.isInteger(lead)&&openLeads(g,p).includes(lead),'That lead is already followed or not open yet.')
    if(g.chance)check(choices(g,p).available.includes(lead),g.chance.detail)
    const clue=pick(g,p,lead)
    const give=(player,c)=>{
      if(c!=null&&!player.seen.includes(c)){player.seen.push(c);player.found[c]=lead}else c=null
      player.log.push({lead,clue:c})
    }
    p.room=placeOfLead(lead)
    if(!isFact(lead)){
      p.searched.push(lead)
      give(p,clue)
    }else{
      // Testimony is heard at the table. Include sleeping phones and
      // eliminated detectives, so their files also match after reconnect.
      const j=lead-PLACES
      g.asked.push(j)
      for(const o of world.facts[j].opens)if(o>=0&&!g.unlocked.includes(o))g.unlocked.push(o)
      give(p,clue)
      for(const player of g.players)if(player!==p)give(player,clue)
    }
    g.last={lead,by:p.id,clue}
  }else if(m.action==='accuse'){
    check(Array.isArray(m.guess)&&m.guess.length===3&&m.guess.every(v=>Number.isInteger(v)&&v>=0&&v<6),'Complete your accusation.')
    if(g.narrate){
      g.pending={player:p,guess:m.guess.slice(),until:now+12000}
      g.acted=true
      return
    }
    if(m.guess.every((v,i)=>v===g.solution[i])){
      g.winner=p.id
      g.result={name:p.name,count:p.seen.length}
      g.phase='end'
    }else{
      p.failed=true
      if(g.players.every(x=>x.failed))g.phase='end'
    }
  }else throw new Error('Unknown action.')
  if(g.turn){
    if(m.action==='lead'){
      g.acted=true
      // Allow for the TV poll and the recorded reply.
      g.leadUntil=now+(isFact(m.lead)?Math.max(6600,(factOf(m.lead).ms||0)+1600):3200)
    }else advanceTurn(g,now)
  }
}
export function view(g,p){
  const {available,exempt,tips,restricted}=choices(g,p)
  return {
    lap:g.lap,chance:g.phase==='play'?g.chance:null,available,exempt,restricted,tips,
    code:g.code,phase:g.phase,number:g.number,round:g.round,winner:g.winner,result:g.result,id:p.id,
    players:g.players.map(x=>({id:x.id,name:x.name,count:x.seen.length,room:x.room,failed:x.failed,online:!!x.socket})),
    solution:g.phase==='end'?g.solution:undefined,turn:g.turn,ply:g.ply,acted:g.acted,
    unlocked:g.unlocked.slice(),asked:g.asked.slice(),searched:p.searched.slice(),log:p.log.slice(),
    clues:p.seen.map(index=>({index,lead:p.found[index],...g.clues[index]})),
  }
}

// Same-device games expose only the current detective's view between handoffs.
export function localTable(size=1,number=1,chances=true){
  const players=indices(size).map(i=>({...newPlayer('Detective '+(i+1)),socket:true}))
  const game={players,number,chances,code:size>1?'LOCAL':''}
  let seat=0,used=false
  function begin(){
    seat=0;used=false
    reset(game)
    game.phase='play'
  }
  begin()
  return {
    get used(){return used},
    view(){return view(game,players[seat])},
    submit(action,extra={}){
      if(action==='again'){
        check(game.phase==='end','Finish this case first.')
        game.number++;begin()
      }else{
        check(!used,'Pass to the next detective first.')
        move(game,players[seat],{action,...extra})
        if(action==='lead'&&size>1)used=true
      }
      return this.view()
    },
    pass(){
      check(game.phase==='play'&&size>1,'No turn to pass.')
      do{seat=(seat+1)%size;if(seat===0)newLap(game)}while(players[seat].failed)
      used=false
      return players[seat].name
    }
  }
}
