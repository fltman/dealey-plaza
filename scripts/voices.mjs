// English voices for Dealey Plaza, with ElevenLabs.
//   (set -a; source ~/.zprofile; set +a; node scripts/voices.mjs [f12 intro charge3 …])
// Writes public/audio/{intro,charge<n>,f<j>}.mp3. Every clip is transcribed back
// with ElevenLabs Scribe and compared with the script; a clip that drifts is redone.
// The key is read only from the environment (ELEVENLABS_API_KEY) and never printed.
import {writeFileSync,mkdtempSync,readFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {brief,suspectStatement,weaponStatement,placeStatement,world} from '../public/data.js'

const key=process.env.ELEVENLABS_API_KEY
if(!key)throw Error('ELEVENLABS_API_KEY is missing from the environment.')
const MODEL=process.env.MODEL||'eleven_v4'

// Things TTS reads badly.
const say=t=>t
  .replace(/12:30 PM/g,'twelve thirty')
  .replace(/\bPM\b/g,'P M').replace(/\bAM\b/g,'A M')
  .replace(/\bC2766\b/g,'C twenty-seven sixty-six')
  .replace(/\b7\.65\b/g,'seven sixty-five').replace(/\b6\.5 ?mm\b/g,'six point five millimeter')
  .replace(/\bTSBD\b/g,'Book Depository')
  .replace(/\bAR-15\b/g,'A R fifteen')
  .replace(/\bCE 399\b/g,'C E three ninety-nine')
  .replace(/\bSS-100-X\b/g,'S S one hundred X')
  .replace(/(\d+)–(\d+)/g,'$1 to $2')
  .replace(/ · /g,'. ')
const cap=t=>t[0].toUpperCase()+t.slice(1)

// Stock and designed voices from the account's own library. No clones of real people.
const V={
  narrator:'QMJTqaMXmGnG8TCm8WQG', // vintage American radio announcer
  flint:'qAZH0aMXY8tw1QufPN0D',roger:'CwhRBWXzGAHq8TQ4Fs17',callum:'N2lVS1w4EtoT3dr4eOWO',eric:'cjVigY5qzO86Huf0OWal',
  will:'bIHbv24MWmeRgasZH58o',liam:'TX3LPaxmHKxFdv7VOQHJ',chris:'wIVKcZbkr7yia2bPb1Hm',anthony:'sjwRAsCdMJodJszgJ6Ks',
  mark:'1SM7GgM6IMuvQlz2BwM3',carter:'qNkzaJoHLLdpvgh5tISm',mathew:'x3keOIw4qFkhll7y5K0m',drew:'wgHvco1wiREKN0BdyVx5',
  agent:'aaeVekUz4m7qdxOPvi8u',midwest:'2GgC9jfHJU0wTwXDDKck',baritone:'RcSXVCJwddjBz5yU78wo',pilot:'SxRRBZlr4XPLkJIhGlbB',
  twang:'gqMgNrzSEEyqEnwRIgtc',velvet:'5vf35lVqEP8pzmHqQuoe',curt:'hU1ratPhBTZNviWitzAh',mrp:'od84OdVweqzO3t6kKlWT',
  sarah:'EXAVITQu4vr4xnSDxMaL',bella:'hpp4J3VqNfWAUOO0d1Us',matilda:'XrExE9yKIg1WjnnlVkGX',maryanne:'rCuVrCHOUMY3OwyJBJym',
  tiffany:'t7jjqLOG6kzCY6SckkfL',texas:'l8onn1Da1cqQte2P3R2W',midwestgirl:'krva4gvX481ibMlwoHDf',jessica:'cgSgspJ2msm6clMCkdW9',kaley:'vY7jMt4Cbubxeq9O5Qsj',
}
const fixed={
  zapruder:'flint',brennan:'roger',jean_hill:'jessica',holland:'carter',tague:'will',moorman:'sarah',newman:'liam',
  baker:'chris',truly:'mrp',bowers:'baritone',perry:'eric',mcclelland:'mathew',tomlinson:'mark',landis:'drew',
  roberts:'texas',markham:'maryanne',brewer:'anthony',oswald:'curt',fritz:'carter',ruby:'callum',carlin:'kaley',
  nellie_connally:'matilda',jesse_curry:'velvet',acquilla_clemmons:'midwestgirl',roger_craig:'twang',julia_ann_mercer:'sarah',
  umbrella_man:'mathew',roy_kellerman:'agent',william_greer:'baritone',henry_wade:'roger',sylvia_odio:'tiffany',
  david_ferrie:'pilot',guy_banister:'velvet',carlos_marcello:'callum',jim_garrison:'midwest',richard_carr:'will',
  marguerite_oswald:'bella',abraham_bolden:'mark',
}
const male=['roger','carter','eric','will','mark','mathew','drew','agent','baritone'],female=['sarah','bella','matilda','maryanne','tiffany']
const text=JSON.parse(readFileSync(new URL('../content/world-text.json',import.meta.url),'utf8'))
let mi=0,fi=0
const voiceOf=world.people.map(p=>{
  if(p.voice==='akt')return 'narrator'
  if(fixed[p.id])return fixed[p.id]
  return (text.people[p.id]?.gender==='f')?female[fi++%female.length]:male[mi++%male.length]
})

const lines=[['intro','narrator',say(brief)],['charge0','narrator','The investigation concludes.']]
;[suspectStatement,weaponStatement,placeStatement].forEach((group,k)=>group.forEach((s,i)=>lines.push(['charge'+(1+k*6+i),'narrator',cap(say(s))+'.'])))
world.facts.forEach((f,j)=>lines.push(['f'+j,voiceOf[f.person],say(f.reply)]))

const norm=t=>t.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()
function close(a,b){
  const x=norm(a).split(' '),y=new Set(norm(b).split(' '))
  return x.filter(w=>y.has(w)).length/x.length
}
async function api(path,init,tries=4){
  for(let i=0;;i++){
    const r=await fetch('https://api.elevenlabs.io'+path,{...init,headers:{'xi-api-key':key,...init.headers}})
    if(r.ok)return r
    if(i>=tries||![429,500,502,503].includes(r.status))throw Error(path.split('?')[0]+' '+r.status+' '+(await r.text()).slice(0,200))
    await new Promise(res=>setTimeout(res,2000*2**i))
  }
}
async function speak(voice,words){
  const r=await api('/v1/text-to-speech/'+V[voice]+'?output_format=mp3_44100_128',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({text:words,model_id:MODEL,language_code:'en',voice_settings:{stability:.5,similarity_boost:.75}})})
  return Buffer.from(await r.arrayBuffer())
}
async function transcribe(file){
  const form=new FormData()
  form.append('model_id','scribe_v1');form.append('language_code','eng')
  form.append('file',new Blob([readFileSync(file)],{type:'audio/mpeg'}),'clip.mp3')
  const r=await api('/v1/speech-to-text',{method:'POST',body:form})
  return (await r.json()).text||''
}

