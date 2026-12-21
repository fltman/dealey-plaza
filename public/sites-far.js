// Close-up miniatures away from Dallas: Irving, Fort Worth, Bethesda, Mexico
// City and New Orleans. See sites.js for the plinth and the helper kit.
export const farLayout={
 irving_paine_house:{spot:[3.4,.07,1.1,'x'],anchor:[-3.2,2.8,-1.6]},
 hotel_texas:{spot:[-.6,.11,1.4,'x'],anchor:[-2.8,3.0,-.4]},
 bethesda_naval:{spot:[-3.6,.11,1.7,'x'],anchor:[1.6,4.0,-3.6]},
 mexico_city_embassies:{spot:[0,.09,1.0,'x'],anchor:[0,2.9,-2.6]},
 camp_street_544:{spot:[-2.6,.09,1.4,'x'],anchor:[-3.4,3.9,-1.4]},
 camp_street_office:{spot:[.2,.11,1.4,'x'],anchor:[-2.4,3.0,-.6]},
 garrison_office:{spot:[-.8,.11,1.4,'x'],anchor:[3.6,3.0,-.4]},
 marcello_estate:{spot:[2.4,.07,1.0,'x'],anchor:[-2.6,3.2,-1.4]},
}
export function farSites(h){
 const {T,PI,sin,cos,rnd,box,cyl,orb,shade,glow,light,place,shape,slab,windowGrid,facadeBlock,streetLamp,tree,railing,car,sign,door,chimney,
   roof,figure,beacon,police,room,pendant,chair,table,avenue,shopWindow,thread}=h
 const {ink,slate,copper,iron,plaster,stone,snow,sodium,warm,coldglass,brass,gold,cream,ruby,wood,trim}=h.colours
 const cut=0xd8d0c0, steel=0xa9b1b6, paper=0xf1ecdc

 // A full pixel font for painted and lit lettering (the kit's sign() lacks
 // C, H, W, Y and the digits).
 const font={A:'.##.|#..#|####|#..#|#..#',B:'###.|#..#|###.|#..#|###.',C:'.###|#...|#...|#...|.###',D:'###.|#..#|#..#|#..#|###.',
  E:'####|#...|###.|#...|####',F:'####|#...|###.|#...|#...',G:'.##.|#...|#.##|#..#|.##.',H:'#..#|#..#|####|#..#|#..#',I:'###|.#.|.#.|.#.|###',
  J:'..##|...#|...#|#..#|.##.',K:'#..#|#.#.|##..|#.#.|#..#',L:'#...|#...|#...|#...|####',M:'#...#|##.##|#.#.#|#...#|#...#',
  N:'#..#|##.#|#.##|#..#|#..#',O:'.##.|#..#|#..#|#..#|.##.',P:'###.|#..#|###.|#...|#...',Q:'.##.|#..#|#..#|#.##|.###',
  R:'###.|#..#|###.|#.#.|#..#',S:'.###|#...|.##.|...#|###.',T:'###|.#.|.#.|.#.|.#.',U:'#..#|#..#|#..#|#..#|.##.',
  V:'#...#|#...#|.#.#.|.#.#.|..#..',W:'#...#|#...#|#.#.#|##.##|#...#',X:'#...#|.#.#.|..#..|.#.#.|#...#',Y:'#...#|.#.#.|..#..|..#..|..#..',
  Z:'####|...#|.##.|#...|####',0:'.##.|#..#|#..#|#..#|.##.',1:'.#.|##.|.#.|.#.|###',2:'###.|...#|.##.|#...|####',3:'###.|...#|.##.|...#|###.',
  4:'#..#|#..#|####|...#|...#',5:'####|#...|###.|...#|###.',6:'.##.|#...|###.|#..#|.##.',7:'####|...#|..#.|.#..|.#..',8:'.##.|#..#|.##.|#..#|.##.',
  9:'.##.|#..#|.###|...#|.##.','.':'.|.|.|.|#','-':'...|...|###|...|...','!':'#|#|#|.|#'}
 function say(text,x,y,z,a,px,c,mat='lit'){
   const rows=[...text].map(ch=>font[ch]?.split('|'))
   const width=rows.reduce((s,r)=>s+(r?r[0].length+1:2),-1)
   place(x,y,z,a,()=>{
     let cx=-width*px/2
     for(const r of rows){
       if(!r){cx+=2*px;continue}
       r.forEach((row,j)=>[...row].forEach((on,i)=>{if(on==='#')box(cx+(i+.5)*px,(4-j)*px,0,px*.86,px*.86,.012,c,mat)}))
       cx+=(r[0].length+1)*px
     }
   })
 }
 // A gable roof: a triangular prism filling a unit box, ridge along local x.
 const gableGeo=new T.CylinderGeometry(1,1,1,3).rotateZ(-PI/2).rotateX(PI/6).scale(1,1/1.5,1/Math.sqrt(3)).translate(0,-1/6,0).toNonIndexed()
 gableGeo.computeVertexNormals()
 const gable=(x,y,z,w,hh,d,c,a=0)=>shape(gableGeo,x,y,z,w,hh,d,c,'',a)
 // A person with a choice of hat: fedora (colour), a flat cap, or bare hair.
 function person(x,z,{coat=0x24262b,legs=0x15161a,hat=0x18181c,cap=0,hair=0,y=0,a=0,skin=0xc29a7c}={}){
   place(x,y,z,a,()=>{
     shade(0,0,.62,.62,.03)
     for(const s of [-.07,.07])box(s,.2,0,.09,.4,.11,legs)
     cyl(0,.64,0,.19,.52,coat,.72,'',10)
     for(const s of [-1,1])box(s*.2,.62,0,.08,.42,.1,coat,'',0,s*.12)
     orb(0,.98,0,.1,skin)
     if(hair)orb(0,1.015,-.02,.105,hair,'',.075,.1)
     if(cap)cyl(0,1.06,0,.105,.07,cap,1,'',10)
     else if(hat){cyl(0,1.07,0,.09,.09,hat,1,'',10);cyl(0,1.03,0,.16,.015,hat,1,'',12)}
   })
 }
 // A long sedan with tail fins: Cadillacs, Lincolns, the Navy ambulance.
 function limo(x,z,a,c,len=2.6){
   place(x,0,z,a,()=>{
     shade(0,0,1.3,len+.45)
     box(0,.32,0,.9,.3,len,c)
     box(0,.56,-.1,.82,.26,len*.46,c)
     box(0,.57,-.1,.84,.2,len*.42,0x1c2a35,'lit')
     box(0,.71,-.1,.82,.03,len*.48,c)
     for(const s of [-1,1]){box(0,.2,s*(len/2+.02),.94,.1,.06,0x9fa4a8);box(s*.455,.38,0,.01,.03,len*.92,0xc9ced2);box(s*.37,.5,-len/2+.32,.06,.1,.62,c)}
     for(const s of [-1,1])for(const b of [-len*.31,len*.31])cyl(s*.44,.15,b,.15,.1,ink,1,'',12,PI/2)
     for(const s of [-1,1]){box(s*.3,.33,len/2,.2,.1,.03,0xfff3d0,'lit');box(s*.34,.4,-len/2,.1,.14,.03,0xd2382c,'lit')}
   })
 }
 // A broad-leaved tree in autumn or summer leaf.
 function leafy(x,z,s=1,c=0x8a6a2c,y=.04){
   shade(x,z,1.8*s,1.8*s,y+.02)
   cyl(x,y+.6*s,z,.09*s,1.2*s,0x3a2c22,.7,'',8)
   for(const [u,v,w,r] of [[0,1.55,0,.62],[-.4,1.3,.2,.48],[.42,1.35,-.1,.5],[.1,1.25,.42,.44],[-.1,1.9,-.15,.42]])
     orb(x+u*s,y+v*s,z+w*s,r*s,c+(rnd()<.5?0x0a0804:0),'',r*s*.8)
 }
 function shrub(x,z,r=.3,c=0x3e4a2c,y=.04){orb(x,y+r*.55,z,r,c,'',r*.7)}
 // A fan palm: a leaning trunk and drooping fronds.
 function palm(x,z,hh=2.6,y=.04){
   shade(x,z,1.3,1.3,y+.02)
   cyl(x,y+hh/2,z,.07,hh,0x6a5a48,.75,'',8)
   for(let i=0;i<8;i++)place(x,y+hh,z,i*PI/4,()=>box(0,-.12,.42,.1,.02,.85,0x4a6a34,'',0,0,.35))
   orb(x,y+hh,z,.12,0x5a4a30)
 }
 // A bald cypress: flared buttress, knees, flat pads and hanging moss.
 function cypress(x,z,s=1,y=.04){
   shade(x,z,1.6*s,1.6*s,y+.02)
   cyl(x,y+.22*s,z,.32*s,.44*s,0x5a4a3a,.4,'',10)
   cyl(x,y+1.5*s,z,.12*s,2.6*s,0x5e4c3c,.5,'',8)
   for(let k=0;k<4;k++){const a=k*1.7+rnd();cyl(x+cos(a)*.55*s,y+.1,z+sin(a)*.55*s,.05,.24,0x5a4a3a,.2,'',6)}
   for(const [u,v,w,r] of [[0,2.85,0,.42],[-.35,2.5,.15,.4],[.35,2.6,-.12,.42],[.1,2.2,.35,.38],[-.2,1.95,-.3,.34],[.3,1.75,.2,.3]]){
     orb(x+u*s,y+v*s,z+w*s,r*s,0x45542f,'',.16*s,r*s*.85)
     for(let m=0;m<3;m++){const a=m*2.1+rnd(),l=(.45+rnd()*.45)*s
       box(x+(u+cos(a)*r*.6)*s,y+v*s-l/2-.06,z+(w+sin(a)*r*.6)*s,.045,l,.045,0xaab09a)}
   }
 }
 function pole(x,z,hh,y=0){cyl(x,y+hh/2,z,.025,hh,0xc0c4c8,1,'',6);orb(x,y+hh+.03,z,.04,gold)}
 // Flags fly from the pole at (x,z) toward +x, top edge at y.
 function cubanFlag(x,y,z,k=1.5){
   for(let i=0;i<5;i++)box(x+.38*k,y-(.04+i*.08)*k,z,.7*k,.08*k,.02,i%2?0xf2f0ea:0x1f3f8a)
   for(let i=0;i<9;i++){const d=Math.abs(i-4)/4;box(x+(.03+(1-d)*.13)*k,y-(.02+i*.045)*k,z+.012,(.04+(1-d)*.26)*k,.046*k,.01,0xc8202a)}
   box(x+.1*k,y-.2*k,z+.02,.05*k,.05*k,.01,0xffffff)
 }
 function sovietFlag(x,y,z,k=1.5){
   box(x+.38*k,y-.2*k,z,.7*k,.4*k,.02,0xc41e1e)
   box(x+.14*k,y-.08*k,z+.012,.07*k,.06*k,.01,0xf2c230);box(x+.14*k,y-.02*k,z+.012,.03*k,.03*k,.01,0xf2c230)
 }
 function usFlag(x,y,z,w=.7){
   for(let i=0;i<7;i++)box(x+.02+w/2,y-.03-i*.057,z,w,.057,.02,i%2?0xf2f0ea:0xb22234)
   box(x+.02+w*.2,y-.1,z+.012,w*.4,.2,.01,0x23306a)
 }
 // A chalk or ink stroke on a wall facing +z (thread() is always red).
 const stroke=(x0,y0,x1,y1,z,c=0xe8e6dc,w=.025)=>box((x0+x1)/2,(y0+y1)/2,z,Math.hypot(x1-x0,y1-y0),w,.008,c,'lit',0,Math.atan2(y1-y0,x1-x0))
 function picture(x,y,z,w,hh,c,c2){
   box(x,y,z,w+.12,hh+.12,.04,0xb08a42)
   box(x,y,z+.025,w,hh,.01,c)
   box(x+w*.12,y-hh*.12,z+.032,w*.45,hh*.4,.005,c2)
 }

 return {
 // ---------- Ruth Paine's house, 2515 West Fifth Street, Irving ----------
 irving_paine_house(){
   const sid=0xc7bc9e,brick=0x8c4b38
   slab(-8,8,-5,2.2,.04,'',0x8b8450)
   slab(-8,8,2.2,2.85,.08,'snow')
   box(0,.045,2.87,16,.09,.06,0x9aa0a6)
   slab(-8,8,2.9,5,.03,'roadx',0xdde2e8)
   slab(1.45,5.35,-.55,2.2,.06,'snow')
   slab(-2.85,-2.25,-1.1,2.2,.055,'snow')
   // The ranch house: brick skirt, siding, a long low gable.
   box(-3.2,.05,-2.8,8.8,.1,3.4,0x77746c)
   box(-3.2,.72,-2.8,8.6,1.25,3.2,sid)
   box(-3.2,.35,-1.18,8.62,.5,.04,brick)
   gable(-3.2,1.72,-2.8,9.3,.75,3.95,0x5b4b42)
   for(const [x,w] of [[-6.4,.9],[-4.7,1.5],[-.8,.9]]){
     box(x,.86,-1.17,w,.55,.03,0x26343e,'lit')
     box(x,.86,-1.15,w,.04,.03,0xeeeae0);box(x,.86,-1.15,.04,.55,.03,0xeeeae0)
     box(x,.57,-1.12,w+.16,.05,.1,0xeeeae0)
     for(const s of [-1,1])box(x+s*(w/2+.13),.86,-1.16,.2,.6,.03,0x2f4a3c)
   }
   box(-2.55,.62,-1.16,.5,1.0,.04,0x6e2a22);orb(-2.38,.6,-1.13,.025,brass)
   box(-2.55,.09,-.95,.9,.08,.45,0x9a978f)
   orb(-2.95,1.12,-1.12,.05,warm,'lit')
   for(const x of [-7.1,-6.0,-5.4,-4.1,-3.4,-1.7,-.2,.6])shrub(x,-.85,.26+rnd()*.1)
   // The attached garage, roof sawn away: the blanket lies on the floor.
   slab(1.3,5.5,-4.3,-.6,.075,'',0x9a978f)
   box(3.4,.7,-4.3,4.4,1.3,.2,sid)
   box(1.2,.7,-2.5,.2,1.3,3.8,sid)
   box(5.5,.3,-2.5,.2,.5,3.8,sid)
   for(const x of [1.45,5.35])box(x,.3,-.7,.5,.5,.2,sid)
   for(const [x,z,w,d,y] of [[3.4,-4.3,4.4,.2,1.355],[1.2,-2.5,.2,3.8,1.355],[5.5,-2.5,.2,3.8,.555],[1.45,-.7,.5,.2,.555],[5.35,-.7,.5,.2,.555]])box(x,y,z,w,.01,d,cut)
   box(1.85,1.25,-2.0,1.1,.05,.05,0x6a5240)
   box(2.35,1.15,-2.0,.012,.2,.012,ink);orb(2.35,1.03,-2.0,.06,warm,'lit')
   glow(2.35,1.0,-2.0,2.2,0xffd08a,.5);light(2.9,.95,-2.0,6.5,0xffcf86)
   // Green-and-brown blanket, rolled and tied, nothing inside it now.
   cyl(3.1,.245,-2.0,.17,1.3,0x4f5c34,1,'',14,PI/2)
   for(const u of [-.5,-.2,.1,.4])cyl(3.1+u,.245,-2.0,.176,.09,0x6b4a2a,1,'',14,PI/2)
   for(const u of [-.35,.28])cyl(3.1+u,.245,-2.0,.18,.025,0xd8c9a0,1,'',14,PI/2)
   box(3.2,.085,-1.66,1.15,.012,.36,0x4f5c34,'',.05)
   for(const u of [-.3,.15])box(3.2+u,.092,-1.66,.09,.006,.36,0x6b4a2a,'',.05)
   // Workbench, pegboard, Marina's boxes and duffel bags.
   table(4.3,-3.9,1.8,.5,0x7a5a3a,.75)
   box(4.3,1.2,-4.19,1.7,.5,.02,0xa88a5a)
   for(const [u,v,w,hh] of [[-.6,.05,.06,.3],[-.3,0,.3,.06],[0,.08,.05,.26],[.3,-.05,.18,.18],[.6,.05,.04,.3]])box(4.3+u,1.2+v,-4.17,w,hh,.01,ink)
   box(3.75,.92,-3.85,.16,.12,.14,0x3a3f44)
   cyl(4.8,.92,-3.9,.08,.12,0x8a2e24,1,'',10)
   for(const [x,z,n] of [[1.75,-3.95,3],[2.3,-3.95,2],[1.75,-3.35,2]])for(let i=0;i<n;i++)box(x,.3+i*.44,z,.48,.42,.48,[0xa47c4c,0x8c6a40,0xb48a58][(i+n)%3],'',(rnd()-.5)*.15)
   orb(2.0,.33,-2.7,.3,0x5a5a3a,'',.24,.22);orb(2.05,.28,-2.2,.25,0x4e4e34,'',.2,.2)
   for(const [x,z] of [[5.05,-1.3],[5.15,-1.05],[4.95,-1.0]])cyl(x,.18,z,.09,.2,[0x8a3a2a,0x3a5a7a,0xc9b48a][Math.floor(rnd()*3)],1,'',10)
   // Frazier's '54 Chevrolet at the curb, the mailbox, the oak.
   car(-3.8,3.45,PI/2,0x41505a)
   cyl(1.05,.45,2.45,.03,.8,0x4a4a4a,1,'',6);box(1.05,.88,2.45,.22,.16,.36,0x2a2c30)
   say('2515',.93,.83,2.45,-PI/2,.018,0xf2f0ea,'')
   leafy(-6.6,.7,1.25,0x9a5a24);leafy(7.0,-1.9,1.1,0x8a6a2a);leafy(6.9,1.2,.8,0xa0782c)
   person(-2.55,-.75,{coat:0x5c6e8a,hat:0,hair:0x6a5038})
   person(-4.9,.9,{coat:0x8a4a44,hat:0,hair:0x5a3a22,a:.3})
   place(-4.45,0,1.05,.3,()=>{cyl(0,.34,0,.12,.34,0x4a6a8a,.75,'',8);orb(0,.58,0,.08,0xd2a888);for(const s of [-.05,.05])box(s,.1,0,.06,.2,.07,ink)})
   person(-2.2,2.5,{coat:0x3a3a40,hat:0,hair:0x2a1a12,a:-.5})
 },

 // ---------- Hotel Texas, Fort Worth: Suite 850, the morning of the 22nd ----------
 hotel_texas(){
   room({wall:0xd6c7a4,dado:0xb39c76,floor:0x7a6a55})
   box(-.6,.105,-1.3,10.5,.01,5.4,0x7c3a32)
   for(const [x,z,w,d] of [[-.6,-4.0,10.3,.06],[-.6,1.4,10.3,.06],[-5.8,-1.3,.06,5.4],[4.6,-1.3,.06,5.4]])box(x,.112,z,w,.006,d,0xc9a24a)
   // The window onto the car park, where he spoke to the crowd at 8:45.
   const wx=1.6
   box(wx,1.68,-4.287,3.0,1.46,.01,0xc6cfd4,'lit')
   box(wx,1.3,-4.28,3.0,.7,.006,0x777c80,'lit')
   for(const [u,w,hh] of [[-1.2,.5,.26],[-.6,.4,.18],[.3,.7,.3],[1.1,.5,.22]])box(wx+u,1.72+hh/2,-4.281,w,hh,.006,0x8f9498,'lit')
   box(wx,1.66,-4.28,3.0,.06,.006,0x5d6266,'lit')
   box(wx-.3,1.27,-4.275,.62,.1,.004,0x6a5038,'lit')
   for(const [u,c] of [[-.2,0xb8302c],[0,0xf2f0ea],[.2,0x2a3f8a]])box(wx-.3+u,1.205,-4.273,.2,.04,.004,c,'lit')
   box(wx-.3,1.35,-4.273,.03,.06,.004,0x15161a,'lit')
   for(let i=0;i<90;i++){const a=rnd()*PI*2,r=Math.sqrt(rnd())
     const u=-.3+cos(a)*r*1.15,v=1.14+sin(a)*r*.2+.05
     if(Math.abs(u+.3)<.34&&v>1.19)continue
     box(wx+u,v,-4.272,.035,.035,.004,rnd()<.12?[0x9a2a2a,0x2a4a7a,0xd8c060][i%3]:0x24262c,'lit')}
   for(const u of [-1.5,0,1.5])box(wx+u,1.65,-4.26,.06,1.5,.04,0xece6d8)
   for(const v of [.92,1.66,2.4])box(wx,v,-4.26,3.06,.06,.04,0xece6d8)
   box(wx,.88,-4.15,3.3,.06,.28,0xece6d8)
   box(wx,2.52,-4.2,4.4,.18,.2,0xa8822e)
   for(const s of [-1,1])box(wx+s*1.85,1.65,-4.18,.5,1.75,.12,0xb89040)
   glow(wx,1.65,-4.0,3.6,0xe6eef4,.3);light(wx,1.6,-3.3,7,0xdfe8f2)
   // The bed, slept in and left unmade.
   box(-4.7,.72,-4.24,2.3,1.1,.08,0x5a3a26)
   box(-4.7,.32,-3.0,2.2,.44,2.4,0x5a3a26)
   box(-4.7,.6,-3.0,2.1,.14,2.3,0xeeeae0)
   for(const s of [-.5,.5])orb(-4.7+s,.72,-3.95,.36,0xf6f2ea,'',.1,.2)
   orb(-4.9,.72,-2.7,.7,0xf2eee4,'',.12,.6);orb(-4.2,.7,-2.2,.55,0xe6e0d4,'',.1,.45)
   box(-4.6,.66,-1.95,2.15,.05,.55,0x7a8aa0,'',.06)
   for(const x of [-6.2,-3.2]){
     box(x,.4,-3.95,.5,.6,.5,0x5a3a26)
     cyl(x,.76,-3.95,.06,.12,brass,1,'',8);cyl(x,.98,-3.95,.17,.24,0xf4e2b8,.7,'',12)
     glow(x,1.0,-3.9,1.6,0xffd89a,.4);light(x,1.0,-3.7,3.5,0xffd08c)
   }
   // The dresser with the back brace he laced on that morning.
   box(-7.0,.55,-.6,.6,.9,1.9,0x5a3a26)
   for(const y of [.35,.62])box(-6.69,y,-.6,.02,.04,1.7,0x3a2418)
   box(-7.28,1.6,-.6,.03,.9,1.3,0xb0bec8,'lit');box(-7.3,1.6,-.6,.02,1.0,1.4,0xb08a42)
   cyl(-6.95,1.1,-.25,.15,.16,0xece4d2,.95,'',14)
   for(const v of [-.04,.04])cyl(-6.95,1.1+v,-.25,.155,.015,0x8a7a60,1,'',14)
   box(-6.95,1.03,-.85,.36,.02,.06,0xece4d2,'',.4)
   // Mrs Kennedy's pink suit with the navy collar, the pillbox hat beside it.
   const pink=0xe592ab
   cyl(3.75,.14,-2.3,.28,.05,ink,1,'',12);cyl(3.75,.45,-2.3,.03,.6,brass,1,'',6)
   cyl(3.75,.92,-2.3,.25,.46,pink,.9,'',14)
   cyl(3.75,1.42,-2.3,.28,.56,pink,.68,'',14)
   cyl(3.75,1.69,-2.3,.15,.06,0x1d2a4a,1,'',12)
   for(const v of [1.26,1.4,1.54])orb(3.75,v,-2.04,.026,gold)
   cyl(3.75,1.78,-2.3,.06,.14,0xd8cfc0,1,'',8)
   light(3.9,1.5,-1.3,4.5,0xfff0e8)
   table(4.65,-2.9,.6,.5,0x5a3a26,.6)
   cyl(4.65,.79,-2.9,.13,.1,pink,1,'',14)
   // Writing desk and telephone, the luggage, a pair of armchairs.
   table(6.0,-3.9,1.4,.6,0x5a3a26,.7)
   box(5.7,.84,-3.9,.26,.1,.2,ink);box(5.7,.91,-3.9,.3,.04,.07,ink)
   for(let i=0;i<3;i++)box(6.3,.82+i*.012,-3.85,.3,.01,.4,i%2?paper:0xe8e0cc,'',.15*i)
   chair(6.0,-3.2,PI,0x8a6a4a)
   box(6.6,.3,-1.6,.55,.4,.9,0x2e2a2a);box(6.6,.52,-1.6,.57,.04,.92,brass)
   box(6.6,.62,-1.5,.4,.16,.6,0x6a2a24)
   for(const [x,z,a] of [[4.0,-.2,-.6],[5.4,-.2,.6]]){place(x,.1,z,a,()=>{box(0,.25,0,.7,.3,.7,0x6f7a5a);box(0,.55,-.3,.7,.5,.14,0x6f7a5a);for(const s of [-1,1])box(s*.32,.42,0,.1,.3,.7,0x5f6a4a)})}
   cyl(4.7,.38,-.4,.25,.04,0x5a3a26,1,'',14);cyl(4.7,.24,-.4,.03,.28,0x3a2418,1,'',6)
   // The art lent by Fort Worth collectors for the night.
   picture(-1.6,1.75,-4.27,1.3,.9,0x3a5a7a,0x8aa0b4)
   picture(-3.0,1.55,-4.27,.6,.8,0xc8a83a,0x5a7a3a)
   picture(4.0,1.75,-4.27,.8,.6,0x7a9a6a,0xe0b0b8)
   picture(6.2,1.7,-4.27,.8,1.0,0x5a7a5a,0xd8b090)
   place(-7.28,0,-2.9,PI/2,()=>picture(0,1.65,0,.9,.7,0x6a4a3a,0xd2b07a))
   // Sofa, armchairs and the breakfast tray.
   box(-1.6,.32,-3.8,2.6,.44,.8,0x5f6e4e);box(-1.6,.7,-4.1,2.6,.5,.25,0x5f6e4e)
   for(const s of [-1,1])box(-1.6+s*1.3,.5,-3.8,.22,.5,.82,0x55634a)
   table(-1.6,-2.6,1.4,.7,0x5a3a26,.42)
   box(-1.6,.56,-2.6,.8,.03,.45,0xd8d8d0)
   for(const u of [-.25,0,.25])cyl(-1.6+u,.62,-2.6,.06,.08,0xf6f2ea,1,'',10)
   cyl(-1.35,.67,-2.75,.04,.18,0xc0c4c8,.6,'',8)
   box(-1.15,.556,-2.4,.4,.006,.3,paper,'',.3);box(-1.15,.56,-2.4,.24,.004,.18,ink,'',.3);box(-1.15,.563,-2.4,.2,.004,.14,paper,'',.3)
   chair(-3.1,-2.2,PI/2+.4,0x8a6a4a);chair(-.1,-2.2,-PI/2-.4,0x8a6a4a)
   pendant(-1.6,-1.6,2.05,0xffdca8,6)
   person(6.7,.9,{coat:0x23262c,hat:0,hair:0x2a2018,y:.1,a:-PI/2-.4})
 },

 // ---------- Bethesda Naval Hospital, the autopsy room, night of the 22nd ----------
 bethesda_naval(){
   const lime=0xc9c2ae,tile=0xc6d2cb
   slab(-8,8,-5,5,.04,'snow')
   slab(.8,8,-1.9,3.5,.05,'roadx',0xc9ccd0)
   slab(-8,8,3.5,5,.06,'',0x48543a)
   // The tower and its wings.
   facadeBlock(-7.8,.4,-5,-3.6,1.7,lime);facadeBlock(2.8,7.8,-5,-3.6,1.7,lime)
   windowGrid(5.3,.45,-3.58,0,8,2,.3,.36,.6,.7,.45)
   facadeBlock(.4,2.8,-5,-3.4,2.5,lime)
   box(1.6,2.75,-4.2,1.9,.5,1.3,lime);box(1.6,3.15,-4.2,1.4,.3,1.0,lime);box(1.6,3.42,-4.2,.8,.24,.6,lime)
   for(const u of [-.9,-.3,.3,.9])box(1.6+u,1.6,-3.37,.12,1.7,.06,0xd8d2c0)
   for(const u of [-.6,0,.6])for(let j=0;j<4;j++)box(1.6+u,.9+j*.45,-3.375,.3,.32,.02,rnd()<.5?0xffc77c:coldglass,'lit')
   for(const u of [-.4,.4])box(1.6+u,2.8,-3.54,.22,.35,.02,0xffc77c,'lit')
   cyl(1.6,3.6,-4.2,.12,.14,lime,.4,'',8);orb(1.6,3.72,-4.2,.05,0xff3a2a,'lit');glow(1.6,3.72,-4.2,1,0xff4030,.6)
   // The autopsy room, cut open.
   slab(-7.6,.4,-3.3,2.6,.1,'',0x98a49c)
   for(let x=-7.2;x<.4;x+=.6)box(x,.103,-.35,.012,.004,5.9,0x7c8880)
   box(-3.6,.95,-3.4,8.2,1.9,.2,tile);box(-7.5,.95,-.4,.2,1.9,5.8,tile)
   box(-3.6,.45,-3.29,8.0,.9,.02,0x8aa494);box(-7.39,.45,-.4,.02,.9,5.6,0x8aa494)
   for(let y=1.0;y<1.9;y+=.3)box(-3.6,y,-3.285,8.0,.01,.01,0xa8b4ae)
   box(-3.6,.3,2.5,8.2,.5,.2,tile);box(.3,.3,-.4,.2,.5,5.8,tile)
   for(const [x,z,w,d,y] of [[-3.6,-3.4,8.2,.2,1.905],[-7.5,-.4,.2,5.8,1.905],[-3.6,2.5,8.2,.2,.555],[.3,-.4,.2,5.8,.555]])box(x,y,z,w,.01,d,cut)
   // The steel table, the body under a sheet.
   cyl(-3.6,.45,-.5,.16,.7,steel,1,'',12)
   box(-3.6,.84,-.5,2.3,.07,.85,steel)
   for(const s of [-1,1])box(-3.6,.9,-.5+s*.41,2.3,.06,.03,0x8a9298)
   orb(-3.75,.96,-.5,.95,0xeeeee8,'',.1,.3);orb(-2.75,.98,-.5,.14,0xeeeee8,'',.1,.13)
   for(const s of [-1,1])orb(-4.65,.98,-.5+s*.1,.07,0xeeeee8)
   // Surgical lamps on stands, poured over the table.
   for(const x of [-4.5,-2.7]){
     cyl(x,.13,-1.7,.22,.05,ink,1,'',10);cyl(x,1.05,-1.7,.035,1.9,steel,1,'',8)
     box(x,1.98,-1.1,.05,.05,1.25,steel)
     cyl(x,1.85,-.5,.36,.16,0xdfe4e6,.55,'',16)
     cyl(x,1.765,-.5,.3,.01,0xfff6e2,1,'lit',16)
     glow(x,1.7,-.5,2.4,0xfff2d8,.55);light(x,1.5,-.5,7,0xfff0d6)
   }
   // X-ray light box: the skull films.
   box(-7.38,1.3,-1.4,.03,.7,1.5,0xe8f4ff,'lit')
   for(const u of [-.45,0,.45]){orb(-7.36,1.32,-1.4+u,.17,0x3c4856,'lit',.2,.13);box(-7.36,1.08,-1.4+u,.01,.12,.2,0x3c4856,'lit')}
   glow(-7.0,1.3,-1.4,2.2,0xcfe4ff,.35);light(-6.8,1.3,-1.4,3,0xcfe4ff)
   // Cold-room drawers, sink, instrument tray, observers' bench.
   box(-6.0,.8,-3.15,2.0,1.4,.3,steel)
   for(const u of [-.5,.5])for(const v of [.45,1.1]){box(-6.0+u,v,-2.99,.8,.5,.02,0xc4cacd);box(-6.0+u+.25,v,-2.97,.12,.04,.03,ink)}
   box(-1.0,.75,-3.05,1.0,.12,.5,steel);cyl(-1.0,.95,-3.25,.02,.3,steel,1,'',6)
   table(-1.8,.7,.8,.5,steel,.75)
   for(let i=0;i<5;i++)box(-2.05+i*.12,.88,.7,.03,.012,.3,0x6a7278)
   box(-5.2,.32,-2.7,2.0,.08,.4,0x6a4a32);for(const u of [-.8,.8])box(-5.2+u,.2,-2.7,.06,.2,.35,ink)
   // Pathologists in gowns; the brass and the agents watch.
   const gown=0x7fa08c
   person(-4.3,-1.35,{coat:gown,cap:0x6f9a80,y:.1})
   person(-2.9,-1.35,{coat:gown,cap:0x6f9a80,y:.1})
   person(-2.05,-.45,{coat:0xe6e8e4,cap:0x6f9a80,y:.1,a:-PI/2})
   person(-5.5,-2.35,{coat:0x4a4a2e,cap:0x4a4a2e,y:.1})
   person(-4.9,-2.45,{coat:0x1b2233,cap:0xe8e8e4,y:.1})
   person(-.8,-1.9,{coat:0x1b2233,cap:0xe8e8e4,y:.1,a:-PI/2})
   person(-6.4,.6,{coat:0x2c2e34,hat:0,hair:0x3a2a20,y:.1,a:PI/2})
   box(-3.6,2.6,-.5,.1,.04,.1,ink)
   light(-3.6,2.4,.6,4,0xcfe0ff)
   // The loading dock and the grey Navy ambulance backed up to it.
   box(4.8,.25,-2.95,3.6,.5,1.3,0x8a8d90)
   for(let i=0;i<3;i++)box(2.75,.08+i*.15,-2.95+i*0,.3,.16+i*.15,1.0,0x8a8d90,'',0,0,0)
   door(4.0,.5,-3.58,0,.9,1.05,true)
   box(4.8,1.75,-2.75,3.8,.1,1.7,0x7a7d80)
   for(const x of [3.0,6.6])cyl(x,1.1,-2.0,.05,1.25,0x7a7d80,1,'',8)
   orb(4.8,1.66,-2.4,.07,warm,'lit');glow(4.8,1.55,-2.4,2.6,0xffd08a,.5);light(4.8,1.3,-2.2,6,0xffcf86)
   box(4.2,.95,-3.0,1.4,.36,.48,0x8a6230);box(4.2,1.14,-3.0,1.42,.04,.5,0xa8803e)
   for(const u of [-.55,.55])box(4.2+u,.6,-3.0,.05,.2,.45,steel)
   limo(5.6,-.8,0,0x7d858c,2.8)
   place(5.6,0,-.8,0,()=>{box(0,.82,-.5,.84,.06,1.5,0x7d858c);for(const s of [-.25,.25])orb(s,.92,.2,.06,0xd23a2a,'lit')})
   glow(5.6,.95,-.6,1.4,0xff4a3a,.45)
   person(3.4,-2.8,{coat:0x1b2233,cap:0xf2f2ee,y:.5,a:PI/2})
   person(6.2,-2.6,{coat:0x1b2233,cap:0xf2f2ee,y:.5,a:-PI/2})
   person(3.6,-.6,{coat:0x2c2e34,hat:0x1a1a1e,a:PI/2})
   car(2.4,2.5,PI/2,0x15171a)
   pole(7.3,4.0,2.6,.06);usFlag(7.3,1.9,4.0,.6)
   streetLamp(7.4,-1.3,.04,-PI/2,.4)
 },

 // ---------- Cuban and Soviet embassies, Mexico City, September 1963 ----------
 mexico_city_embassies(){
   slab(-8,8,-5,.45,.04,'',0x6f7a4a)
   slab(-8,8,.45,1.5,.08,'snow');box(0,.045,1.52,16,.09,.06,0x9aa0a6)
   slab(-8,8,1.55,3.9,.03,'roadx',0xdde2e8)
   slab(-8,8,3.9,5,.08,'snow');box(0,.045,3.88,16,.09,.06,0x9aa0a6)
   // Compound walls and gates; a dividing wall between the two.
   const cw=0xd8ccb0,sw=0xb6a890
   for(const [x0,x1,c] of [[-7.95,-4.2,cw],[-3.0,-.1,cw],[.1,3.4,sw],[4.6,7.95,sw]]){box((x0+x1)/2,.38,.35,x1-x0,.7,.2,c);box((x0+x1)/2,.75,.35,x1-x0+.04,.05,.24,0x8a8070)}
   box(0,.38,-2.3,.2,.7,5.4,0xc8bca0)
   for(const [x,c] of [[-3.6,0x1b1d22],[4.0,0x1b1d22]]){
     for(const s of [-1,1]){box(x+s*.66,.5,.35,.2,1.0,.28,x<0?cw:sw);orb(x+s*.66,1.06,.35,.1,x<0?cw:sw)}
     for(let u=-.5;u<=.5;u+=.1)box(x+u,.45,.38,.02,.8,.02,c)
     box(x,.85,.38,1.1,.04,.03,c);box(x,.2,.38,1.1,.04,.03,c)
   }
   slab(-4.2,-3.0,-2.4,.35,.055,'snow');slab(3.4,4.6,-2.0,.35,.055,'snow')
   // The Cuban embassy: white, modern, ribbon windows.
   facadeBlock(-7.2,-1.0,-4.7,-2.4,1.9,0xe8e2d2)
   for(const y of [.6,1.38]){box(-4.1,y,-2.38,5.8,.36,.02,0x2a3a44,'lit');for(let x=-6.8;x<-1.2;x+=.48)box(x,y,-2.36,.03,.36,.02,0xe8e2d2)}
   box(-3.6,.98,-2.2,1.4,.06,.5,0xc8c2b2)
   say('EMBAJADA DE CUBA',-4.1,1.66,-2.37,0,.026,0x1f3f8a,'')
   pole(-1.9,-.9,2.9,.04);cubanFlag(-1.9,2.9,-.9)
   palm(-6.6,-1.2,2.3);palm(-5.6,-.6,1.9);shrub(-2.5,-.3,.35,0x3e5a2c);shrub(-6.9,.0,.35,0x3e5a2c)
   // The Soviet embassy: an older mansion with a portico.
   facadeBlock(1.0,7.2,-4.8,-2.2,2.2,0xa89a80)
   roof(4.1,2.6,-3.5,6.4,.7,2.8,0x5a4a44)
   windowGrid(4.1,.75,-2.18,0,7,2,.34,.5,.85,.85,.08)
   box(4.0,1.5,-1.7,1.8,.12,1.0,0xc8bca0)
   for(const u of [-.75,-.25,.25,.75])cyl(4.0+u,.78,-1.3,.07,1.38,0xd8ceb6,1,'',10)
   box(4.0,.08,-1.7,1.9,.08,1.1,0xb8ac94)
   say('URSS',4.0,1.6,-1.19,0,.03,0x8a1a1a,'')
   pole(5.9,-.9,2.9,.04);sovietFlag(5.9,2.9,-.9)
   leafy(1.6,-1.2,1.0,0x4a6a34);leafy(7.3,-1.6,.9,0x46602e)
   // Across the street: the CIA camera on a rooftop, aimed at the gates.
   facadeBlock(-8,-4.6,4.2,5,1.1,0xc48a6a)
   for(const x of [-7.3,-6.1,-5.2])box(x,.6,4.18,.4,.45,.02,0x2a3a44,'lit')
   place(-5.6,1.15,4.55,2.68,()=>{
     for(const a of [0,2.1,4.2])box(sin(a)*.12,.18,cos(a)*.12,.02,.4,.02,ink,'',0,0,0)
     box(0,.42,0,.16,.14,.2,0x2a2c30);box(0,.44,.2,.08,.08,.24,ink)
     orb(0,.44,.33,.04,0x6a8aa0,'lit')
   })
   person(-6.4,4.6,{coat:0x6a604a,hat:0x2a2622,y:1.1,a:2.68})
   // At the Cuban gate, and leaving the Soviet one.
   person(-3.6,.8,{coat:0x6a6a60,hat:0,hair:0x3a2a1c,a:PI,y:.08})
   person(-3.2,-.1,{coat:0x4a5a3a,cap:0x4a5a3a,y:.04})
   person(4.6,.95,{coat:0x8a7a50,cap:0x5a4a2a,y:.08,a:-.3})
   person(3.6,1.0,{coat:0xd8d2c0,hat:0,hair:0x2a2018,y:.08,a:.4})
   box(5.1,.6,.9,.6,1.05,.6,0xb8ac94);box(5.1,1.16,.9,.7,.06,.7,0x7a2a22);box(5.1,.75,1.21,.4,.3,.02,0x2a3a44,'lit')
   car(-1.4,3.2,-PI/2,0x2e6a4a,true);car(5.6,2.3,PI/2,0x8a3a2a)
   streetLamp(2.0,1.3,.08,0,.45)
 },

 // ---------- The Newman Building, 544 Camp Street, New Orleans ----------
 camp_street_544(){
   const stucco=0xc0ab84,F=.4
   slab(-8,4.3,-5,2.2,.08,'snow');slab(6.5,8,-5,2.2,.08,'snow')
   slab(-8,8,2.2,4.3,.03,'roadx',0xdde2e8);slab(4.3,6.5,-5,2.2,.03,'roadz',0xdde2e8)
   slab(-8,8,4.3,5,.08,'snow')
   box(-1.85,.045,2.2,12.3,.09,.06,0x9aa0a6);box(7.25,.045,2.2,1.5,.09,.06,0x9aa0a6);box(0,.045,4.3,16,.09,.06,0x9aa0a6)
   for(const x of [4.3,6.5])box(x,.045,-1.4,.06,.09,7.2,0x9aa0a6)
   // Three storeys on the corner of Camp and Lafayette, a lower block behind.
   facadeBlock(-7.8,3.6,-3.6,F,3.2,stucco)
   facadeBlock(-7.8,3.2,-5,-3.6,2.1,0x8a7a62)
   for(const y of [1.08,2.14]){box(-2.1,y,F+.02,11.4,.07,.05,0x9a8664);box(3.62,y,-1.6,.05,.07,4.0,0x9a8664)}
   for(const x of [-6.6,-4.6,-2.6]){box(x,.6,F+.02,1.4,.85,.02,0x24323a,'lit');box(x,.6,F+.04,.04,.85,.02,0x3a2c22);box(x,1.0,F+.18,1.6,.05,.32,0x3a5a42)}
   box(-.6,.6,F+.02,1.0,.85,.02,0x24323a,'lit')
   windowGrid(-2.1,1.5,F+.02,0,9,2,.36,.5,1.2,.98,.06)
   windowGrid(3.62,1.5,-1.6,PI/2,3,2,.36,.5,1.2,.98,.06)
   say('NEWMAN BUILDING',-2.1,2.8,F+.03,0,.03,0x5a4a34,'')
   // Rooftop: the stair bulkhead, chimneys, a skylight.
   box(-5.4,3.45,-1.8,1.0,.5,.8,0x9a8a6e);box(-5.4,3.72,-1.8,1.1,.05,.9,0x5a4a3a)
   chimney(-1.5,3.2,-2.6);chimney(2.4,3.2,-.8)
   box(.2,3.32,-1.6,1.2,.24,.8,0x8a9aa0)
   // The 544 Camp Street door, and 531 Lafayette round the corner.
   door(1.2,.08,F+.02,0,.55,1.0,false)
   box(1.2,1.0,F+.03,.56,.14,.02,0x1a1a1c);say('544',1.2,.97,F+.045,0,.018,0xf2e8c8)
   door(3.62,.08,-1.4,PI/2,.55,1.0,false)
   place(3.62,0,-1.4,PI/2,()=>{box(0,1.0,.01,.56,.14,.02,0x1a1a1c);say('531',0,.97,.025,0,.018,0xf2e8c8)})
   // Cast-iron balconies on the upper floors.
   const lace=(x0,z0,x1,z1,y)=>{railing(x0,z0,x1,z1,y,y,.36);const l=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0)
     box((x0+x1)/2,y+.27,(z0+z1)/2,.02,.05,l,0x2a2c30,'',a);box((x0+x1)/2,y+.06,(z0+z1)/2,.02,.04,l,0x2a2c30,'',a)}
   for(const [x0,x1,y] of [[-7.4,.6,1.1],[-6.4,-3.6,2.16],[-2.3,.5,2.16]]){
     box((x0+x1)/2,y,F+.28,x1-x0,.05,.56,iron);lace(x0,F+.54,x1,F+.54,y+.02)
     for(const x of [x0+.03,x1-.03])railing(x,F+.06,x,F+.54,y+.02,y+.02,.36)
     for(let x=x0+.4;x<x1;x+=1.2)box(x,y-.12,F+.13,.04,.2,.25,iron)
   }
   box(3.9,1.1,-1.6,.56,.05,3.4,iron);lace(4.16,-3.3,4.16,.1,1.12)
   // Fair Play for Cuba leaflets scattered on the pavement.
   for(let i=0;i<60;i++){const x=-1.4+rnd()*4.4,z=F+.15+rnd()*1.6
     box(x,.083,z,.17,.004,.23,rnd()<.6?paper:0xf0e08a,'',rnd()*PI)}
   person(2.2,1.3,{coat:0xe0ddd2,legs:0x3a3a40,hat:0,hair:0x3a2a1c,y:.08,a:-.5})
   place(2.2,.08,1.3,-.5,()=>{box(0,.62,.21,.42,.5,.02,paper);say('VIVA',0,.66,.225,0,.014,0x1f3f8a,'');say('FIDEL',0,.54,.225,0,.014,0xb8202a,'');box(.24,.72,.18,.12,.05,.16,paper)})
   person(.6,1.6,{coat:0x6a5a44,hat:0x3a2a1e,y:.08,a:.9})
   person(-.3,1.85,{coat:0x2f3640,hat:0x18181c,y:.08,a:.6})
   person(-4.0,1.0,{coat:0x8a4a5a,hat:0,hair:0x2a1a12,y:.08,a:PI/2})
   // Street signs, a lamp, parked cars and the building across Lafayette.
   cyl(4.15,.75,2.05,.025,1.4,iron,1,'',6)
   box(4.15,1.38,2.05,.7,.14,.02,0xe8e4d8);say('CAMP',4.15,1.35,2.065,0,.018,0x1d3a6a,'')
   box(4.15,1.2,2.05,.02,.14,.9,0xe8e4d8);say('LAFAYETTE',4.165,1.17,2.05,PI/2,.014,0x1d3a6a,'')
   streetLamp(-5.6,2.0,.08,0,.45)
   car(-4.2,2.75,PI/2,0x5a3a3a);car(5.4,-1.8,0,0x2d4a5a)
   facadeBlock(6.9,8,-5,.3,2.4,0x9a5a46)
   windowGrid(6.88,.8,-2.4,-PI/2,4,2,.36,.55,1.2,.9,.06)
   palm(-7.3,4.65,2.4,.08)
 },

 // ---------- Guy Banister Associates, 531 Lafayette Street, upstairs ----------
 camp_street_office(){
   room({wall:0x9a9272,dado:0x6f6a50,floor:0x5c4b3a})
   // Venetian blinds on the street window.
   box(-7.28,1.55,-1.6,.03,1.1,1.6,0xd8e4ea,'lit')
   for(let y=1.02;y<2.1;y+=.08)box(-7.26,y,-1.6,.02,.03,1.65,0x8a8470)
   glow(-7.0,1.5,-1.6,2.6,0xe8f0f4,.25);light(-6.6,1.5,-1.6,4,0xe8f0f4)
   // The gun rack.
   box(-5.0,1.55,-4.27,1.8,1.3,.04,0xb8a27a)
   for(let i=0;i<5;i++){const x=-5.65+i*.32
     box(x,1.8,-4.2,.04,.95,.04,0x1a1c20);box(x,1.18,-4.19,.1,.36,.07,0x7a4a22);box(x+.05,1.45,-4.2,.05,.2,.05,0x5a3a1a)
     if(i%2)cyl(x,1.95,-4.16,.03,.3,0x1a1c20,1,'',8)}
   for(const y of [1.2,2.1])box(-5.0,y,-4.18,1.6,.05,.08,0x3a2418)
   for(let i=0;i<3;i++)box(-5.3+i*.4,.28+(i===2?.26:0),-3.9,.36,.26,.5,0x4a4e32)
   // A map of Cuba with pins and thread.
   const mx=-1.6,my=1.65
   box(mx,my,-4.28,2.8,1.4,.03,0x6a5a42);box(mx,my,-4.26,2.6,1.2,.01,0x9fbcc8)
   const isle=[[-1.05,.2],[-.6,.18],[-.2,.12],[.25,.02],[.6,-.1],[.95,-.22]]
   for(let i=0;i<isle.length-1;i++){const [x0,y0]=isle[i],[x1,y1]=isle[i+1]
     box(mx+(x0+x1)/2,my+(y0+y1)/2,-4.25,Math.hypot(x1-x0,y1-y0)+.06,.08+i*.02,.01,0xd8c48a,'',0,Math.atan2(y1-y0,x1-x0))}
   box(mx-.75,my+.5,-4.25,.16,.25,.01,0xd8c48a,'',0,.3)
   say('CUBA',mx,my-.45,-4.25,0,.028,0x2a2a2a,'')
   const pins=[[mx-.8,my+.2],[mx-.1,my+.12],[mx+.7,my-.1]]
   for(const [x,y] of pins)orb(x,y,-4.24,.03,0xc0281e,'lit')
   for(const [x,y] of pins)thread(x,y,mx+1.05,my+.35,-4.245)
   box(mx+1.05,my+.35,-4.245,.3,.36,.01,0xd9d2c0)
   // Filing cabinets: one drawer reads FPCC.
   for(let i=0;i<4;i++){const x=1.2+i*.65
     box(x,.85,-4.0,.6,1.5,.55,0x7c8288)
     for(const y of [.45,.82,1.2])box(x,y,-3.72,.24,.06,.02,0xe8e4d4)}
   box(2.5,.82,-3.45,.56,.3,.5,0x7c8288)
   for(let i=0;i<6;i++)box(2.5,.92,-3.6+i*.07,.5,.2,.01,0xd8c9a0)
   box(2.5,.82,-3.19,.26,.08,.02,0xe8e4d4);say('FPCC',2.5,.8,-3.18,0,.012,0x8a1a1a,'')
   // Banister's desk: telephone, whiskey, the green lamp.
   table(-3.0,-1.9,2.2,1.0,0x4a3020,.66)
   box(-3.0,.6,-1.42,2.1,.5,.04,0x4a3020)
   box(-3.5,.82,-2.0,.3,.1,.22,0x161618);box(-3.5,.89,-2.0,.36,.05,.08,0x161618)
   cyl(-2.4,.92,-2.1,.06,.3,0x7a4a1a,.55,'',8);cyl(-2.25,.84,-1.9,.05,.12,0xd8d0b8,1,'',8)
   for(let i=0;i<3;i++)box(-2.9,.79+i*.03,-1.75,.5,.03,.36,[0xc9b48a,0xe8e4d4,0xa8432f][i],'',.2*i)
   cyl(-3.9,.8,-2.1,.07,.04,brass,1,'',10);cyl(-3.9,.92,-2.1,.015,.22,brass,1,'',6);box(-3.9,1.05,-2.1,.42,.1,.18,0x1f5a3a)
   glow(-3.9,.95,-2.0,2.2,0xffd48a,.5);light(-3.9,.9,-1.8,6,0xffcf86)
   chair(-3.0,-2.75,0,0x3b2a1e);chair(-3.6,-.8,PI,0x6b4a32);chair(-2.4,-.8,PI,0x6b4a32)
   // The second desk, buried in leaflets; a carton of them on the floor.
   table(2.4,-1.4,1.8,.9,0x6a5038,.66)
   for(const [x,z,n] of [[1.9,-1.5,8],[2.3,-1.3,5],[2.8,-1.55,10]])for(let i=0;i<n;i++)box(x,.8+i*.022,z,.3,.02,.42,i%2?paper:0xe6d684,'',(rnd()-.5)*.2)
   box(3.3,1.0,-1.6,.5,.4,.4,0x2c2f2e)
   box(4.3,.32,-.3,.8,.44,.6,0xa47c4c);for(const s of [-1,1])box(4.3+s*.5,.54,-.3,.3,.02,.6,0xa47c4c,'',0,0,s*.6)
   for(let i=0;i<6;i++)box(4.3+(rnd()-.5)*.5,.56,-.3+(rnd()-.5)*.3,.24,.01,.32,paper,'',rnd())
   for(let i=0;i<12;i++)box(3.0+rnd()*2.6,.105,-1+rnd()*1.8,.13,.004,.18,rnd()<.5?paper:0xe6d684,'',rnd()*PI)
   for(const [z,n] of [[.6,3],[1.2,2],[1.8,1]])for(let i=0;i<n;i++)box(-6.9,.3+i*.42,z,.55,.4,.5,[0xa47c4c,0x8c6a40,0xb48a58][(i+n)%3],'',(rnd()-.5)*.15)
   box(-6.75,.32,-3.2,.8,.12,1.8,0x5a6040);box(-6.75,.42,-3.2,.75,.08,1.7,0x7a7e60);box(-6.75,.48,-3.85,.5,.06,.3,paper)
   box(.3,.5,-3.95,.7,.8,.6,0x3a3c3e);box(.3,.58,-3.64,.12,.12,.02,0xc0c4c8)
   // The door to the stairs down to 544 Camp Street.
   box(5.8,1.15,-4.28,1.0,2.1,.04,0x5a3a26)
   box(5.8,1.5,-4.25,.7,.8,.01,0xe4e0cc,'lit')
   say('BANISTER',5.8,1.52,-4.24,0,.016,0x2a2a2a,'')
   cyl(6.9,.9,-3.6,.03,1.6,0x3a2418,1,'',6);cyl(6.9,1.72,-3.6,.09,.09,0x2a2c30,1,'',10);cyl(6.9,1.68,-3.6,.16,.015,0x2a2c30,1,'',12)
   cyl(6.6,.5,-1.6,.18,.8,0xd8dcdc,1,'',12);cyl(6.6,1.05,-1.6,.15,.3,0xbcd8e8,.7,'',12)
   person(-3.0,-3.35,{coat:0x5a5c60,hat:0x2a2a2e,y:.1})
   person(-1.1,-3.2,{coat:0x2a2c30,hat:0,hair:0x8a3a1a,y:.1,a:PI-.5})
   person(3.6,-2.2,{coat:0xe8e2d0,legs:0x4a4a44,hat:0,hair:0x1a1410,y:.1,a:-2.2})
   person(1.3,-.5,{coat:0x7a8a6a,legs:0x3a3a34,hat:0,hair:0x2a1a12,y:.1,a:2.4})
   pendant(-3.0,-1.4,2.1,0xffd08c,6);pendant(2.4,-1.0,2.1,0xffd08c,6);pendant(-5.0,-3.2,2.15,0xffd8a0,4.5)
 },

 // ---------- Jim Garrison's office, Tulane and Broad, 1967 ----------
 garrison_office(){
   room({wall:0x6c5640,dado:0x4f3a2a,floor:0x4c4a48})
   for(let x=-7;x<7.3;x+=.7)box(x,1.75,-4.285,.03,1.7,.01,0x5a4632)
   for(let z=-4;z<3;z+=.7)box(-7.285,1.75,z,.01,1.7,.03,0x5a4632)
   // The screen with frame 313 of the Zapruder film.
   const sx=-3.6,sy=1.6
   box(sx,2.48,-4.2,3.0,.12,.14,ink)
   box(sx,sy,-4.27,2.8,1.65,.02,0xf4f2ea,'lit')
   box(sx,sy-.38,-4.258,2.3,.66,.005,0xb6c89a,'lit')
   box(sx,sy-.18,-4.255,2.3,.26,.005,0x9a9ca0,'lit',0,0,-.08)
   box(sx+.1,sy-.13,-4.25,.75,.16,.005,0x22262e,'lit',0,0,-.08)
   for(const u of [-.05,.18])orb(sx+.1+u,sy-.02,-4.25,.045,0x3a3430,'lit',.045,.005)
   orb(sx+.24,sy-.01,-4.248,.05,0xe28aa0,'lit',.05,.005)
   box(sx-.8,sy+.12,-4.255,.45,.22,.005,0xe8ecea,'lit');box(sx-.8,sy-.07,-4.255,.03,.2,.005,0x5a5a5a,'lit')
   box(sx,sy+.45,-4.256,2.3,.55,.005,0xd2d6c0,'lit')
   // The projector on its cart, throwing the beam across the room.
   table(1.8,-.4,.9,.6,0x3a3a3a,.78)
   place(1.8,.94,-.4,-2.21,()=>{
     box(0,.15,0,.3,.28,.46,0x2a2c30);box(0,.15,.3,.14,.14,.18,ink);orb(0,.15,.4,.05,0xfff2d0,'lit')
     for(const v of [-.12,.2])cyl(0,.5,v,.21,.03,ink,1,'',16,PI/2)
     for(const v of [-.12,.2])box(0,.35,v,.02,.3,.02,ink)
   })
   const lx=1.8+sin(-2.21)*.42,lz=-.4+cos(-2.21)*.42
   for(let i=1;i<16;i++){const t=i/16;glow(lx+(sx-lx)*t,1.09+(sy-1.09)*t,lz+(-4.2-lz)*t,.25+t*1.4,0xfff4dc,.22)}
   glow(sx,sy,-4.0,3.4,0xfff8e8,.3);light(sx,sy,-3.4,7,0xf4f2ea)
   for(const [x,z] of [[-3.9,-1.9],[-3.1,-1.75],[-2.3,-1.65]])chair(x,z,PI+.1,0x3a2418)
   person(-3.1,-1.2,{coat:0x3a3c44,hat:0,hair:0x5a4a3a,y:.1,a:PI+.1})
   // The blackboard: Dealey Plaza and the crossfire.
   const bx=2.9,by=1.7
   box(bx,by,-4.28,3.5,1.5,.04,0x5a4030);box(bx,by,-4.255,3.3,1.3,.01,0x22302a)
   box(bx,by-.72,-4.2,3.4,.04,.12,0x5a4030)
   const cz=-4.248
   stroke(bx-1.3,by+.35,bx+1.3,by+.35,cz);stroke(bx-1.3,by-.3,bx+1.3,by-.3,cz)
   stroke(bx-1.3,by+.35,bx-.2,by-.05,cz);stroke(bx-.2,by-.05,bx+1.3,by-.25,cz)
   stroke(bx-1.45,by+.3,bx-1.45,by-.35,cz)
   for(const [x0,y0,x1,y1] of [[-1.55,.6,-.95,.6],[-1.55,.42,-.95,.42],[-1.55,.42,-1.55,.6],[-.95,.42,-.95,.6]])stroke(bx+x0,by+y0,bx+x1,by+y1,cz)
   stroke(bx+.4,by+.25,bx+1.0,by+.35,cz)
   const hit=[bx+.25,by-.12]
   for(const [x,y] of [[bx-1.25,by+.5],[bx+.7,by+.3],[bx+1.5,by-.05]])stroke(x,y,hit[0],hit[1],cz+.002,0xf2e27a,.02)
   say('X',hit[0],hit[1]-.07,cz+.004,0,.03,0xf2e8e0)
   say('CROSSFIRE',bx-.1,by+.48,cz,0,.024,0xe8e6dc)
   // The Warren Report: twenty-six volumes, and cartons of it.
   box(-.6,.55,-4.05,2.2,.9,.4,0x4a3020)
   for(let i=0;i<26;i++)box(-1.6+i*.077,.75,-3.84,.07,.36,.02,[0x1d2a44,0x22324e,0x1a2236][i%3])
   for(let i=0;i<14;i++)box(-1.3+i*.077,.33,-3.84,.07,.3,.02,[0x1d2a44,0x22324e][i%2])
   for(const [x,z,n] of [[5.6,-2.8,3],[6.3,-2.8,2],[5.95,-2.1,2]])for(let i=0;i<n;i++)box(x,.32+i*.42,z,.62,.4,.5,0xa47c4c,'',(rnd()-.5)*.1)
   box(5.95,.98,-2.1,.5,.02,.38,0xa47c4c);for(let i=0;i<5;i++)box(5.75+i*.1,1.02,-2.1,.08,.05,.34,0x1d2a44)
   say('WARREN',5.6,.26,-2.54,0,.016,0x2a2a2a,'')
   // Garrison's desk, the pipe, the files; flags in the corner.
   table(-5.2,-1.2,1.5,2.4,0x4a2e1c,.7)
   box(-4.46,.55,-1.2,.04,.6,2.3,0x4a2e1c)
   chair(-6.2,-1.2,PI/2,0x3a2418)
   for(let i=0;i<4;i++)box(-5.3,.83+i*.03,-.6+i*.1,.4,.03,.52,[0xc9b48a,0xe8e4d4,0xa8432f,0xe8e4d4][i],'',.3*i)
   cyl(-5.0,.84,-1.9,.09,.04,0x2a2a2a,1,'',10);box(-4.92,.9,-1.9,.12,.02,.02,0x5a3a20)
   box(-4.7,.88,-1.2,.04,.08,.5,brass)
   cyl(-5.6,.82,-2.0,.07,.04,brass,1,'',10);cyl(-5.6,.94,-2.0,.015,.22,brass,1,'',6);box(-5.6,1.07,-2.0,.42,.1,.18,0x1f5a3a)
   glow(-5.6,.97,-1.9,2.0,0xffd48a,.5);light(-5.4,.95,-1.6,5,0xffcf86)
   pole(6.9,-3.9,2.2,.1);usFlag(6.9,2.2,-3.9,.55)
   for(const z of [.4,1.05,1.7]){box(-7.0,.8,z,.55,1.4,.6,0x6a6e72);for(const y of [.4,.8,1.2])box(-6.71,y,z,.02,.05,.24,0xd8d4c4)}
   pendant(2.6,-2.8,2.15,0xffd8a0,5)
   person(1.6,-3.4,{coat:0x2a2c34,hat:0,hair:0x2a2420,y:.1,a:.35})
   box(1.95,1.0,-3.55,.02,.02,.9,0xd8c9a0,'',-.8,.6)
   person(2.7,.4,{coat:0x5a5c60,hat:0,hair:0x4a3a2a,y:.1,a:-2.3})
   for(const [x,z] of [[-1,-2],[1.5,-2.6],[-4.6,-.3]])glow(x,2.2,z,3.2,0x9aa4b0,.1)
 },

 // ---------- Churchill Farms, Carlos Marcello's swamp estate ----------
 marcello_estate(){
   const water=0x1c2a2e,grass=0x5d6a3c
   slab(-8,8,-5,5,.03,'',grass)
   for(const [x0,x1,z0,z1] of [[-8,1.2,1.8,5],[-8,-2.6,-.4,1.8],[-8,-5.2,-5,-.4]])slab(x0,x1,z0,z1,.045,'',water)
   for(let i=0;i<24;i++){const x=-7.6+rnd()*8.4,z=2.0+rnd()*2.9;box(x,.047,z,.4+rnd()*.5,.003,.03,0x7a9496,'lit')}
   for(let i=0;i<8;i++){const x=-7.6+rnd()*4.6,z=-.2+rnd()*1.8;box(x,.047,z,.3+rnd()*.4,.003,.03,0x7a9496,'lit')}
   for(let i=0;i<16;i++)cyl(-7+rnd()*7.5,.05,2.1+rnd()*2.7,.07+rnd()*.06,.01,0x5a7a3a,1,'',8)
   // Reeds along the banks.
   const reeds=(x,z,n=7)=>{for(let i=0;i<n;i++)box(x+(rnd()-.5)*.4,.2,z+(rnd()-.5)*.3,.02,.34+rnd()*.15,.02,0x8a8a4a,'',0,(rnd()-.5)*.5)}
   for(const [x,z] of [[-2.0,1.85],[-.8,1.9],[.6,1.95],[1.25,2.8],[1.25,4.2],[-2.6,.4],[-2.6,1.3],[-5.1,-1.2],[-5.2,-2.8],[-5.2,-4.3],[-3.6,-.35]])reeds(x,z)
   // The shell drive in from the right.
   slab(1.6,8,.2,1.6,.045,'',0xc8c0a8)
   slab(3.0,4.6,-1.3,.2,.045,'',0xc8c0a8)
   // The lodge, up on piers against the floods, with a deep gallery.
   const wall=0xd6cdb6
   for(const x of [.8,2.4,4.0,5.6,7.0])for(const z of [-4.5,-3.0,-1.3])cyl(x,.25,z,.07,.46,0x6a6258,1,'',8)
   box(3.9,.5,-2.9,6.6,.1,3.4,0x7a5e44)
   box(3.9,1.15,-3.4,6.2,1.2,2.2,wall)
   gable(3.9,2.05,-3.4,6.9,.75,3.0,0x3e4a44)
   box(3.9,1.62,-1.65,6.6,.05,1.3,0x3e4a44,'',0,0,0)
   for(let x=1.0;x<7;x+=1.2)cyl(x,1.07,-1.3,.05,1.1,0xe8e2d2,1,'',8)
   railing(.75,-1.3,3.25,-1.3,.55,.55,.38,0xe8e2d2);railing(4.35,-1.3,7.05,-1.3,.55,.55,.38,0xe8e2d2)
   for(let i=0;i<4;i++)box(3.8,.1+i*.12,-.75-i*.14,1.0,.12,.16,0x7a5e44)
   for(const x of [1.6,2.9,5.0,6.3]){box(x,1.2,-2.29,.5,.62,.02,rnd()<.5?0xffc77c:0x2a3238,'lit');for(const s of [-1,1])box(x+s*.36,1.2,-2.28,.18,.66,.02,0x3a4a3c)}
   door(3.8,.55,-2.29,0,.55,.95,true)
   chimney(6.3,2.0,-3.8)
   for(const x of [2.2,5.4]){orb(x,1.5,-1.4,.05,warm,'lit');glow(x,1.45,-1.4,1.6,0xffc070,.45);light(x,1.3,-1.0,3.5,0xffbf6a)}
   // A moss-hung live oak; Marcello under it in his wicker chair, cigar lit.
   leafy(-.3,-1.6,1.3,0x3e4c2c)
   for(let m=0;m<10;m++)box(-.3+(rnd()-.5)*1.6,1.45,-1.6+(rnd()-.5)*1.4,.05,.6,.05,0xaab09a)
   place(1.4,.03,-.4,-.25,()=>{box(0,.3,0,.6,.06,.55,0xb89a64);box(0,.62,-.25,.62,.62,.08,0xb89a64);for(const s of [-1,1])box(s*.3,.35,0,.06,.32,.55,0xa8885a);for(const [u,v] of [[-.25,-.22],[.25,-.22],[-.25,.22],[.25,.22]])box(u,.14,v,.05,.28,.05,0x8a6a44)})
   person(1.4,-.35,{coat:0xe2d8bc,legs:0xd8ceb0,hat:0xe8e0cc,y:.05,a:-.25})
   orb(1.6,.93,-.12,.02,0xff7a3a,'lit');glow(1.6,.93,-.12,.5,0xff7a3a,.6)
   table(2.2,-.6,.5,.5,0x8a6a44,.5);cyl(2.2,.68,-.6,.05,.14,0x7a4a1a,.55,'',8)
   // His men by the long black Cadillac.
   limo(5.6,.9,-PI/2,0x121316,2.8)
   person(4.1,-.2,{coat:0x22242a,hat:0x18181c,a:.4});person(7.2,-.1,{coat:0x22242a,hat:0x18181c,a:-.6})
   // The boat dock on the bayou and a flat-bottomed skiff.
   box(-2.3,.24,3.1,.9,.06,2.6,0x6e5640)
   for(let z=1.9;z<4.4;z+=.2)box(-2.3,.275,z,.9,.012,.02,0x4e3c2c)
   for(const s of [-1,1])for(const z of [1.9,3.1,4.3])cyl(-2.3+s*.45,.2,z,.05,.42,0x4e3c2c,1,'',6)
   place(-3.35,.05,3.3,0,()=>{box(0,.08,0,.62,.14,1.8,0x5a6a4a);box(0,.155,0,.5,.02,1.6,0x8a7450);box(0,.12,.95,.36,.1,.2,0x5a6a4a);box(0,.2,-.6,.5,.04,.12,0x8a7450)})
   // Bald cypress in the water and along the bank.
   // The gate on the levee road, and the fence round the cane field.
   for(const x of [7.0,7.9])box(x,.55,2.3,.12,1.1,.12,0x6a5640)
   box(7.45,1.0,2.3,1.1,.3,.05,0xd8cfb8);say('CHURCHILL',7.45,1.03,2.33,0,.017,0x2a2a2a,'');say('FARMS',7.45,.92,2.33,0,.017,0x2a2a2a,'')
   for(let x=2.0;x<7.9;x+=.75){box(x,.35,4.6,.06,.62,.06,0x6a5640)}
   for(const y of [.3,.5])box(4.95,y,4.6,5.95,.012,.012,0x4a4a4a)
   for(let i=0;i<40;i++){const x=2.2+rnd()*5.6,z=2.6+rnd()*1.8;box(x,.25,z,.04,.44+rnd()*.2,.04,0x7a8a3e,'',0,(rnd()-.5)*.4,(rnd()-.5)*.3)}
   for(const [x,z] of [[1.9,2.2],[3.4,2.0],[6.2,4.9]])shrub(x,z,.28,0x4a5a2c)
   cypress(-6.4,-2.6,1.1);cypress(-4.6,4.0,.9);cypress(-7.1,1.4,.95);cypress(.5,4.4,.75);cypress(-3.6,-3.9,1.05);cypress(7.3,-4.1,.85)
 },

 }
}
