// Development only: render the city or one place's miniature without the game.
// preview.html?place=<id>  (no id = the city overview)
import {startScene} from './scene.js'
import {world} from './data.js'
const q=new URLSearchParams(location.search)
const scene=startScene(()=>{})
const id=q.get('place')
if(id){
  const i=world.places.findIndex(p=>p.id===id)
  if(i<0)document.title='unknown place '+id
  else setTimeout(()=>scene.focus(i),50)
}
