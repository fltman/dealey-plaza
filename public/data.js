import {world} from './world.js'
export {world}
// Dealey Plaza · game data. Sources: ~/Projekt/jfkassassination/fakta (the
// research dossier) and content/jfk_game_data.json. Every case is a fictional
// hypothesis drawn from real lines of investigation, not a claim about who fired.
//
// Shooters:  0 Oswald (Warren Commission), 1 the Badge Man (grassy knoll, HSCA
//            acoustics), 2 the Mob (HSCA on Marcello/Trafficante), 3 the CIA track
//            (Banister, Ferrie, Shaw, Mexico City), 4 the Castro track (Kostikov,
//            Castro's warning of Sept 1963), 5 friendly fire (Mortal Error, 1992).
// Weapons:   dossier §4 (C2766), Weitzman's affidavit (Mauser), the follow-up car,
//            Julia Ann Mercer's statement, the Umbrella Man (HSCA 1978), knoll-pistol theories.
export const cast = [
  ['Lee Harvey Oswald', 'The lone gunman',
    'Book Depository employee, former Marine and one-time defector to the Soviet Union. Arrested in the Texas Theatre 80 minutes after the shots. The Warren Commission found he fired all three shots alone.',
    '“I\'m just a patsy.”', '#c4554d'],
  ['The Badge Man', 'The figure behind the fence',
    'A shape some researchers see behind the stockade fence in Mary Moorman\'s Polaroid, seemingly in uniform. A third of the earwitnesses thought shots came from the knoll. No knoll gunman has ever been identified.',
    '“A puff of smoke came out from under those trees.” – S.M. Holland', '#4a90b8'],
  ['The Mob', 'Marcello\'s contract',
    'Robert Kennedy\'s war on organized crime threatened New Orleans boss Carlos Marcello, deported in 1961. The House committee found the Mob had motive, means and opportunity, but no direct evidence.',
    '“If you cut off a dog\'s tail, the dog will only keep biting. But if you cut off its head, the dog will die.”', '#6fae7c'],
  ['The CIA Track', 'The New Orleans web',
    'Kennedy fired the CIA\'s leadership after the Bay of Pigs. Oswald\'s leaflets carried the address of Guy Banister\'s anti-Castro office, and David Ferrie had known him since his teens.',
    '“Splinter the CIA into a thousand pieces.” – attributed to Kennedy', '#d9a441'],
  ['The Castro Track', 'Havana\'s answer',
    'The CIA plotted again and again to kill Fidel Castro. Weeks before Dallas, Oswald visited the Cuban and Soviet embassies in Mexico City and met a KGB officer.',
    '“If they are aiding terrorist plans to eliminate Cuban leaders, they themselves will not be safe.” – Castro, September 1963', '#a77bc4'],
  ['Friendly Fire', 'The follow-up car',
    'The Secret Service car behind the President carried agents and an AR-15 rifle. A 1992 book argued that an agent fired it by accident as he stood up after the first shot. No inquiry has supported it.',
    '“A flurry of shells came into the car.” – Roy Kellerman', '#c9cbc0']
]

export const rooms = ['The Sniper\'s Nest', 'The Stockade Fence', 'The Dal-Tex Building', 'The Triple Underpass', 'The Storm Drain', 'The Railroad Yard']

export const roomPhrase = ['in the sniper\'s nest', 'behind the stockade fence', 'in the Dal-Tex Building', 'on the Triple Underpass', 'in the storm drain on Elm Street', 'in the railroad yard']
const fromPhrase = ['from the sniper\'s nest', 'from behind the stockade fence', 'from the Dal-Tex Building', 'from the Triple Underpass', 'from the storm drain on Elm Street', 'from the railroad yard']

export const weapons = ['The Mannlicher-Carcano', 'The 7.65 Mauser', 'The AR-15', 'Mercer\'s Gun Case', 'The Umbrella', 'The Fireball Pistol']

