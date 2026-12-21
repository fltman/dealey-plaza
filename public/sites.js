// Every place has a close-up miniature of its own on a 16 × 10 plinth
// (x −8…8, z −5…5, ground at y 0), built with the same primitives and street
// furniture as the Dealey Plaza model in scene.js. The camera looks in from
// +z, slightly from the right, so backs are at −z.
// The builders live in three files: sites-plaza.js (the places in Dealey
// Plaza), sites-dallas.js (downtown, Parkland, Love Field), sites-oakcliff.js (Oak Cliff and
// the nightclubs) and sites-far.js (Irving, Fort
// Worth, New Orleans, Mexico City and Bethesda).
// spot: where the detectives stand [x,y,z,spread axis]; anchor: the label.
import {plazaLayout,plazaSites} from './sites-plaza.js'
import {dallasLayout,dallasSites} from './sites-dallas.js'
import {oakcliffLayout,oakcliffSites} from './sites-oakcliff.js'
import {farLayout,farSites} from './sites-far.js'
export const siteLayout={...plazaLayout,...dallasLayout,...oakcliffLayout,...farLayout}

export function buildSite(id,k){
 const {T,PI,box,cyl,orb,shade,glow,light,place,shape,slab,bank,windowGrid,facadeBlock,streetLamp,tree,railing,car,sign,door,chimney,rnd}=k
 const {ink,slate,copper,iron,snow,warm,coldglass,wood,gold}=k.colours
 const roofGeo=new T.CylinderGeometry(.08,.7071,1,4,1).rotateY(PI/4)
 const roof=(x,y,z,w,h,d,c=slate)=>shape(roofGeo,x,y,z,w,h,d,c)
 // A bystander, a 1963 Dallas police car (black and white, one red roof
 // lamp) and its lamp: the kit versions from scene.js. figure() also takes
 // s (scale), dress, legs, hair and pose ('point','camera','umbrella',
 // 'wave','sit','lie').
 const {figure,beacon,police}=k
 // A doll's-house cut through a building: floor, a back and a left wall at
 // full height, the other two sawn off low, and a strip of street in front.
 function room({wall,dado=wall,floor,height=2.6}){
   slab(-8,8,3.4,5,.04,'snow')
   box(0,.06,3.45,16,.12,.1,0xbdb8ac)
   slab(-7.6,7.6,-4.6,3.3,.1,'',floor)
   box(0,height/2,-4.45,15.2,height,.3,wall)
   box(-7.45,height/2,-.65,.3,height,7.9,wall)
   box(0,.45,-4.29,14.9,.9,.02,dado)
   box(-7.29,.45,-.65,.02,.9,7.6,dado)
   box(0,.3,3.15,15.2,.6,.3,0x8a8f94)
   box(7.45,.3,-.65,.3,.6,7.9,0x8a8f94)
   // The sawn edges read as a section drawing.
   for(const [x,z,w,d] of [[0,-4.45,15.2,.3],[-7.45,-.65,.3,7.9]])box(x,height+.01,z,w,.02,d,0xd8d0c0)
   for(const [x,z,w,d] of [[0,3.15,15.2,.3],[7.45,-.65,.3,7.9]])box(x,.61,z,w,.02,d,0xd8d0c0)
   // Soft daylight bounce from the ceiling that was sawn away.
   for(const x of [-4.4,0,4.4])light(x,3.0,-1.4,5.5,0xc4bcae)
 }
 function pendant(x,z,y=2.0,colour=0xffc884,power=8.5){
   box(x,(y+2.7)/2,z,.015,2.7-y,.015,ink)
   cyl(x,y+.05,z,.22,.14,0x2c3a30,.25,'',14)
   orb(x,y-.03,z,.08,warm,'lit')
   glow(x,y-.1,z,2.8,colour,.45)
   light(x,y-.25,z,power,colour)
 }
 function chair(x,z,a=0,c=0x6b4a32){
   place(x,.1,z,a,()=>{
     box(0,.42,0,.42,.05,.42,c)
     box(0,.72,-.19,.42,.5,.05,c)
     for(const [u,v] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])box(u,.2,v,.04,.42,.04,ink)
   })
 }
 function table(x,z,w,d,c=wood,h=.68){
   box(x,.1+h,z,w,.06,d,c)
   for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]])box(x+u*(w/2-.08),.1+h/2,z+v*(d/2-.08),.06,h,.06,ink)
 }
 // A street in close-up: a pavement in front of the facades (z0…z1), the
 // roadway with its kerb in front of that, out to the front edge.
 function avenue(z0,z1){
   slab(-8,8,-5,z0,.04,'snow')
   slab(-8,8,z1,5,.02,'roadx')
   slab(-8,8,z0,z1,.07,'snow')
   box(0,.04,z1,16,.09,.07,0xbdb8ac)
 }
 function shopWindow(x,z,w,c){
   box(x,.62,z,w,.95,.04,c,'lit')
   for(let u=x-w/2;u<=x+w/2+.01;u+=w/5)box(u,.62,z+.03,.05,.95,.03,ink)
   // Lights left on inside, faint against the daylight.
   glow(x,.7,z+.3,3,0xffc983,.18);light(x,.8,z+.7,3,0xffc983)
 }
 function thread(x0,y0,x1,y1,z){
   box((x0+x1)/2,(y0+y1)/2,z,Math.hypot(x1-x0,y1-y0),.02,.01,0xc0281e,'',0,Math.atan2(y1-y0,x1-x0))
 }

 // Everything a builder in sites-*.js can use: the city kit from scene.js
 // plus the helpers above.
 const h={...k,roof,figure,beacon,police,room,pendant,chair,table,avenue,shopWindow,thread}
 const build={...plazaSites(h),...dallasSites(h),...oakcliffSites(h),...farSites(h)}
 build[id]?.()
}