const only=process.argv.slice(2)
const tmp=mkdtempSync(join(tmpdir(),'voices-'))
const todo=lines.filter(([name])=>only.length?only.includes(name):!existsSync('public/audio/'+name+'.mp3')||process.env.ALL)
console.log(todo.length+' clips with '+MODEL)
let failed=0
await Promise.all(Array.from({length:3},async()=>{
  while(todo.length){
    const [name,voice,words]=todo.shift()
    let best
    for(let attempt=0;attempt<3;attempt++){
      const raw=join(tmp,name+'-'+attempt+'.mp3')
      writeFileSync(raw,await speak(voice,words))
      const said=await transcribe(raw)
      const score=Math.min(close(words,said),close(said,words)+.05)
      if(!best||score>best.score)best={raw,said,score}
      if(score>.88)break
    }
    execFileSync('ffmpeg',['-loglevel','error','-y','-i',best.raw,'-af','silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.25,loudnorm=I=-16:TP=-1.5','-ar','44100','-b:a','96k','public/audio/'+name+'.mp3'])
    const ok=best.score>.88
    if(!ok)failed++
    console.log((ok?'ok  ':'WARN')+' '+name+' '+voice+' '+best.score.toFixed(2)+(ok?'':' | heard: '+best.said))
  }
}))
process.exit(failed?1:0)