export const weaponInfo = [
  'A 6.5 mm Italian carbine, serial C2766, mail-ordered from Klein\'s Sporting Goods in Chicago under the name A. Hidell for $19.95. Found hidden between book boxes on the sixth floor. The nearly whole bullet from Parkland and two large fragments from the car were matched to it.',
  'Deputy Seymour Weitzman, who helped find the rifle on the sixth floor, described it in a sworn affidavit that afternoon as a 7.65 Mauser. He later said he had been mistaken.',
  'The Secret Service follow-up car carried an AR-15. In 1992 the book Mortal Error argued that it went off by accident behind the President. No investigation found any support for it.',
  'About an hour before the motorcade, Julia Ann Mercer saw a man take what looked like a rifle case from a pickup truck stuck by the underpass and carry it up the grassy knoll.',
  'A man opened a black umbrella on a sunny day as the motorcade passed. Theorists called it a signal or a dart gun. In 1978 Louie Steven Witt told Congress it was a heckle aimed at the President’s father, Joseph Kennedy, and his support for appeasement before the war.',
  'Some writers argue that a knoll gunman used a Remington XP-100 "Fireball", a bolt-action pistol small enough to hide under a coat. No such weapon, shell or bullet was ever found.'
]

export const categories = ['Shooter', 'Weapon', 'Firing Point']

export const brief = 'Friday, November 22, 1963, 12:30 PM. President John F. Kennedy is shot in his open limousine on Elm Street in Dealey Plaza, Dallas. Governor Connally is badly wounded. The car races to Parkland Hospital, and the crowd points in every direction: at the Book Depository, at the grassy knoll, at the underpass. Who fired, with what, and from where?'

export const disclaimer = 'The game is a fictional puzzle built on real lines of investigation. Every case draws a hypothesis, not the truth. In reality the Warren Commission concluded in 1964 that Lee Harvey Oswald fired all the shots alone. In 1979 a House committee found a probable conspiracy, based on acoustic evidence that the National Academy of Sciences rejected in 1982. Most investigators since have concluded that Oswald fired the shots. Whether anyone else was involved is still debated.'

export const suspectStatement = [
  'Lee Harvey Oswald pulled the trigger',
  'the Badge Man pulled the trigger',
  'the Mob sent the shooter',
  'rogue CIA men sent the shooter',
  'Havana sent the shooter',
  'the fatal shot came from the Secret Service by mistake'
]

export const weaponStatement = [
  'the shot came from the Mannlicher-Carcano',
  'the shot came from a 7.65 Mauser',
  'the shot came from the follow-up car\'s AR-15',
  'the rifle came up the knoll in Mercer\'s gun case',
  'the Umbrella Man\'s umbrella was the weapon',
  'the shot came from a Fireball pistol'
]

export const placeStatement = roomPhrase.map(p => 'the shooter waited ' + p)

export const negatives = [
  [
    '@ is ruled out once the noon alibis are checked.',
    '@ fails on the timeline. Nothing puts that shooter in Dealey Plaza at 12:30.',
    '@ does not survive the FBI lab report. Cross it out.',
    '@ does not hold up, says a teletype from Washington.'
  ],
  [
    '@ is ruled out by the FBI lab. The fragments cannot have come from it.',
    '@ leads to a dead end. Cross it out.',
    '@ does not match the ballistics. The bullets came from somewhere else.',
    '@ was nowhere near Elm Street at 12:30, the evidence log shows.'
  ],
  [
    '@ was in plain view of a dozen witnesses. No one fired from there.',
    '@ shows no shells, no smoke and no footprints. Nobody waited there.',
    '@ is ruled out as the firing point by a timed press photo.',
    '@ was searched by deputies within minutes and found empty.'
  ]
]

export const linkTemplates = {
  implies: [
    'If {A}, then {B}.',
    'The teletype leaves one condition: if {A}, it must also be true that {B}.',
    'A reconstruction shows that if {A}, then {B} as well.'
  ],
  same: [
    'The reports stand or fall together, both true or both false: {A} · {B}.',
    'The same source gave both statements. Both are true or both are false: {A} · {B}.'
  ],
  conflict: [
    'At least one of these is false: {A} · {B}.',
    'Both statements cannot be true: {A} · {B}.'
  ]
}

export const clueTypes = {
  exclude: ['Shooter', 'Weapon', 'Firing Point'],
  implies: 'Condition',
  same: 'Linked Reports',
  conflict: 'Contradiction'
}

const verdictSubject = ['Lee Harvey Oswald', 'the Badge Man', 'a shooter sent by the Mob', 'a shooter sent by rogue CIA men', 'a shooter sent by Havana', 'a Secret Service agent, by accident,']
const verdictWeapon = ['the Mannlicher-Carcano', 'a 7.65 Mauser', 'the AR-15', 'the rifle from Mercer\'s gun case', 'a dart from the Umbrella Man\'s umbrella', 'a Fireball pistol']

