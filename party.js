import {randomInt} from 'node:crypto'
import {advanceTurn,finishLead,move,newPlayer,reset,view} from './game.js'
import {names,isFact,factOf,placeOfLead,PLACES} from './public/data.js'

function validJPEG(url,max){
  return typeof url==='string'&&url.length<=max&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(url)
}
const portraitPrompt='Paint one square portrait from this selfie in the style of Grand Theft Auto V loading-screen artwork: semi-realistic proportions, a gritty painterly digital illustration with heavy black ink contours and hatching, dramatic chiaroscuro sidelight with hot highlights and deep shadows, visible brush texture, a confident three-quarter pose and an intense expression. Use a slightly paler, sun-faded palette: softer and less saturated than the typical game art, like a print that has sat in the Texas sun. Preserve the person’s identity, age, features, complexion and hairstyle, and keep every real detail of the face: stubble, lines, skin texture, true age. Add glasses only if the person wears glasses in the photo. Tight head and shoulders, entire head visible, looking toward us. A 1963 Dallas detective on Friday, November 22, 1963: fedora, suit, white shirt and skinny tie. Downtown Dallas street with red-brick buildings in bright midday light behind. No text, letters, captions, logos or borders.'

// The TV is a public display, never a detective. The same table runs in Node
// and JavaScriptCore. Only the detective who searched a room gets its evidence.
export function createParty(now=Date.now,chances=true){
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const code=Array.from({length:6},()=>alphabet[randomInt(alphabet.length)]).join('')
  const game={players:[],code,number:1,narrate:true,chances,minPlayers:1}
  reset(game)
  let event=null,seq=0
  let draws=[]
  function preparePortrait(m){
    active()
    if(m.code!==code||typeof m.ticket!=='string'||!/^[a-f0-9]{32}$/.test(m.ticket))
      return {error:'Scan the current QR code.'}
    if(game.phase!=='lobby'||game.players.length>=6||game.players.some(p=>p.token===m.ticket))
      return {error:'Portraits are available before joining an open table.'}
    if(!validJPEG(m.photo,180000))return {error:'Choose a different photo.'}
    const time=now()
    draws=draws.filter(d=>time-d.time<3600000)
    if(draws.length>=12||draws.filter(d=>d.ticket===m.ticket).length>=2)
      return {error:'Portrait limit reached. You can still join the game.'}
    draws.push({ticket:m.ticket,time})
    // The host chooses the model and prompt. Only the resized selfie goes upstream.
    return {model:'google/gemini-nano-banana-3',modalities:['image','text'],image_config:{aspect_ratio:'1:1'},
      messages:[{role:'user',content:[{type:'text',text:portraitPrompt},{type:'image_url',image_url:{url:m.photo}}]}]}
  }
  function portrait(id){
    return game.players.find(p=>p.id===id)?.portrait?.split(',')[1]||''
  }
  function active(){
    const t=now()
    if(game.pending&&t>=game.pending.until){
      const {player,guess}=game.pending
      game.pending=null
      game.narrate=false
      game.acted=false
      move(game,player,{action:'accuse',guess,round:game.round,ply:game.ply},t)
      game.narrate=true
      event=null
    }
    for(const p of game.players)p.socket=t-p.last<18000
    if(game.phase==='lobby')game.players=game.players.filter(p=>t-p.last<90000)
    if(finishLead(game,t))event=null
    const current=game.players.find(p=>p.id===game.turn)
    if(!game.pending&&current&&t-current.last>=60000&&game.players.some(p=>p.socket&&!p.failed))advanceTurn(game,t)
    return game.players.find(p=>p.socket)
  }
  function screen(){
    const leader=active()
    if(event?.kind==='lead'&&!game.acted)event=null
    const {phase,players,number,result,solution}=game
    return {code,phase,number,unlocked:game.unlocked.slice(),lap:game.lap,chance:phase==='play'?game.chance:null,turn:game.turn,ply:game.ply,acted:game.acted,leader:leader?.id||'',result,event,
      players:players.map(p=>({id:p.id,name:p.name,portrait:!!p.portrait,room:p.room,online:p.socket,count:p.seen.length,failed:p.failed})),
      answer:phase==='end'?solution.map((v,k)=>names[k][v]):null}
  }
  function command(action){
    if(action==='start'){
      active()
      if(game.phase!=='lobby'||!game.players.length)throw Error('Waiting for detectives.')
      move(game,game.players[0],{action},now())
    }else if(action==='again'&&game.phase==='end'){
      move(game,game.players[0],{action},now())
      event=null
    }else throw Error('This command is unavailable.')
  }
  function request(m){
    try{
      active()
      if(m.code!==code)return {expired:true,error:'Scan the current QR code on the TV.'}
      if(!/^[a-f0-9]{32}$/.test(m.ticket)||typeof m.ticket!=='string')throw Error('Invalid ticket.')
      let p=game.players.find(p=>p.token===m.ticket)
      if(!p){
        if(m.action!=='join')return {join:true,phase:game.phase,code}
        if(game.phase!=='lobby')throw Error('This game has started. Join the next case.')
        const name=String(m.name??'').trim().replace(/\s+/g,' ')
        if(!name||name.length>16)throw Error('Choose a name of 1–16 characters.')
        if(game.players.length>=6)throw Error('The table is full.')
        if(game.players.some(q=>q.name.toLowerCase()===name.toLowerCase()))throw Error('That name is taken.')
        p=newPlayer(name);p.token=m.ticket
        if(validJPEG(m.portrait,34000))p.portrait=m.portrait
        game.players.push(p)
      }
      p.last=now()
      const leader=active()
      if(m.action==='leave'&&game.phase==='lobby'){
        game.players=game.players.filter(q=>q!==p)
        return {join:true,phase:'lobby',code}
      }
      if(m.action==='start'||m.action==='again'){
        if(p!==leader)throw Error('Only the lead detective can do that.')
        command(m.action)
      }else if(['lead','accuse'].includes(m.action)){
        if(game.pending)throw Error('The accusation is being read.')
        if(m.round!==game.round)throw Error('A new case has opened.')
        move(game,p,m,now())
        const lead=m.action==='lead'?m.lead:-1
        event={seq:++seq,name:p.name,kind:m.action,lead,place:lead>=0?placeOfLead(lead):-1}
        if(game.pending)event.guess=game.pending.guess
        if(lead>=0&&isFact(lead)){
          const f=factOf(lead)
          Object.assign(event,{fact:lead-PLACES,person:f.person,question:f.question,reply:f.reply})
        }
      }else if(!['join','poll'].includes(m.action))throw Error('Unknown action.')
      const state=view(game,p)
      state.players.forEach((item,i)=>{item.portrait=!!game.players[i].portrait})
      state.lead=leader===p
      state.reading=game.pending?event.name:null
      return {state}
    }catch(error){return {error:error.message}}
  }
  return {screen,command,request,preparePortrait,portrait}
}
