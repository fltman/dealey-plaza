import {allowedLeads,cast,names,categories,brief,disclaimer,evidenceCard,evidenceSummary,cardGrid,cardGuide,openWall,sourceName,verdictLine,epilogue,weaponInfo,world,PLACES,isFact,factOf,personOf,placeOfLead,mapPoint,mapBounds} from './data.js'
import {startScene} from './scene.js'
import {music,cue,toggle,isOn,silence,readCharge} from './sound.js'

const $=q=>document.querySelector(q), panel=$('#panel'),offline=location.protocol==='file:'
const paths={
 people:'M15 20v-1a6 6 0 0 0-12 0v1M9 10a3.6 3.6 0 1 0 0-7.2A3.6 3.6 0 0 0 9 10M15 4a3.4 3.4 0 0 1 0 6.5M17 13a5 5 0 0 1 4 5v2',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 5v7l4 2',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2c-2 1.5-2 2-2 3M12 17v.3',
 reset:'M20 6v5h-5M20 11a8 8 0 1 0-1.6 6M4 13v5h5',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 book:'M4 4c0-1 .6-2 2-2h13v17H6a2 2 0 0 0 0 4h13M4 4v17M7 2v17M10 6h6M10 9h4M18 19v4',
 print:'M3 9C5 0 18-1 21 9M2.5 13C5 3 16 2 18 10c1 4 0 8-1 10M5 17C5 6 15 5 15 12c.5 4 0 6-1.6 10M7 20c1.6-4 0-9 4.2-9M11.5 14c.1 3-.7 6-1.5 8M21 12v4',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5',
 map:'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14'
}
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
const updateAudio=()=>{$('#audio').innerHTML=icon(isOn()?'sound':'mute');$('#audio').title=isOn()?'Mute sound':'Enable sound'}
updateAudio()
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const photo=(i,sheet='')=>'<div class="photo '+sheet+'" style="--x:'+i%3*50+'%;--y:'+Math.floor(i/3)*100+'%"></div>'
const art=path=>'art/'+path
const picture=(kind,id,cls='')=>'<img class="pic '+cls+'" src="'+art(kind+'/'+id+'.jpg')+'" alt="" loading="lazy">'
const people=world.people,places=world.places
const mapRatio=((mapBounds.east-mapBounds.west)*Math.PI/180/(Math.log(Math.tan(Math.PI/4+mapBounds.north*Math.PI/360))-Math.log(Math.tan(Math.PI/4+mapBounds.south*Math.PI/360)))).toFixed(3)
let here=places.findIndex(p=>p.start),folded=''
let scene
try{scene=startScene(i=>place(i))}
catch(error){
 console.error(error)
 $('#rooms').className='fallback'
 $('#rooms').innerHTML=places.map((p,i)=>'<button class="secondary" data-do="place" data-i="'+i+'">'+p.short+'</button>').join('')
 scene={update(){},reset(){},focus(){},zoom(){}}
 $('#camera').hidden=true
}
let state,me,socket,mode='',card,marks,lan='',toastTimer,table,passUsed=false
const canAct=()=>!me.failed&&!passUsed&&(!state.turn||state.turn===state.id&&!state.acted)
const whose=()=>state.players.find(p=>p.id===state.turn)?.name
const pass=()=>state?.code==='LOCAL'&&offline
const code=()=>String(state?.number||1).padStart(3,'0')
const host=()=>state?.players[0].id===state.id
const button=(action,label,cls='primary',attrs='')=>'<button class="'+cls+'" data-do="'+action+'" '+attrs+'>'+label+'</button>'
// The clock starts when the shots are fired, 12:30 PM, and moves 12 minutes per deduction.
const clock=n=>{const t=12*60+30+Math.min(n,18)*12,h=Math.floor(t/60)%24;return ((h+11)%12+1)+':'+String(t%60).padStart(2,'0')+(h<12?' AM':' PM')}
function notice(text){
 if(panel.open){$('.error').textContent=text;return}
 $('#toast').textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3200)
}
function show(id,heading,sub,content,cls='',lock=false){
 mode=id
 panel.className=cls
 panel.innerHTML=(lock?'':'<button class="close" aria-label="Close" data-do="close">×</button>')+'<div class="eyebrow">'+sub+'</div><h1 id="heading">'+heading+'</h1>'+content+'<p class="error"></p>'
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function dismiss(){
 if(pass()&&passUsed)return next()
 close()
}
function close(){
 if(['place','person'].includes(mode))scene.reset()
 if(mode==='person'||mode==='help')silence()
 delete panel.dataset.person
 mode='';panel.close()
}
panel.oncancel=e=>{e.preventDefault();if($('.close'))dismiss()}
panel.onclick=e=>{
 if(e.target!==panel||!$('.close'))return
 const b=panel.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()
}
const save=()=>sessionStorage.setItem('marks-'+state.round+me.id,JSON.stringify(marks))
function load(next){
 const before=state,oldMe=me
 const changed=next.round!==before?.round||next.id!==before?.id
 if(changed)close()
 state=next;me=state.players.find(p=>p.id===state.id)
 if(changed&&state.code&&!offline)localStorage.setItem('detective',me.name)
 if(changed)marks=JSON.parse(sessionStorage.getItem('marks-'+state.round+me.id)||'null')||names.map(row=>row.map(()=>0))
 card=evidenceCard(state.clues,marks)
 const taken=passUsed||state.acted&&state.turn===state.id
 if(!changed&&before.ply!==state.ply&&(mode==='accuse'||panel.querySelector('[data-do="lead"]')))close()
 $('#chance').hidden=!state.chance
 if(state.chance){
   const allowed=allowedLeads(state),id=state.lap+':'+state.chance.id
   $('#chance').classList.toggle('folded',folded===id)
   $('#chance').innerHTML='<button class="fold" data-do="fold" aria-label="Fold the event">'+(folded===id?'+':'–')+'</button><small>◆ Chance · Round '+state.lap+'</small><strong>'+state.chance.title+'</strong><p>'+state.chance.detail+(state.exempt?' Choose freely if no lead matches.':'')+'</p>'+
     (allowed.length?'<div class="allowed"><small>Allowed leads · '+allowed.length+'</small>'+allowed.slice(0,6).map(a=>'<button data-do="'+a.kind+'" data-i="'+a.index+'"><strong>'+esc(a.label)+'</strong><span>'+esc(a.detail)+'</span></button>').join('')+(allowed.length>6?'<small>+ '+(allowed.length-6)+' more</small>':'')+'</div>':'')
   if(before?.lap!==state.lap)cue('paper')
 }
 const n=me.count
 $('#time').textContent=clock(n)
 $('#case').textContent='Case No. '+code()
 $('#count').textContent=n+' / 18 clues'
 $('#multi span').textContent=pass()?me.name:state.code?'Room '+state.code:'Multiplayer'
 $('#hint span').textContent=state.phase==='end'?'Case closed · View the verdict':me.failed?'Out of the race · Spectating':taken?'Next turn starts automatically':state.turn&&state.turn!==state.id?whose()+'’s turn':n===18?'It’s '+clock(18)+'. Make your accusation':n===0?'Interview someone in Dealey Plaza or search the plaza':'Search a place or interview someone there'
 $('#accuse span').textContent=state.phase==='end'?'Verdict':'Accuse'
 $('#endTurn').hidden=state.phase!=='play'||!pass()||taken
 $('#accuse').disabled=state.phase==='play'&&!canAct()
 if($('#wallturn'))$('#wallturn').textContent=state.turn?whose()+'’s turn':''
 $('#rivals').innerHTML=state.code&&state.phase==='play'?state.players.map((p,i)=>'<button data-do="multi" class="'+(p.id===state.turn?'current':'')+'" style="--c:'+['#e9b869','#68bdd5','#e56464','#78a882','#be93ec','#ddd'][i]+'">'+esc(p.name)+(p.id===state.id?' (you)':'')+' · '+(p.failed?'Out':p.online?p.count+'/ 18':'Away')+'</button>').join(''):''
 if(changed)here=me.room
 tray()
 if($('#rooms.fallback'))document.querySelectorAll('#rooms button').forEach((b,i)=>b.hidden=!state.unlocked.includes(i))
 for(const i of state.unlocked)if(before&&!changed&&!before.unlocked.includes(i))setTimeout(()=>notice('New place open · '+places[i].name),2600)
 scene.update(state)
 if(state.phase==='lobby'){lobby();return}
 if(state.phase==='end'&&(changed||before.phase!=='end')){close();verdict();return}
 if(before?.phase==='lobby'){close();cue('intro',true)}
 if(state.phase==='end'&&mode==='verdict'){verdict();return}
 if(!changed&&me.failed&&!oldMe.failed){
  close()
  show('failed','Wrong conclusion','Out of the race','<p>Your accusation was wrong. The remaining detectives can still solve the case.</p>'+button(pass()?'next':'close',pass()?'Pass the case':'Spectate'),' ',pass())
 }else if(!changed&&state.log.length>before.log.length){
   const entry=state.log.at(-1)
   if(panel.open&&mode==='wall')panel.refreshWall(state,card)
   else if(panel.open&&mode==='book')journal()
   else if(!state.turn||state.turn===state.id){
     if(isFact(entry.lead))cue('f'+(entry.lead-PLACES),true)
     else cue('bell')
     result(entry)
   }else notice('Shared interview · '+sourceName(entry.lead)+(entry.clue!=null?' · new deduction on the wall':''))
 }else if(mode==='players')players()
 else if(mode==='place'&&panel.open)place(here,true)
 else if(mode==='person'&&panel.open&&panel.dataset.person)person(Number(panel.dataset.person),true)
}
function submit(action,extra={}){
 if(!offline){
  if(socket?.readyState!==1){notice('Reconnecting to Dealey Plaza…');return}
  socket.send(JSON.stringify({action,round:state?.round,ply:state?.ply,...extra}));return
 }
 try{
  const fresh=action==='solo'||action==='local'
  if(fresh)table=localGame.localTable(extra.size,extra.number)
  const snapshot=fresh?table.view():table.submit(action,extra)
  passUsed=table.used
  load(snapshot)
 }catch(e){console.error(e);notice(e.message)}
}
let invite=new URL(location.href).searchParams.get('join')?.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5)
function connect(){
 const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/play')
 socket=ws
 ws.onopen=()=>sessionStorage.ticket?submit('resume',{token:sessionStorage.ticket}):submit('solo')
 ws.onmessage=e=>{
  const msg=JSON.parse(e.data)
  if(msg.token){sessionStorage.ticket=msg.token;lan=msg.address}
  if(msg.expired){delete sessionStorage.ticket;submit('solo');notice('Session expired. A new case is open.')}
  if(msg.error)notice(msg.error)
  if(msg.state){
   const first=!state
   load(msg.state)
   if(first&&invite&&invite!==state.code&&!state.code)multi()
  }
 }
 ws.onclose=e=>{
  if(e.code===4001){delete sessionStorage.ticket;notice('This case is active in another tab. Reload to play separately.');return}
  notice('Reconnecting to Dealey Plaza…');setTimeout(connect,1800)
 }
}
// The portraits along the bottom: everyone at the place you are looking at.
function tray(){
 if(!state)return
 const at=people.map((p,j)=>[p,j]).filter(([p])=>p.place===here)
 const open=j=>world.facts.some((f,k)=>f.person===j&&!state.asked.includes(k))
 $('#cast').innerHTML='<button class="where" data-do="place" data-i="'+here+'" aria-label="Show '+places[here].name+'">'+picture('places',places[here].id)+'<span>'+places[here].short+'</span></button>'+
  at.map(([p,j])=>'<button data-do="person" data-i="'+j+'" class="'+(open(j)?'':'done')+'" aria-label="'+(p.voice==='akt'?'Case file on ':'Interview ')+esc(p.name)+'">'+picture('people',p.id)+'<span>'+esc(p.name.split(' ').at(-1))+'</span></button>').join('')
}
const lastClue=lead=>{const e=state.log.find(e=>e.lead===lead);return e?.clue!=null?state.clues.find(c=>c.index===e.clue):null}
function deduction(c){
 return c?'<div class="note"><small>Deduction for the case · '+c.type+'</small><p>'+c.text+'</p></div>':'<p class="fine">No new deduction for the case, but the report stays in the case file.</p>'
}
function factCard(j){
 const f=world.facts[j]
 return '<div class="fact">'+picture('clues',f.id)+'<div><small>'+(world.types[f.type]||f.type)+'</small><strong>'+f.title+'</strong><p>'+f.description+'</p></div></div>'
}
const tip=lead=>state.tips?.[lead]?' · '+state.tips[lead]:''
const blocked=lead=>state.chance&&!state.available.includes(lead)
function place(i,refresh=false){
 if(!state||state.phase==='lobby')return
 if(state.phase==='end')return verdict()
 if(!state.unlocked.includes(i))return notice('This place is not open yet.')
 music()
 here=i;tray()
 const p=places[i],searched=state.searched.includes(i)
 if(!refresh){scene.focus(i);cue('door')}
 const at=people.map((q,j)=>[q,j]).filter(([q])=>q.place===i)
 const left=j=>world.facts.filter((f,k)=>f.person===j&&!state.asked.includes(k)).length
 const search=searched?'<h2>Your search</h2><p>'+p.search+'</p>'+deduction(lastClue(i)):
   me.failed?'':!canAct()?'<p class="fine">'+(passUsed||state.turn===state.id?'Next turn starts automatically.':'Wait for your turn.')+'</p>':
   blocked(i)?'<p class="fine">'+state.chance.detail+'</p>':'<p class="fine">Private · One action'+tip(i)+'</p>'+button('lead','Search this place','primary','data-i="'+i+'"')
 const list=at.length?'<h2>People here</h2><div class="people">'+at.map(([q,j])=>'<button data-do="person" data-i="'+j+'">'+picture('people',q.id)+'<span><strong>'+esc(q.name)+'</strong><small>'+esc(q.role)+'</small><small>'+(left(j)?left(j)+' '+(left(j)>1?'questions':'question')+' left':'Nothing more to say')+'</small></span></button>').join('')+'</div>':''
 show('place',p.name,(p.model?'Dealey Plaza':'Dallas')+' · Place',
  '<div class="lead">'+picture('places',p.id)+'<p>'+p.description+'</p></div>'+search+list,p.model?'side':'')
}
function person(j,refresh=false){
 if(!state||state.phase==='lobby')return
 if(state.phase==='end')return verdict()
 music()
 const q=people[j],facts=world.facts.map((f,k)=>[f,k]).filter(([f])=>f.person===j)
 const asked=facts.filter(([,k])=>state.asked.includes(k)),open=facts.filter(([,k])=>!state.asked.includes(k))
 const record=q.voice==='akt'
 const said=asked.map(([f,k])=>'<div class="said"><strong>'+f.question+'</strong><p>'+(record?'':'“')+f.reply+(record?'':'”')+'</p></div>').join('')
 const can=canAct()
 const ask=!open.length?'<p class="fine">'+(record?'The case file has nothing more.':'Nothing more to tell.')+'</p>':
  me.failed?'':!can?'<p class="fine">'+(passUsed||state.turn===state.id?'Next turn starts automatically.':'Wait for your turn.')+'</p>':
  '<h2>'+(record?'Look it up in the case file':'Ask')+'</h2><div class="questions">'+open.map(([f,k])=>{const lead=k+PLACES;return '<button data-do="lead" data-i="'+lead+'" '+(blocked(lead)?'disabled':'')+'>'+f.question+'<small>Shared with everyone'+tip(lead)+'</small></button>'}).join('')+'</div>'
 show('person',esc(q.name),esc(q.role)+(record?' · From the case file':'')+' · '+places[q.place].short,
  '<div class="lead">'+picture('people',q.id)+'<p>'+esc(q.bio)+'</p></div>'+said+ask)
 panel.dataset.person=j
}
function result(entry){
 const lead=entry.lead,c=entry.clue!=null?state.clues.find(x=>x.index===entry.clue):null
 const tail='<div class="row">'+button('close','Continue','secondary')+button('book','Casebook')+'</div>'
 if(!isFact(lead)){
   const p=places[lead]
   return show('place',p.name,'Place search · Private','<div class="lead">'+picture('places',p.id)+'<p>'+p.search+'</p></div>'+deduction(c)+tail,p.model?'side':'')
 }
 const f=factOf(lead),q=personOf(lead),record=q.voice==='akt'
 const opened=f.opens.filter(o=>o>=0).map(o=>places[o].name)
 show('person',esc(q.name),esc(q.role)+(record?' · From the case file':' · Interview'),'<div class="lead">'+picture('people',q.id)+'<div><strong>'+f.question+'</strong><p>'+(record?'':'“')+f.reply+(record?'':'”')+'</p></div></div>'+factCard(lead-PLACES)+deduction(c)+(opened.length?'<p class="fine">The lead goes on · '+opened.join(', ')+'</p>':'')+tail)
}
// The Dallas map. The places in the 3D scene share one pin. A place beyond the
// map (Fort Worth, New Orleans, Mexico City, Bethesda…) is pinned just inside
// the nearest edge, with an arrow pointing the way.
const compass={n:['↑',0],ne:['↗',45],e:['→',90],se:['↘',135],s:['↓',180],sw:['↙',225],w:['←',270],nw:['↖',315]}
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
function dallasMap(){
 if(!state)return
 cue('paper')
 const occupied=i=>state.players.some(x=>x.room===i&&!x.failed)
 const pin=(cls,attrs,label,[x,y],turn)=>'<button class="pin '+cls+'" style="left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'%'+(turn==null?'':';--turn:'+turn+'deg')+'" '+attrs+'><i></i><span>'+label+'</span></button>'
 const attrs=(p,i)=>state.unlocked.includes(i)?'data-do="place" data-i="'+i+'" aria-label="'+p.name+'"':'disabled aria-label="Unknown place"'
 const plaza=places.map((p,i)=>i).filter(i=>places[i].model)
 const centre=mapPoint(places[plaza[0]].coords)
 const pins=[pin('plaza'+(plaza.some(occupied)?' here':''),'data-do="city" aria-label="Back to Dealey Plaza"','Dealey Plaza',centre)]
 const far=[]
 places.forEach((p,i)=>{
   if(p.model)return
   const open=state.unlocked.includes(i)
   let [x,y]=mapPoint(p.coords)
   const side=(y<0?'n':y>100?'s':'')+(x<0?'w':x>100?'e':'')
   if(!side)return pins.push(pin((open?'':'locked')+(occupied(i)?' here':''),attrs(p,i),open?p.short:'?',[x,y]))
   // Edge pins stay clear of the corners; corner pins sit in the corner.
   if(side.length===2){x=x<0?3:97;y=y<0?3:97}
   else if(side==='n'||side==='s'){y=side==='n'?3:97;x=clamp(x,10,90)}
   else{x=side==='w'?3:97;y=clamp(y,12,88)}
   far.push({p,i,side,x,y})
 })
 // Spread the pins that share an edge so their labels do not overlap.
 for(const edge of ['n','s','w','e']){
   const upright=edge==='w'||edge==='e',axis=upright?'y':'x',gap=upright?9:20,lo=upright?12:3,hi=upright?88:97
   const row=far.filter(f=>upright?f.side===edge:f.side[0]===edge).sort((a,b)=>a[axis]-b[axis])
   for(let k=1;k<row.length;k++)row[k][axis]=Math.max(row[k][axis],row[k-1][axis]+gap)
   if(row.length)row.at(-1)[axis]=Math.min(row.at(-1)[axis],hi)
   for(let k=row.length-2;k>=0;k--)row[k][axis]=Math.min(row[k][axis],row[k+1][axis]-gap)
   for(const f of row)f[axis]=Math.max(f[axis],lo)
 }
 for(const {p,i,side,x,y} of far){
   const open=state.unlocked.includes(i),[arrow,turn]=compass[side]
   const label=!open?'?':side.includes('e')?p.short+' '+arrow:arrow+' '+p.short
   pins.push(pin((open?'':'locked')+' far '+side+(occupied(i)?' here':''),attrs(p,i),label,[x,y],turn))
 }
 show('map','Dallas','Friday, November 22, 1963','<div class="dallas" style="--map-ratio:'+mapRatio+'"><img src="'+art('dallas.jpg')+'" alt="">'+pins.join('')+'<span class="map-credit">Map data © OpenStreetMap contributors</span></div><p class="fine">Unlocked places are lit. New places open when interviews lead there. Places outside Dallas sit at the edge of the map, pointing the way.</p>','wide')
}
function journal(source){
 close();cue('paper')
 card=evidenceCard(state.clues,marks)
 const grid=cardGrid(card,(op,text,cls,attrs,i)=>button(op,text,cls,attrs+' data-i="'+i+'"'))
 const from=source==null?[]:card.sources[Math.floor(source/6)][source%6]
 const log=state.log.slice().reverse().map(e=>{
   const c=e.clue!=null?state.clues.find(x=>x.index===e.clue):null
   const what=isFact(e.lead)?'<p><em>'+factOf(e.lead).question+'</em> “'+factOf(e.lead).reply+'”</p>':'<p>'+places[e.lead].search+'</p>'
   return '<div class="note'+(c&&from.includes(c.index)?' linked':'')+'"><small>'+sourceName(e.lead)+(isFact(e.lead)?' · Shared':' · Private')+'</small>'+what+(c?'<p>'+c.text+'</p><strong class="deduction">'+evidenceSummary(c)+'</strong>':'')+'</div>'
 }).join('')
 show('book','Casebook','Private · Case '+code(),'<p class="fine">'+cardGuide+'</p><div class="grid">'+grid+'</div><small>Deductions · '+me.count+' / 18 &nbsp; ◆ &nbsp; Reports in the case file · '+state.log.length+' / '+(world.facts.length+places.length)+'</small><div id="log">'+(log||'<p class="fine">Search a place or interview someone to collect evidence.</p>')+'</div><div class="row">'+button('wall','Evidence wall','secondary')+button('accuse','Accuse','primary red',canAct()?'':'disabled')+'</div>','wide')
 $('#log .linked')?.scrollIntoView({block:'nearest'})
}
function accusation(){
 if(state.phase==='end')return verdict()
 if(me.failed)return players()
 if(!canAct())return notice('Make an accusation at the start of your turn.')
 const selects=names.map((group,k)=>'<label>'+categories[k]+'<select id="guess'+k+'"><option value="">Choose '+['a shooter','a weapon','a firing position'][k]+'</option>'+group.map((name,i)=>'<option value="'+i+'" '+(card.facts[k][i]===1?'disabled':card.marks[k][i]===2?'selected':'')+'>'+name+'</option>').join('')+'</select></label>').join('')
 show('accuse','Make an accusation','Final decision','<p>You have one accusation. A mistake ends your investigation.</p>'+selects+button('confirm','Seal accusation','primary red')+button('book','Review casebook','secondary'))
}
function verdict(){
 const [a,b,c]=state.solution,w=state.result
 const title=w?(state.code?esc(w.name)+' solved it':'Case solved'):'Case unsolved'
 show('verdict',title,'Case '+code()+' · Closed','<div class="lead">'+photo(a,'suspect')+'<p><strong>'+verdictLine(a,b,c)+'</strong></p></div><p>'+weaponInfo[b]+'</p><p class="fine">'+(w?'Solved with '+w.count+' of 18 clues.':'The shooter slipped away into the Dallas afternoon.')+'</p><h2>In reality</h2><p>'+epilogue[a]+'</p><p class="fine">'+disclaimer+'</p>'+((host()||pass())?button('again','Next case'):'<p>Waiting for the host to open a new case.</p>')+(state.code?button('solo','Leave for solo play','secondary'):''),'wide')
}
function multi(){
 if(state.phase==='end'&&state.code)return verdict()
 if(state.code)return state.phase==='lobby'?lobby():players()
 const loss=me.count?'<p class="fine">Starting a game closes this solo case.</p>':''
 if(offline)return show('multi','Multiplayer','2–6 detectives','<p>Pass this device around. Each detective gets one lead per turn and a private casebook.</p><label>Detectives<select id="size">'+[2,3,4,5,6].map(n=>'<option>'+n+'</option>').join('')+'</select></label>'+button('local','Start pass & play')+'<h2>Across devices</h2><p class="fine">Open Play Multiplayer.command in the game folder, then host a room and share the invite link on your network.</p>'+loss)
 show('multi','Multiplayer','2–6 detectives','<p>Take turns. Search one place privately, interview someone for everyone or accuse. The turn passes automatically.</p><label>Detective name<input id="name" maxlength="18" placeholder="Your name" value="'+esc(localStorage.detective||'')+'"></label>'+button('host','Host a room')+'<label>Room code<input id="join" maxlength="5" placeholder="ABCDE" style="text-transform:uppercase" value="'+esc(invite||'')+'"></label>'+button('join','Join room','secondary')+loss)
}
function lineup(){
 return state.players.map((p,i)=>'<div class="person'+(state.phase==='play'&&p.id===state.turn?' current':'')+'"><strong>' +esc(p.name)+(p.id===state.id?' (you)':'')+'</strong><small>'+(!p.online?'Offline':p.failed?'Out':state.phase==='lobby'?i?'Ready':'Host':p.count+' clues')+'</small></div>').join('')
}
function lobby(){
 const url=new URL(location.href)
 if(['localhost','127.0.0.1'].includes(url.hostname)&&lan)url.hostname=lan
 url.searchParams.set('join',state.code)
 show('lobby','Detective lobby','Room code · '+state.code,'<p>Share this code or link with detectives on the same network.</p><div class="code">'+state.code+'</div><input id="link" readonly aria-label="Invite link" value="'+esc(url.href)+'">'+button('copy','Copy link','secondary')+lineup()+(host()?button('start','Start investigation','primary',state.players.filter(p=>p.online).length<2?'disabled':''):'<p class="fine">Waiting for the host to start.</p>')+button('solo','Leave room','secondary'),'',true)
}
function players(){
 show('players','Detectives',pass()?'Pass & play':'Room · '+state.code,lineup()+(pass()?button('next','End turn')+button('accuse','Make accusation','secondary'):'<p class="fine">The first correct accusation wins. If someone disconnects they have one minute to return.</p>')+button('leave','Leave game','secondary'))
}
function next(){
 close()
 if(!pass())return
 const recipient=table.pass()
 passUsed=false
 document.body.classList.add('passing')
 show('handoff',recipient,'Pass the device','<p>Keep your casebook private. Take the device when you’re ready to investigate.</p>'+button('take','Begin turn'),'',true)
}
function help(){
 cue('intro',true)
 show('help','Dealey Plaza, 12:30 PM','Case briefing · November 22, 1963','<p>'+brief+'</p><h2>How to play</h2><p>Start in Dealey Plaza. Search places and interview the '+people.length+' people: witnesses, police, doctors, Secret Service agents, suspects and family. Answers open new places, from the Book Depository to Parkland, Oak Cliff, New Orleans and Mexico City. Open the map for places outside the plaza. Each find also gives a deduction for the case. After 18 deductions the clock reads '+clock(18)+', but you can keep investigating and accuse.</p><p>All recorded evidence is reliable. Cross off impossible answers in your casebook. A condition works in one direction. Linked reports stand or fall together. Conflicting reports cannot both be true.</p><p>Take one action per turn. Interviews are shared with everyone. Searches and notes stay private. One wrong accusation takes you out. In multiplayer, the first correct accusation wins.</p><p class="fine">'+disclaimer+'</p><p class="fine">Drag to orbit · Scroll to zoom · Esc to close</p>'+button('close','Back to Dealey Plaza')+(!state.code?button('restart','New case','secondary'):''))
}
document.addEventListener('pointerdown',()=>music())
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-do]')
 if(!el)return
 const action=el.dataset.do,i=Number(el.dataset.i)
 if(!state&&!['audio','plus','minus','reset'].includes(action))return notice('Connecting…')
 switch(action){
 case 'plus':scene.zoom(1.16);break
 case 'minus':scene.zoom(.862);break
 case 'reset':scene.reset();break
 case 'audio':toggle();updateAudio();break
 case 'place':place(i);break
 case 'person':person(i);break
 case 'map':dallasMap();break
 case 'fold':{const id=state.lap+':'+state.chance?.id;folded=folded===id?'':id;load(state);break}
 case 'city':close();scene.reset(-1);break
 case 'lead':el.disabled=true;submit('lead',{lead:i});break
 case 'book':journal();break
 case 'source':journal(i);break
 case 'wall':
   mode='wall'
   openWall(panel,state,card,sessionStorage,dismiss,()=>journal())
   $('#wallturn').textContent=state.turn?whose()+'’s turn':''
   break
 case 'mark':{
   const k=Math.floor(i/6),v=i%6
   const value=(marks[k][v]+1)%3
   if(value===2&&!card.facts[k].includes(2))marks[k]=marks[k].map(a=>a===2?0:a)
   marks[k][v]=value===2&&card.facts[k].includes(2)?0:value
   save()
   const scroll=$('#log').scrollTop
   journal();$('#log').scrollTop=scroll
   break
 }
 case 'accuse':accusation();break
 case 'confirm':{
   const values=categories.map((_,k)=>$('#guess'+k).value)
   if(values.includes(''))return notice('Choose a shooter, weapon and firing position.')
   const guess=values.map(Number)
   if(canAct())readCharge(guess)
   submit('accuse',{guess});break
 }
 case 'multi':multi();break
 case 'local':submit('local',{size:Number($('#size').value)});break
 case 'next':next();break
 case 'take':close();document.body.classList.remove('passing');load(table.view());break
 case 'help':help();break
 case 'close':dismiss();break
 case 'restart':case 'leave':silence();show('leave','Close this case?','Confirm','<p>Your current progress will be lost.</p>'+button('solo','Open new case')+button('close','Cancel','secondary'));break
 case 'solo':invite='';if(!offline)history.replaceState(null,'',location.pathname);submit('solo',{number:state.number+1});break
 case 'host':case 'join':{
   const name=$('#name').value.trim(),code=$('#join').value.trim().toUpperCase()
   if(!name)return notice('Enter your name.')
   if(action==='join'&&code.length!==5)return notice('Enter the five-character room code.')
   submit(action,{name,code});break
 }
 case 'copy':{
   $('#link').select()
   try{await navigator.clipboard.writeText($('#link').value);el.textContent='Copied'}
   catch{el.textContent=document.execCommand('copy')?'Copied':'Select the link and copy'}
   break
 }
 case 'again':case 'start':submit(action);break
 }
})
if(offline)submit('solo')
else connect()