export const verdictLine = (s, w, p) =>
  'The hypothesis: ' + verdictSubject[s] + ' fired ' + verdictWeapon[w] + ' ' + fromPhrase[p] + '.'

export const epilogue = [
  'Jack Ruby shot Oswald in the police basement on November 24, 1963, so Oswald never stood trial. The Warren Commission found that he acted alone. In 1979 the House committee agreed that Oswald fired the shots that hit Kennedy, but thought a second gunman had probably fired and missed.',
  'Researchers found the Badge Man in Mary Moorman’s photograph in 1983. The House committee\'s acoustic case for a fourth shot from the knoll was rejected by the National Academy of Sciences in 1982. No knoll gunman was ever identified.',
  'The House committee found in 1979 that Marcello and Santos Trafficante had the motive, means and opportunity, but no direct evidence of a plot. Marcello died in 1993 without being charged.',
  'Jim Garrison\'s 1969 prosecution of Clay Shaw ended in acquittal in under an hour. Records released since 1992 show the CIA withheld information from investigators, but none ties the agency to the shooting.',
  'Fidel Castro denied any role until his death in 2016. Both the Warren Commission and the House committee found no evidence that Cuba or the Soviet Union was involved.',
  'Mortal Error was published in 1992. The agent it accused denied it until his death in 2005, and no investigation has found that a shot was fired from the follow-up car.'
]

// Same id, order and mechanics as the incident() calls in game.js.
export const chance = [
  {id: 'blackout', title: 'The Lines Are Jammed', detail: 'The Dallas telephone exchange is swamped. Search a place yourself. No interviews this round.'},
  {id: 'press', title: 'The Press Pool', detail: 'Reporters swarm the witnesses, and the witnesses talk. Interview someone this round.'},
  {id: 'cordon', title: 'The Cordon', detail: 'Police finally seal off Dealey Plaza and the Depository. Investigate somewhere else.'},
  {id: 'model', title: 'Gridlock', detail: 'Traffic is jammed solid around the plaza. Stay with the places in Dealey Plaza.'},
  {id: 'taxi', title: 'The Taxi', detail: 'A cab idles on Elm Street, like the one Oswald took. Go to a place outside the plaza.'},
  {id: 'witnesses', title: 'Witnesses First', detail: 'The sheriff wants every statement on paper by tonight. Interview a witness.'},
  {id: 'police', title: 'The Badge', detail: 'A colleague tells you to talk to the law itself. Interview a police officer, an agent or a prosecutor.'},
  {id: 'reporters', title: 'The Families', detail: 'Somebody has to talk to the wives and the mothers. Interview a member of a family.'},
  {id: 'escape', title: 'The Escape Route', detail: 'Follow Oswald\'s route through Oak Cliff: the rooming house, 10th and Patton or the Texas Theatre.'},
  {id: 'origin', title: 'Where Did It Come From?', detail: 'Go back to the firing points: the Book Depository, the grassy knoll or the Dal-Tex Building.'},
  {id: 'corner', title: 'Elm Street', detail: 'It all happened in six seconds. Stay on Elm Street: the plaza, the curb or the underpass.'},
  {id: 'weapons', title: 'The FBI Lab', detail: 'The lab in Washington has new results. Follow only physical and medical evidence.'},
  {id: 'conspiracy', title: 'Rumors', detail: 'The theories are spreading. Follow a connection or a deduction.'},
  {id: 'suspects', title: 'The Lineup', detail: 'The lineup room is ready. Follow leads about suspects, suspicions and statements.'},
  {id: 'failures', title: 'The Commission', detail: 'Someone will review this investigation. Follow a failure or a contradiction.'},
  {id: 'timeline', title: 'The Timeline', detail: 'The times have to fit. Follow witness accounts, movements and warnings.'},
  {id: 'aftermath', title: 'The Aftermath', detail: 'Follow what happened after the shots: Parkland, the limousine, Love Field or Bethesda.'},
  {id: 'searches', title: 'The Crime Lab', detail: 'The technicians are on site. Search one of the six possible firing points.'},
  {id: 'north', title: 'Out of Town', detail: 'Follow the trail out of Dallas: Irving, Fort Worth, New Orleans, Mexico City or Bethesda.'},
  {id: 'unasked', title: 'Far From Elm Street', detail: 'The plaza is trampled. Interview someone who was not in Dealey Plaza.'},
  {id: 'index', title: 'The Register', detail: 'A clerk lets you see the register. See what type of deduction each open lead gives you.'},
  {id: 'wire', title: 'The Wiretap', detail: 'A technician whispers the first thing named in each open deduction.'},
  {id: 'margin', title: 'In the Margin', detail: 'A pencil note shows the second part of each linked report.'},
  {id: 'portraits', title: 'The Mug Shots', detail: 'The police photos show which shooters your open leads point to.'},
  {id: 'inventory', title: 'The Evidence List', detail: 'The tags show which weapons your open leads name.'},
  {id: 'map', title: 'The Marked Map', detail: 'Red circles show which firing points your next deductions name.'},
  {id: 'alibi', title: 'The Alibi', detail: 'A colleague marks leads that rule something out directly.'},
  {id: 'twins', title: 'The Carbon Copies', detail: 'Two identical reports. Leads where two statements stand or fall together are marked.'},
  {id: 'dispute', title: 'The Quarrel', detail: 'Leads with statements that cannot both be true are marked.'},
  {id: 'conditions', title: 'The Fine Print', detail: 'A lawyer marks leads where one statement requires another.'},
  {id: 'thread', title: 'The Loose Thread', detail: 'Leads about something already on your board are marked.'},
  {id: 'fresh', title: 'A Blank Page', detail: 'Leads about things missing from your board are marked.'},
  {id: 'file', title: 'The Red Folder', detail: 'The tabs show which categories each lead connects.'},
  {id: 'kinds', title: 'The Case File', detail: 'See what kind of statement each interview is about.'},
  {id: 'inspector', title: 'The Captain\'s Orders', detail: 'Follow only leads about a shooter. The captain labels every report.'},
  {id: 'examiner', title: 'The Pathologist', detail: 'Only leads about weapons are open. Their type is shown.'},
  {id: 'survey', title: 'The Surveyor', detail: 'Only leads about a firing point are open. Their type is shown.'},
  {id: 'chain', title: 'The Chain of Evidence', detail: 'Look for links between two statements. The first is marked.'}
]

