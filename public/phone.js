import {allowedLeads,names,categories,evidenceCard,evidenceSummary,cardGrid,cardGuide,openWall,sourceName,verdictLine,epilogue,weaponInfo,disclaimer,world,PLACES,isFact,factOf,personOf} from './data.js'
const places=world.places,people=world.people
const $=q=>document.querySelector(q),dialog=$('#dialog')
const code=new URLSearchParams(location.search).get('join')?.toUpperCase()
const storeKey='dealey-tv-'+code
const ticket=localStorage[storeKey] ||= Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const btn=(op,text,cls='primary',more='')=>'<button class="'+cls+'" data-op="'+op+'" '+more+'>'+text+'</button>'
const photo=(i,sheet='')=>'<div class="photo '+sheet+'" style="--x:'+i%3*50+'%;--y:'+Math.floor(i/3)*100+'%"></div>'
const leadName=sourceName
const pic=(kind,id)=>'<img class="pic" src="art/'+kind+'/'+id+'.jpg" alt="" loading="lazy">'
// The clock starts when the shots are fired, 12:30 PM, and moves 12 minutes per deduction.
const clock=n=>{const t=12*60+30+Math.min(n,18)*12,h=Math.floor(t/60)%24;return ((h+11)%12+1)+':'+String(t%60).padStart(2,'0')+(h<12?' AM':' PM')}
let state,me,pencil,card,lastRender='',busy=false,queued,timer,stopped=false,folded=''
function modal(id,title,subtitle,body){
  dialog.classList.remove('wallDialog')
  dialog.innerHTML=btn('close','×','close','aria-label="Close"')+'<small>'+subtitle+'</small><h1 id="heading">'+title+'</h1>'+body+'<p class="error"></p>'
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
function error(msg){$(dialog.open?'.error':'#alert').textContent=msg}
const portraitKey='dealey-portrait-v1'
const avatar=p=>p.portrait?btn('portrait','<img alt="" src="/portraits/'+esc(p.id)+'.jpg">','detective'+(p.id===me.id?' mine':''),'data-player="'+esc(p.id)+'" aria-label="Enlarge portrait of '+esc(p.name)+'"'):''
function savedPortrait(){
  try{
    const url=localStorage.getItem(portraitKey)
    if(url?.length<=34000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(url))return url
  }catch{}
  return ''
}
async function squarePhoto(src,size,limit){
  const image=new Image()
  image.src=src
  await image.decode()
  const w=image.naturalWidth,h=image.naturalHeight,side=Math.min(w,h)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  // Re-encode just the visible crop. No original file or EXIF location is uploaded.
  canvas.getContext('2d').drawImage(image,(w-side)/2,(h-side)/2,side,side,0,0,size,size)
  for(const quality of [.86,.72,.56,.4]){
    const url=canvas.toDataURL('image/jpeg',quality)
    if(url.startsWith('data:image/jpeg;base64,')&&url.length<=limit)return url
  }
  throw Error('Could not resize the image')
}
function portraitPanel(panel){
  let portrait=savedPortrait(),photo='',controller,cancel
  function render(status=''){
    const preview=photo||portrait
    const print=preview?'<button type="button" class="print" id="enlargePhoto" aria-label="Enlarge portrait"><img src="'+esc(preview)+'" alt="'+(photo?'Selfie preview':'Detective portrait')+'"></button>':'<div class="print"><img class="crest" src="/icon.svg" alt=""></div>'
    panel.innerHTML='<div class="studio">'+print+'<div><small>'+(photo?'Your selfie':portrait?'Your portrait':'Detective portrait · Optional')+'</small>'+
      (photo?'<button type="button" id="develop">Create portrait</button><button type="button" id="cancelPhoto">Discard selfie</button>':
      '<input hidden type="file" id="camera" accept="image/*" capture="user"><button type="button" id="takePhoto">'+(portrait?'Retake selfie':'Take a selfie')+'</button>'+
      (portrait?'<button type="button" id="removePhoto">Remove portrait</button>':'<input hidden type="file" id="album" accept="image/*"><button type="button" id="selectPhoto">Choose photo</button>'))+
      '</div></div><div class="studioNote" role="status">'+esc(status||(photo?'Create sends this crop through the host to OpenRouter and Google Gemini. Only the finished portrait is saved on this browser and shared at the table.':portrait?'Saved on this browser. Visible to everyone at the table when you join.':''))+'</div>'
    for(const [button,input] of [['#takePhoto','#camera'],['#selectPhoto','#album']]){
      if(!$(button))continue
      $(button).onclick=()=>$(input).click()
      $(input).onchange=async e=>{
        const file=e.target.files[0]
        if(!file)return
        const url=URL.createObjectURL(file)
        try{
          photo=await squarePhoto(url,512,180000)
          if(panel.isConnected)render()
        }catch{if(panel.isConnected)render('Cannot read that photo. Try a different one.')}
        finally{URL.revokeObjectURL(url)}
      }
    }
    if($('#cancelPhoto'))$('#cancelPhoto').onclick=()=>{
      photo='';render()
    }
    if($('#removePhoto'))$('#removePhoto').onclick=()=>{
      portrait=''
      try{localStorage.removeItem(portraitKey);render()}
      catch{render('Removed for this game only. Browser storage is unavailable.')}
    }
    if($('#enlargePhoto'))$('#enlargePhoto').onclick=()=>modal('portrait',photo?'Selfie preview':'Your portrait','Dealey Plaza · 1963','<img class="bigPortrait" src="'+esc(preview)+'" alt="Portrait">'+btn('close','Back','secondary'))
    if($('#develop'))$('#develop').onclick=develop
  }
  function showProgress(job){
    const stages=['Sending photo…','Developing portrait…','Finishing portrait…']
    panel.innerHTML='<div class="studio developing">'+
      '<div class="print"><img src="'+esc(photo)+'" alt=""></div>'+
      '<div class="process"><small id="photoStep"></small><strong id="photoStage" role="status"></strong>'+
      '<div class="elapsed"><i aria-hidden="true"></i><span id="photoTime" role="timer">0:00</span></div></div></div>'+
      '<div class="studioNote" role="status" id="photoHint">Keep this page open while we create your portrait.</div>'+
      '<button type="button" class="secondary" id="cancelPhoto">Cancel</button>'
    const stage=$('#photoStage'),step=$('#photoStep'),clock=$('#photoTime'),hint=$('#photoHint')
    const joinButton=$('#joinGame')
    joinButton.textContent=portrait?'Join with saved portrait':'Join without portrait'
    const start=Date.now()
    const timer=setInterval(()=>{
      if(!panel.isConnected){clearInterval(timer);job.abort();return}
      const seconds=Math.floor((Date.now()-start)/1000)
      clock.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
      if(seconds>=25&&!hint.dataset.slow){
        hint.dataset.slow='true'
        hint.textContent='Still working. You can wait here or cancel and keep your selfie for another try.'
      }
    },1000)
    function phase(index){
      step.textContent='Step '+(index+1)+' of 3'
      stage.textContent=stages[index]
    }
    phase(0)
    function stop(){
      clearInterval(timer)
      joinButton.textContent='Join game'
      cancel=null
    }
    cancel=()=>{
      controller=null
      stop()
      job.abort()
      render('Cancelled. Your selfie is still here.')
    }
    $('#cancelPhoto').onclick=cancel
    return {phase,stop}
  }
  async function develop(){
    if(controller)return
    const job=controller=new XMLHttpRequest()
    const progress=showProgress(job)
    let message='Portrait unavailable. Try again or join without it.'
    try{
      const result=await new Promise((resolve,reject)=>{
        job.open('POST','/portrait')
        job.setRequestHeader('Content-Type','application/json')
        job.timeout=95000
        job.responseType='json'
        job.upload.onload=()=>progress.phase(1)
        job.onload=()=>resolve(job.response)
        job.onerror=job.onabort=reject
        job.ontimeout=()=>{message='The portrait took too long. Try again or join without it.';reject()}
        job.send(JSON.stringify({code,ticket,photo}))
      })
      if(controller!==job||!panel.isConnected)return
      if(result?.error)message=result.error
      else if(/^data:image\/(png|jpeg|webp);base64,/.test(result?.image)){
        progress.phase(2)
        const url=await squarePhoto(result.image,256,34000)
        if(controller!==job||!panel.isConnected)return
        portrait=url;photo='';message='Portrait ready. Saved on this browser and visible at the table when you join.'
        try{localStorage.setItem(portraitKey,portrait)}
        catch{message='Portrait ready for this game. Browser storage is full.'}
      }
    }catch{}finally{
      if(controller===job){
        progress.stop()
        controller=null
        if(panel.isConnected)render(message)
      }
    }
  }

  render()
  return ()=>{
    cancel?.()
    return portrait
  }
}
function join(){
  if($('#name'))return
  state=null;me=null;lastRender='';dialog.close()
  $('#actions').hidden=true
  $('#main').innerHTML='<div id="joinPanel"><small>Table · '+esc(code)+'</small><h1>Join the investigation</h1><p>Interviews are shared. Your searches and notes stay private.</p><form><label>Detective name<input id="name" required maxlength="16" autocomplete="nickname" placeholder="Your name" value="'+esc(localStorage.getItem('detective')||'')+'"></label><div id="studio"></div><button id="joinGame" class="primary">Join game</button></form></div>'
  const currentPortrait=portraitPanel($('#studio'))
  $('form').onsubmit=e=>{e.preventDefault();const name=$('#name').value.trim();send('join',{name,portrait:currentPortrait()})}
}
function display(next){
  const prev=state,oldCount=me?.count||0
  state=next;me=state.players.find(p=>p.id===state.id)
  // Remember only the accepted name. Tickets and clues stay scoped to the table.
  if(prev?.id!==me.id)localStorage.setItem('detective',me.name)
  if(prev?.round!==state.round||prev?.phase!==state.phase||state.phase==='end'||(me.failed&&!prev?.players.find(p=>p.id===state.id)?.failed))dialog.close()
  if(prev?.round!==state.round)pencil=JSON.parse(localStorage[storeKey+state.round]||'null')||names.map(row=>row.map(()=>0))
  const key=JSON.stringify([state.phase,state.round,state.lead,state.reading,state.acted,state.ply,state.turn,state.phase==='lobby'?state.players:me,state.result,pencil,state.unlocked?.length,state.asked?.length,state.log?.length,state.searched?.length])
  if(key===lastRender)return
  lastRender=key
  card=evidenceCard(state.clues,pencil)
  $('#meta').textContent='Table '+code+' · Case No. '+String(state.number).padStart(3,'0')
  $('#actions').hidden=state.phase!=='play'
  let body=''
  if(state.phase==='lobby'){
    const ready=state.players.filter(p=>p.online).length
    body='<h1>Detective lobby</h1><p>Welcome, '+esc(me.name)+'. Take turns in the order below. Search a place, interview someone or accuse. The turn passes automatically after each action. Watch the TV for chance cards.</p><br>'+state.players.map(p=>'<div class="person">'+avatar(p)+'<strong>'+esc(p.name)+'</strong><small>'+(p.online?'Ready':'Away')+'</small></div>').join('')
    if(state.lead&&ready<2)body+='<p class="fine" role="status">You can start alone or wait for more detectives.</p>'
    body+=state.lead?btn('start','Start investigation','primary',ready<1?'disabled':''):'<p class="fine">Waiting for the host to start.</p>'
    body+=btn('leave','Leave table','secondary')
  }else if(state.phase==='end'){
    const [a,b,c]=state.solution
    body='<small>Case closed</small><h1>'+(state.result?esc(state.result.name)+' solved it':'The shooter escaped')+'</h1><div class="lead">'+photo(a,'suspect')+'<p><strong>'+verdictLine(a,b,c)+'</strong></p></div><p>'+weaponInfo[b]+'</p><h2>In reality</h2><p>'+epilogue[a]+'</p><p class="fine">'+disclaimer+'</p>'+(state.lead?btn('again','Next case'):'<p>Waiting for the next case.</p>')
  }else if(state.reading){
    dialog.close()
    $('#actions').hidden=true
    body='<small>Final accusation</small><h1>'+esc(state.reading)+' has accused someone.</h1><p>Listen to the narrator on the TV.</p>'
  }else if(me.failed){
    body='<h1>Wrong accusation</h1><p>You’re out of the race. Follow the remaining detectives on the TV.</p>'
  }else{
    body='<div class="person">'+avatar(me)+'<div class="identity"><div class="leadname">'+esc(me.name)+'</div><small>'+me.count+' / 18 clues · '+clock(state.clues.length)+'</small></div></div><div id="wait" class="turn" role="status"></div>'
    if(state.chance){
      const allowed=allowedLeads(state),mine=state.turn===state.id
      const list=allowed.length?'<div class="allowed"><small>'+(mine?'Allowed leads · '+allowed.length:'Allowed leads for the detective whose turn it is')+'</small>'+allowed.slice(0,8).map(a=>btn(a.kind,'<strong>'+esc(a.label)+'</strong><span>'+esc(a.detail)+'</span>','pick','data-index="'+a.index+'"')).join('')+(allowed.length>8?'<small>+ '+(allowed.length-8)+' more</small>':'')+'</div>':''
      body+='<aside class="incident'+(folded===state.lap+':'+state.chance.id?' folded':'')+'"><button class="fold" data-op="fold" aria-label="Fold the event">'+(folded===state.lap+':'+state.chance.id?'+':'–')+'</button><small>◆ Chance · Round '+state.lap+'</small><strong>'+state.chance.title+'</strong><p>'+state.chance.detail+(state.exempt?' <em>No matching lead left. Choose freely.</em>':'')+'</p>'+list+'</aside>'
    }
    const allowedAt=i=>allowedLeads(state).filter(a=>a.kind==='place'?a.index===i:people[a.index].place===i).length
    const left=i=>people.reduce((n,p,j)=>n+(p.place===i?world.facts.filter((f,k)=>f.person===j&&!state.asked.includes(k)).length:0),0)
    body+='<small>Places · '+state.unlocked.length+' / '+places.length+' open</small><section class="places">'
    for(const i of state.unlocked){
      const p=places[i],searched=state.searched.includes(i),n=left(i)
      body+=btn('place',pic('places',p.id)+'<span><strong>'+p.short+'</strong><small>'+(searched?'Searched':'Not searched')+' · '+(n?n+' '+(n>1?'questions':'question'):'all said')+(allowedAt(i)?' · <b>◆ '+allowedAt(i)+' allowed</b>':'')+'</small></span>','place'+(searched&&!n?' seen':''),'data-index="'+i+'"')
    }
    body+='</section><p class="fine">Interviews are shared with everyone. Place searches are private. Any interview can open new places. One wrong accusation ends your investigation.</p>'
  }
  $('#main').innerHTML=body
  if(state.reading)return
  // Only an unsubmitted action expires. Keep evidence and scroll position.
  if(prev&&prev.ply!==state.ply&&dialog.open&&dialog.querySelector('[data-op="confirm"]'))dialog.close()
  if(state.phase==='play'&&prev?.round===state.round&&state.log.length>(prev.log?.length||0)){
    const entry=state.log.at(-1)
    if(dialog.open&&dialog.refreshWall)dialog.refreshWall(state,card)
    else if(dialog.open&&$('#bookturn'))book()
    else if(state.turn===state.id&&state.acted)result(entry)
    else $('#alert').textContent='Shared interview · '+leadName(entry.lead)+(entry.clue!=null?' · new deduction on the wall.':'.')
  }
  else if(dialog.open&&dialog.dataset.view==='place')place(+dialog.dataset.index)
  else if(dialog.open&&dialog.dataset.view==='person')person(+dialog.dataset.index)
  showTurn()
}
function canAct(){return state?.phase==='play'&&state.turn===state.id&&!state.acted}
const deduction=c=>c?'<div class="note"><small>Deduction for the case · '+c.type+'</small><p>'+c.text+'</p><strong class="deduction">'+evidenceSummary(c)+'</strong></div>':'<p class="fine">No new deduction, but the report is in the case file.</p>'
const clueOf=lead=>{const e=state.log.find(e=>e.lead===lead);return e?.clue!=null?state.clues.find(c=>c.index===e.clue):null}
const tip=lead=>state.tips?.[lead]?'<em>'+state.tips[lead]+'</em>':''
const allowed=lead=>canAct()&&state.available.includes(lead)
function place(i){
  const p=places[i],searched=state.searched.includes(i)
  let body='<div class="lead">'+pic('places',p.id)+'<p>'+p.description+'</p></div>'
  body+=searched?'<h2>Your search</h2><p>'+p.search+'</p>'+deduction(clueOf(i)):'<small id="leadturn" role="status"></small>'+tip(i)+btn('lead','Search this place','primary','data-index="'+i+'" '+(allowed(i)?'':'disabled'))
  const here=people.map((q,j)=>[q,j]).filter(([q])=>q.place===i)
  if(here.length)body+='<h2>People here</h2><section class="people">'+here.map(([q,j])=>{const n=world.facts.filter((f,k)=>f.person===j&&!state.asked.includes(k)).length;return btn('person',pic('people',q.id)+'<span><strong>'+esc(q.name)+'</strong><small>'+esc(q.role)+' · '+(n?n+' left':'all said')+'</small></span>',n?'':'seen','data-index="'+j+'"')}).join('')+'</section>'
  modal('place',p.name,(p.model?'Dealey Plaza':'Dallas')+' · Place',body)
  dialog.dataset.view='place';dialog.dataset.index=i
  showTurn()
}
function person(j){
  const q=people[j],record=q.voice==='akt',facts=world.facts.map((f,k)=>[f,k]).filter(([f])=>f.person===j)
  let body='<div class="lead">'+pic('people',q.id)+'<p>'+esc(q.bio)+'</p></div>'
  for(const [f,k] of facts)if(state.asked.includes(k))body+='<div class="said"><strong>'+f.question+'</strong><p>'+(record?f.reply:'“'+f.reply+'”')+'</p></div>'
  const open=facts.filter(([,k])=>!state.asked.includes(k))
  body+=open.length?'<small id="leadturn" role="status"></small><section class="questions">'+open.map(([f,k])=>btn('lead',f.question+'<small>Shared with everyone</small>'+tip(k+PLACES),'ask','data-index="'+(k+PLACES)+'" '+(allowed(k+PLACES)?'':'disabled'))).join('')+'</section>':'<p class="fine">'+(record?'The case file has nothing more.':'Nothing more to tell.')+'</p>'
  body+=btn('place','Back to '+places[q.place].short,'secondary','data-index="'+q.place+'"')
  modal('person',esc(q.name),esc(q.role)+(record?' · From the case file':''),body)
  dialog.dataset.view='person';dialog.dataset.index=j
  showTurn()
}
function result(entry){
  const lead=entry.lead,c=entry.clue!=null?state.clues.find(x=>x.index===entry.clue):null
  const tail=btn('book','Casebook')+btn('close','Continue','secondary')
  if(!isFact(lead)){
    const p=places[lead]
    modal('result',p.name,'Place search · Private','<div class="lead">'+pic('places',p.id)+'<p>'+p.search+'</p></div>'+deduction(c)+tail)
  }else{
    const f=factOf(lead),q=personOf(lead),record=q.voice==='akt'
    const opened=f.opens.filter(o=>o>=0).map(o=>places[o].name)
    modal('result',esc(q.name),esc(q.role)+(record?' · From the case file':' · Interview'),'<div class="lead">'+pic('people',q.id)+'<p><strong>'+f.question+'</strong><br>'+(record?f.reply:'“'+f.reply+'”')+'</p></div><div class="fact">'+pic('clues',f.id)+'<div><small>'+(world.types[f.type]||f.type)+'</small><strong>'+f.title+'</strong><p>'+f.description+'</p></div></div>'+deduction(c)+(opened.length?'<p class="fine">The lead goes on · '+opened.join(', ')+'</p>':'')+tail)
  }
  delete dialog.dataset.view
}
function showTurn(){
  if(!state||state.phase!=='play'||state.reading)return
  const mine=state.turn===me.id
  const current=state.players.find(p=>p.id===state.turn)
  const done=mine&&state.acted
  const turn=done?'Next turn starts automatically':mine?'Your turn':(current?.name||'Another detective')+'’s turn'
  if($('#wait')){
    $('#wait').textContent=done?'Lead filed · Next turn starts automatically.':turn+' · '+(mine?(me.count===18?'It’s '+clock(18)+'. Make your accusation.':'Search, interview or accuse.'):'Review your casebook while you wait.')
    $('#wait').classList.toggle('mine',mine)
  }
  for(const button of document.querySelectorAll('[data-op="accuse"],[data-op="confirm"]'))button.disabled=!canAct()
  for(const button of document.querySelectorAll('[data-op="lead"]'))button.disabled=!allowed(+button.dataset.index)
  $('#actions [data-op="accuse"]').hidden=done
  if($('#leadturn'))$('#leadturn').textContent=turn
  if($('#bookturn'))$('#bookturn').textContent=turn
  if($('#wallturn'))$('#wallturn').textContent=turn
}
function book(source){
  card=evidenceCard(state.clues,pencil)
  const grid=cardGrid(card,(op,text,cls,attrs,i)=>btn(op,text,cls,attrs+' data-index="'+i+'"'))
  const from=source==null?[]:card.sources[Math.floor(source/6)][source%6]
  const log=state.log.slice().reverse().map(e=>{
    const c=e.clue!=null?state.clues.find(x=>x.index===e.clue):null
    const what=isFact(e.lead)?'<p><em>'+factOf(e.lead).question+'</em> “'+factOf(e.lead).reply+'”</p>':'<p>'+places[e.lead].search+'</p>'
    return '<div class="note'+(c&&from.includes(c.index)?' linked':'')+'"><small>'+leadName(e.lead)+(isFact(e.lead)?' · Shared':' · Private')+'</small>'+what+(c?'<p>'+c.text+'</p><strong class="deduction">'+evidenceSummary(c)+'</strong>':'')+'</div>'
  }).join('')
  modal('book','Casebook','My leads · '+me.count+' / 18','<small id="bookturn"></small>'+btn('wall','Evidence wall','secondary')+'<p class="fine">'+cardGuide+'</p><div class="grid">'+grid+'</div><div id="history">'+(log||'No evidence yet.')+'</div>'+btn('accuse','Accuse','primary red'))
  showTurn()
  $('#history .linked')?.scrollIntoView({block:'nearest'})
}
function accuse(){
  modal('accuse','Make an accusation','Final decision','<p>Choose carefully. A wrong accusation ends your investigation.</p>'+names.map((group,k)=>'<label>'+categories[k]+'<select><option value="">Choose…</option>'+group.map((name,i)=>'<option value="'+i+'" '+(card.facts[k][i]===1?'disabled':card.marks[k][i]===2?'selected':'')+'>'+name+'</option>').join('')+'</select></label>').join('')+btn('confirm','Seal accusation','primary red')+btn('book','Review casebook','secondary'))
}
async function send(action,extra={}){
  if(stopped)return
  if(busy){
    if(action!=='poll'&&!queued)queued=[action,{round:state?.round,ply:state?.ply,...extra}]
    return
  }
  clearTimeout(timer);busy=true
  if(action!=='poll')error('')
  const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),6000)
  try{
    const reply=await fetch('/party',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({code,ticket,action,round:state?.round,ply:state?.ply,...extra}),signal:abort.signal})
    const data=await reply.json()
    $('#connection').textContent=''
    if(data.expired){stopped=true;dialog.close();$('#main').innerHTML='';$('#actions').hidden=true}
    if(data.state)display(data.state)
    if(data.join)join()
    if(data.error)error(data.error)
  }catch{
    $('#connection').textContent='Reconnecting… Check that you are on the same Wi-Fi as the TV.'
  }finally{
    busy=false;clearTimeout(timeout)
    if(queued){const next=queued;queued=null;send(...next)}
    else if(!stopped&&!document.hidden)timer=setTimeout(()=>send('poll'),state?1100:3500)
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-op]')
  if(!b||b.disabled)return
  const op=b.dataset.op,i=Number(b.dataset.index)
  if(op==='start'||op==='leave'||op==='again')return send(op)
  if(op==='fold'){folded=folded===state.lap+':'+state.chance?.id?'':state.lap+':'+state.chance?.id;lastRender='';display(state);return}
  if(op==='close'){dialog.close();delete dialog.dataset.view}
  else if(op==='portrait'){
    const player=state.players.find(p=>p.id===b.dataset.player)
    if(player?.portrait)modal('portrait',esc(player.name),'Detective · Dallas 1963','<img class="bigPortrait" src="/portraits/'+esc(player.id)+'.jpg" alt="Detective portrait">'+btn('close','Back','secondary'))
  }
  else if(op==='place')place(i)
  else if(op==='person')person(i)
  else if(op==='book')book()
  else if(op==='accuse'&&canAct())accuse()
  else if(op==='source')book(i)
  else if(op==='wall'){
    openWall(dialog,state,card,localStorage,()=>dialog.close(),()=>book(),i)
    showTurn()
  }
  else if(op==='mark'){
    const k=Math.floor(i/6),v=i%6,n=(pencil[k][v]+1)%3
    if(n===2&&!card.facts[k].includes(2))pencil[k]=pencil[k].map(a=>a===2?0:a)
    pencil[k][v]=n===2&&card.facts[k].includes(2)?0:n
    localStorage[storeKey+state.round]=JSON.stringify(pencil)
    const scroll=$('#history').scrollTop;book();$('#history').scrollTop=scroll
  }else if(op==='confirm'){
    const values=[...dialog.querySelectorAll('select')].map(el=>el.value)
    if(values.includes(''))return error('Choose all three answers.')
    send('accuse',{guess:values.map(Number)})
  }else if(op==='lead'&&allowed(i)){b.disabled=true;send('lead',{lead:i})}
})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)send('poll')})
send('poll')