export const cardGuide = 'A solid × comes from evidence. Tap it to see why. A ? flags a connection. Tap to pencil in × or ✓, then tap again to clear.'

export const names = [cast.map(c=>c[0]),weapons,rooms]
// Short captions for the wall prints and the 3D labels.
export const shortNames=[['Oswald','Badge Man','The Mob','CIA','Castro','Friendly Fire'],['Carcano','Mauser','AR-15','Gun Case','Umbrella','Fireball'],['Sixth Floor','Stockade Fence','Dal-Tex','Underpass','Storm Drain','Rail Yard']]
// A lead is a place search (lead < places) or a question about a fact.
export const PLACES=world.places.length
export const isFact=lead=>lead>=PLACES
export const factOf=lead=>world.facts[lead-PLACES]
export const personOf=lead=>world.people[factOf(lead).person]
export const placeOfLead=lead=>isFact(lead)?personOf(lead).place:lead
export const sourceName=lead=>lead==null?'':isFact(lead)?personOf(lead).name:world.places[lead].short
// The wall pin a lead hangs from: the place that was searched. Witnesses are
// not suspects, so interview threads only join the items they mention.
// The Dallas map (art/dallas.jpg) is Web Mercator between these bounds:
// Love Field to the north, Oak Cliff to the south; Irving lies off the west edge.
export const mapBounds={west:-96.905,east:-96.765,north:32.856,south:32.736}
const mercator=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))
export function mapPoint([lat,lon]){
  const {west,east,north,south}=mapBounds
  return [(lon-west)/(east-west)*100,(mercator(north)-mercator(lat))/(mercator(north)-mercator(south))*100]
}
// The leads an incident card still allows, as buttons to the person or place
// that holds them. Empty when the card does not restrict anything.
export function allowedLeads(state){
  if(!state?.chance||!state.restricted)return []
  return state.available.map(lead=>isFact(lead)
    ?{lead,kind:'person',index:factOf(lead).person,label:personOf(lead).name,detail:factOf(lead).question}
    :{lead,kind:'place',index:lead,label:'Search '+world.places[lead].short,detail:world.places[lead].name})
}
export const sourcePin=lead=>lead==null||isFact(lead)||world.places[lead].answer<0?-1:12+world.places[lead].answer
export const title='Dealey Plaza'
export const subtitle='Dallas · 1963'

// Derive the card only from the clues on this device. Personal pencil marks
// never participate in a deduction. 1 = ruled out, 2 = proved, 3 = either.
export function evidenceCard(clues,pencil){
  const facts=names.map(row=>row.map(()=>0))
  const sources=names.map(row=>row.map(()=>[]))
  for(const clue of clues){
    if(clue.kind==='exclude')for(const v of clue.vals){
      facts[clue.k][v]=1
      sources[clue.k][v].push(clue.index)
    }
  }
  for(const clue of clues){
    if(!clue.options)continue
    for(const [k,v] of clue.options){
      if(!facts[k][v])facts[k][v]=3
      sources[k][v].push(clue.index)
    }
  }
  const marks=facts.map((row,k)=>row.map((fact,i)=>{
    if(fact===1||fact===2)return fact
    const note=pencil[k][i]
    return (note===2&&row.includes(2)?0:note)||fact
  }))
  return {facts,marks,sources}
}
export function evidenceSummary(c){
  if(c.kind==='exclude')return 'Ruled out · '+c.vals.map(i=>names[c.k][i]).join(' & ')
  const [a,b]=c.options.map(([k,i])=>names[k][i])
  if(c.kind==='implies')return a+' → '+b+'. If the second is ruled out, cross off the first.'
  if(c.kind==='same')return a+' ↔ '+b+'. Both true or both false.'
  return a+' / '+b+'. At most one can be true.'
}
export function cardGrid(card,button){
  return names.map((row,k)=>'<section><small>'+categories[k]+'</small>'+row.map((name,i)=>{
    const value=card.marks[k][i],fact=card.facts[k][i]
    const fixed=fact===1||fact===2
    const attrs='aria-label="'+name+' · '+['Unmarked','Ruled out','Selected','Linked evidence'][value]+(fixed?' · Show evidence':'')+'"'
    return button(fixed?'source':'mark','<b>'+['','×','✓','?'][value]+'</b>'+name,
        'cell '+['','elim','pick','maybe'][value]+(fixed?' fact':''),attrs,k*6+i)
  }).join('')+'</section>').join('')
}

export function threadEnds(clue){
  if(clue.options)return clue.options.map(([k,i])=>k*6+i)
  const target=clue.k*6+clue.vals[0]
  const source=sourcePin(clue.lead)
  return source<0?[target,target]:[source,target]
}

// Each thread represents one concrete piece of testimony. No state from
// another detective (or from the host's solution) is used here.
export function openWall(dialog,state,card,storage,close,back,initial){
  let clues=state.clues.slice().reverse()
  const labels=names.flat()
  // A photo goes up only when one of your own clues mentions it. Until then
  // the board holds a blank card with the name, as the spaningsbok does.
  const knownOf=list=>new Set(list.flatMap(c=>[...threadEnds(c),sourcePin(c.lead)]).filter(i=>i>=0))
  let known=knownOf(clues)
  const key='dealey-wall-'+state.round+'-'+state.id+'-'
  let focus=-1,page=Math.max(0,clues.findIndex(c=>c.index===initial))
  dialog.classList.add('wallDialog')
  dialog.innerHTML='<div class="wallbar"><button class="toBook">‹ Casebook</button><h1 id="heading">Evidence wall</h1><button class="close" aria-label="Close">×</button></div><div class="wallstatus"><span class="wallCount">My leads · '+clues.length+' / 18</span><span id="wallturn"></span></div>'+
    '<div class="pinboard">'+labels.map((label,i)=>{
      const v=i%6,k=Math.floor(i/6),m=card.marks[k][v]
      return '<button class="print sheet'+k+(known.has(i)?'':' unknown')+'" data-pin="'+i+'" style="--tilt:'+[-3,2,-1,3,-2,1][(i*5+k)%6]+'deg;--x:'+v%3*50+'%;--y:'+Math.floor(v/3)*100+'%" aria-label="'+label+'"><u></u><i></i><span>'+shortNames[k][v]+'</span><b>'+['','×','✓','?'][m]+'</b></button>'
    }).join('')+'<svg class="threads" aria-hidden="true"></svg></div>'+
    '<div class="wallpaper"><div class="wallnav"><button aria-label="Previous clue">‹</button><button class="allNotes"></button><button aria-label="Next clue">›</button></div><div class="statement"></div><input maxlength="160" placeholder="Add a private note…" aria-label="Private note" /></div><p class="error"></p>'
  const el=q=>dialog.querySelector(q)
  const pins=Array.from(dialog.querySelectorAll('.print'))
  const prev=el('.wallnav button:first-child'),next=el('.wallnav button:last-child')
  const board=el('.pinboard'),note=el('.wallpaper input'),all=el('.allNotes')
  const selected=()=>focus<0?clues:clues.filter(c=>threadEnds(c).includes(focus)||sourcePin(c.lead)===focus)
  function draw(){
    const box=board.getBoundingClientRect()
    const points=pins.map(pin=>{
      const r=pin.querySelector('u').getBoundingClientRect()
      return [r.left-box.left+r.width/2,r.top-box.top+r.height/2]
    })
    const current=selected()[page]
    const path=(c,pair=threadEnds(c))=>{
      const [a,b]=pair
      const [[x,y],[u,v]]=[points[a],points[b]]
      if(a===b)return '<path class="'+(c===current?'lit':'')+'" d="M'+x+' '+y+' c -60 -24 60 -24 0 0"/>'
      const bend=Math.abs(y-v)>Math.abs(x-u)?14:0
      return '<path class="'+(c===current?'lit':'')+'" d="M'+x+' '+y+' Q'+((x+u)/2+bend)+' '+((y+v)/2+12)+' '+u+' '+v+'"/>'
    }
    const ends=current?threadEnds(current):[]
    const anchor=current?sourcePin(current.lead):-1
    const trace=current&&anchor>=0&&!ends.includes(anchor)?path(current,[anchor,ends[0]]):''
    el('.threads').innerHTML=clues.filter(c=>c!==current).map(c=>path(c)).join('')+trace+(current?path(current):'')
  }
  function show(){
    const list=selected(),c=list[page],ends=c?threadEnds(c):[]
    if(c&&sourcePin(c.lead)>=0)ends.push(sourcePin(c.lead))
    pins.forEach((pin,i)=>{
      pin.classList.toggle('related',ends.includes(i)||focus===i)
      pin.classList.toggle('distant',(focus>=0||!!c)&&!ends.includes(i)&&focus!==i)
      pin.setAttribute('aria-pressed',String(focus===i))
      pin.classList.toggle('written',!!storage[key+i])
    })
    prev.disabled=next.disabled=list.length<2
    all.disabled=focus<0
    all.textContent=(focus<0?'All leads':labels[focus]+' ×')+' · '+(list.length?page+1:0)+' / '+list.length
    const text=el('.statement')
    if(c){
      const source=sourceName(c.lead),fact=isFact(c.lead)?factOf(c.lead):null
      text.innerHTML='<strong>'+(fact?'Shared · ':'Private · ')+source+' · '+c.type+'</strong>'+(fact?'<em>'+fact.question+' “'+fact.reply+'”</em> ':'')+c.text
    }else text.textContent=focus<0?'The board is empty. A photo goes up when a clue names it. Tap a card to write a note.':'No evidence yet. Tap the photo again to see all leads.'
    note.dataset.key=key+(focus<0?'general':focus)
    note.placeholder=focus<0?'Private note…':'Note on '+labels[focus]+'…'
    if(document.activeElement!==note)note.value=storage[note.dataset.key]||''
    draw()
  }
  note.oninput=()=>{
    storage[note.dataset.key]=note.value
    if(focus>=0)pins[focus].classList.toggle('written',!!note.value)
  }
  pins.forEach((pin,i)=>pin.onclick=()=>{focus=focus===i?-1:i;page=0;show()})
  all.onclick=()=>{focus=-1;page=0;show()}
  prev.onclick=()=>{page=(page+selected().length-1)%selected().length;show()}
  next.onclick=()=>{page=(page+1)%selected().length;show()}
  const observer=new ResizeObserver(()=>{if(board.isConnected&&dialog.open)draw();else observer.disconnect()})
  function cleanup(){
    delete dialog.refreshWall
    observer.disconnect()
    dialog.classList.remove('wallDialog')
    dialog.removeEventListener('close',cleanup)
  }
  dialog.refreshWall=(next,updated)=>{
    clues=next.clues.slice().reverse()
    known=knownOf(clues)
    pins.forEach((pin,i)=>pin.classList.toggle('unknown',!known.has(i)))
    el('.wallCount').textContent='My leads · '+clues.length+' / 18'
    pins.forEach((pin,i)=>pin.querySelector('b').textContent=['','×','✓','?'][updated.marks[Math.floor(i/6)][i%6]])
    if(document.activeElement!==note){focus=-1;page=0}
    show()
  }
  el('.close').onclick=()=>{cleanup();close()}
  el('.toBook').onclick=()=>{cleanup();back()}
  dialog.addEventListener('close',cleanup)
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  show()
  observer.observe(board)
}
