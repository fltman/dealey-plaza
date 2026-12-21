// Close-up miniatures, see sites.js for the plinth and the helper kit.
// Downtown Dallas, Parkland and Love Field, 22–24 November 1963.
export const dallasLayout={
 parkland_hospital:{spot:[3.6,.1,1.8,'x'],anchor:[.6,3.1,-3.4]},
 secret_service_detail:{spot:[-3.6,.04,3.7,'x'],anchor:[-2.6,3.0,-3.2]},
 love_field:{spot:[1.4,.04,2.7,'x'],anchor:[5.2,3.4,-3.6]},
 trade_mart:{spot:[0,.1,.7,'z'],anchor:[0,3.4,-3.4]},
 dallas_police_hq:{spot:[3.0,.1,1.0,'x'],anchor:[-4.6,3.0,-3.8]},
 midnight_press_conf:{spot:[-4.8,.1,2.0,'x'],anchor:[4.4,3.1,-3.8]},
 western_union:{spot:[-5.0,.07,1.9,'x'],anchor:[-5.6,3.2,-4.2]},
}
export function dallasSites(h){
 const {T,PI,sin,cos,rnd,box,cyl,orb,shade,glow,light,place,shape,slab,windowGrid,facadeBlock,streetLamp,tree,railing,car,sign,door,chimney,
   roof,figure,beacon,police,room,pendant,chair,table,avenue,shopWindow,thread}=h
 const {ink,slate,copper,iron,plaster,stone,snow,sodium,warm,coldglass,brass,gold,cream,ruby,wood,trim}=h.colours
 const section=0xd8d0c0, chrome=0xd8dde2, white=0xf2f0ea, blood=0x6a0c12

 // ---------- Local helpers ----------
 // The kit's sign font lacks C, H, W, Y and digits: a full five-row font.
 const font={A:['.##.','#..#','####','#..#','#..#'],B:['###.','#..#','###.','#..#','###.'],C:['.###','#...','#...','#...','.###'],
  D:['###.','#..#','#..#','#..#','###.'],E:['####','#...','###.','#...','####'],F:['####','#...','###.','#...','#...'],
  G:['.##.','#...','#.##','#..#','.##.'],H:['#..#','#..#','####','#..#','#..#'],I:['###','.#.','.#.','.#.','###'],
  J:['..##','...#','...#','#..#','.##.'],K:['#..#','#.#.','##..','#.#.','#..#'],L:['#...','#...','#...','#...','####'],
  M:['#...#','##.##','#.#.#','#...#','#...#'],N:['#..#','##.#','#.##','#..#','#..#'],O:['.##.','#..#','#..#','#..#','.##.'],
  P:['###.','#..#','###.','#...','#...'],Q:['.##.','#..#','#..#','#.##','.###'],R:['###.','#..#','###.','#.#.','#..#'],
  S:['.###','#...','.##.','...#','###.'],T:['###','.#.','.#.','.#.','.#.'],U:['#..#','#..#','#..#','#..#','.##.'],
  V:['#...#','#...#','.#.#.','.#.#.','..#..'],W:['#...#','#...#','#.#.#','##.##','#...#'],X:['#...#','.#.#.','..#..','.#.#.','#...#'],
  Y:['#...#','.#.#.','..#..','..#..','..#..'],Z:['####','...#','.##.','#...','####'],
  0:['.##.','#..#','#..#','#..#','.##.'],1:['.#','##','.#','.#','.#'],2:['###.','...#','.##.','#...','####'],3:['###.','...#','.##.','...#','###.'],
  4:['#..#','#..#','####','...#','...#'],5:['####','#...','###.','...#','###.'],6:['.##.','#...','###.','#..#','.##.'],
  7:['####','...#','..#.','.#..','.#..'],8:['.##.','#..#','.##.','#..#','.##.'],9:['.##.','#..#','.###','...#','.##.'],
  ':':['.','#','.','#','.'],'.':['.','.','.','.','#'],'-':['...','...','###','...','...']}
 // Pixel lettering; tilt leans the text plane back (for a curved fuselage).
 function say(text,x,y,z,angle,px,color,mat='lit',tilt=0){
   const width=[...text].reduce((s,ch)=>s+(font[ch]?font[ch][0].length+1:2),-1)
   place(x,y,z,angle,()=>{
     let cx=-width*px/2
     for(const ch of text){
       const g=font[ch]
       if(!g){cx+=2*px;continue}
       g.forEach((row,r)=>[...row].forEach((on,i)=>{
         const v=(4-r)*px
         if(on==='#')box(cx+(i+.5)*px,v*cos(tilt),-v*sin(tilt),px*.86,px*.86,.03,color,mat,0,0,-tilt)
       }))
       cx+=(g[0].length+1)*px
     }
   })
 }
 const disc=new T.CylinderGeometry(1,1,1,28)
 const hemi=new T.SphereGeometry(1,18,8,0,PI*2,0,PI/2)
 // A wall clock facing +z (inside place): face, rim, ticks and two hands.
 function clock(x,y,z,angle,r,hh,mm){
   place(x,y,z,angle,()=>{
     shape(disc,0,0,0,r+.05,.04,r+.05,0x2a2622,'',0,0,PI/2)
     shape(disc,0,0,.015,r,.03,r,0xf4eedc,'lit',0,0,PI/2)
     for(let i=0;i<12;i++)box(sin(i*PI/6)*r*.82,cos(i*PI/6)*r*.82,.035,.025,i%3?.04:.08,.01,ink,'',0,-i*PI/6)
     const hand=(a,l,w)=>box(sin(a)*l/2,cos(a)*l/2,.045,w,l,.01,ink,'',0,-a)
     hand((hh%12+mm/60)*PI/6,r*.5,.035);hand(mm*PI/30,r*.78,.022)
     orb(0,0,.05,.025,ink)
   })
 }
 // Stetson-hatted Dallas detective (Fritz's men wore white hats).
 function lawman(x,z,o={}){
   figure(x,z,{coat:0xb9b19c,...o,hat:false})
   place(x,o.y||0,z,o.a||0,()=>{cyl(0,1.1,0,.1,.11,0xe9e2cc,.82,'',10);cyl(0,1.04,0,.21,.015,0xe9e2cc,1,'',14)})
 }
 // Press: a photographer with a flash gun going off, a TV camera on a tripod.
 function flash(x,z,o={}){
   figure(x,z,o)
   place(x,o.y||0,z,o.a||0,()=>{
     box(0,.98,.16,.16,.12,.1,ink)
     cyl(.09,1.13,.17,.06,.05,0xe8e8e8,1,'',10)
     orb(.09,1.13,.2,.05,0xffffff,'lit')
     glow(.09,1.13,.25,1.5,0xf2f6ff,.75)
   })
 }
 function tvcam(x,z,a,label,y=.1){
   place(x,y,z,a,()=>{
     shade(0,0,.8,.8)
     for(let k=0;k<3;k++)box(sin(k*2.1)*.16,.42,cos(k*2.1)*.16,.03,.85,.03,iron,'',k*2.1,0,.38)
     cyl(0,.92,0,.04,.16,iron,1,'',8)
     box(0,1.12,0,.3,.3,.55,0x2c2e33)
     box(0,1.12,.31,.12,.12,.1,ink)
     cyl(0,1.12,.37,.05,.02,0x5d7a8a,1,'lit',10,PI/2)
     box(0,1.31,-.05,.24,.08,.3,0x3a3c42)
     if(label){box(.155,1.12,0,.01,.13,.4,0xe8e4d8);say(label,.162,1.075,0,PI/2,.022,ink,'')}
     box(0,1.1,-.38,.05,.05,.3,iron,'',0,0,.4)
   })
 }
 function flood(x,z,a,y=.1,hgt=1.7){
   place(x,y,z,a,()=>{
     for(let k=0;k<3;k++)box(sin(k*2.1)*.13,.2,cos(k*2.1)*.13,.025,.4,.025,iron,'',k*2.1,0,.5)
     cyl(0,hgt/2,0,.02,hgt,iron,1,'',6)
     box(0,hgt+.05,0,.36,.28,.2,0x2a2c30)
     box(0,hgt+.05,.11,.3,.22,.02,0xfff6dc,'lit')
     glow(0,hgt+.05,.3,2.8,0xfff2d4,.55)
     light(0,hgt,.6,7,0xfff0d0)
   })
 }
 // TV and power cables snaking over a floor.
 function cable(pts,y=.11){
   for(let i=1;i<pts.length;i++){
     const [x0,z0]=pts[i-1],[x1,z1]=pts[i]
     box((x0+x1)/2,y,(z0+z1)/2,.035,.025,Math.hypot(x1-x0,z1-z0),0x111214,'',Math.atan2(x1-x0,z1-z0))
   }
 }
 function seat(x,y,z,a=0,c=0x6b4a32){
   place(x,y,z,a,()=>{
     box(0,.42,0,.42,.05,.42,c);box(0,.72,-.19,.42,.5,.05,c)
     for(const [u,v] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])box(u,.2,v,.04,.42,.04,ink)
   })
 }
 function flag(x,y,z,a,w=.6,hgt=.38){
   place(x,y,z,a,()=>{
     for(let i=0;i<7;i++)box(0,-hgt/2+(i+.5)*hgt/7,0,w,hgt/7,.012,i%2?white:0xb3222c)
     box(-w/2+w*.2,hgt/4,.008,w*.4,hgt/2,.012,0x1d2f6a)
   })
 }
 function plant(x,z,y=.1,s=1){
   cyl(x,y+.18*s,z,.2*s,.36*s,0x7a5a3e,1.2,'',12)
   for(let j=0;j<7;j++)orb(x+(rnd()-.5)*.4*s,y+(.45+rnd()*.45)*s,z+(rnd()-.5)*.4*s,(.14+rnd()*.08)*s,[0x3f6a3a,0x4d7a40,0x35592f][j%3])
 }
 // Dallas police cruiser: black with white doors and a red roof lamp.
 function squad(x,z,a){
   car(x,z,a,0x16181c)
   place(x,0,z,a,()=>{
     for(const s of [-1,1])box(s*.437,.33,-.08,.01,.24,.95,0xeeeeea)
     orb(0,.8,-.12,.07,0xff3b2e,'lit',.06);glow(0,.85,-.12,1.4,0xff4a3a,.5);light(0,1.0,-.12,2.0,0xff4a3a)
   })
 }
 function moto(x,z,a,rider=true){
   place(x,0,z,a,()=>{
     shade(0,0,.5,1.1)
     for(const b of [-.38,.4])cyl(0,.16,b,.16,.06,ink,1,'',12,PI/2)
     box(0,.36,0,.2,.22,.62,0xe8e8e4);box(0,.5,-.12,.22,.06,.32,ink)
     box(0,.6,.3,.52,.03,.03,chrome);box(0,.74,.36,.4,.24,.02,0xbcd3df,'lit',0,0,-.3)
     orb(0,.52,.42,.05,0xff3b2e,'lit')
     if(rider)figure(0,-.1,{coat:0x2b3a52,y:.12})
   })
 }
 // A wheeled hospital stretcher along local z.
 function gurney(x,z,a,y=.1,rumpled=false){
   place(x,y,z,a,()=>{
     shade(0,0,.8,2.0)
     box(0,.62,0,.62,.06,1.8,0xb8bcc0)
     box(0,.69,0,.58,.08,1.74,white)
     orb(0,.75,-.68,.18,0xffffff,'',.06,.12)
     if(rumpled)for(const [u,v] of [[.1,.3],[-.12,-.1],[.05,.6]])orb(u,.73,v,.18,0xe4e2da,'',.05,.22)
     for(const u of [-.26,.26])for(const v of [-.8,.8]){cyl(u,.33,v,.02,.56,0x9aa0a6,1,'',6);orb(u,.05,v,.05,ink)}
     box(0,.3,0,.5,.03,1.5,0x9aa0a6)
   })
 }
 // An open 1960s convertible along local z (front +z): body, seats, windshield.
 function openCar(len,wid,col,seat){
   shade(0,0,wid+.4,len+.4)
   box(0,.33,0,wid,.3,len,col)
   box(0,.5,len*.33,wid-.02,.06,len*.32,col)
   box(0,.5,-len*.4,wid-.02,.06,len*.2,col)
   for(const s of [-1,1]){box(s*(wid/2-.03),.56,-.04*len,.05,.1,len*.46,col);box(s*(wid/2+.005),.42,0,.01,.025,len,chrome)}
   box(0,.4,-.04*len,wid-.1,.08,len*.46,seat)
   for(const a of [-1,1])for(const b of [-.33*len,.33*len])cyl(a*(wid/2+.01),.16,b,.16,.1,ink,1,'',12,PI/2)
   for(const a of [-1,1]){
     box(a*(wid/2-.15),.36,len/2+.005,.18,.1,.02,0xfff3d0,'lit')
     box(a*(wid/2-.12),.38,-len/2-.005,.14,.08,.02,0xd2382c,'lit')
   }
   box(0,.22,len/2+.03,wid+.04,.08,.05,chrome);box(0,.22,-len/2-.03,wid+.04,.08,.05,chrome)
   box(0,.7,len*.17,wid-.08,.3,.02,0xb9d2e0,'lit',0,0,-.45)
   box(0,.84,len*.17-.06,wid-.06,.03,.04,chrome)
 }

 return {
 // ---------- Parkland Memorial Hospital: Trauma Room One and the corridor ----------
 parkland_hospital(){
   room({wall:0x9fb4a5,dado:0x6c8a78,floor:0x8f8c80})
   for(let x=-7.2;x<7.3;x+=.6)for(let z=-4.0;z<3.1;z+=.6)if((Math.round(x/.6)+Math.round(z/.6))%2===0)box(x,.103,z,.6,.006,.6,0x9b988a)
   // The partition between Trauma Room One (left) and the corridor, its doorway.
   box(.6,1.3,-2.85,.15,2.6,2.9,0x9fb4a5);box(.6,2.3,-.85,.15,.6,1.1,0x9fb4a5)
   box(.6,.35,1.35,.15,.5,3.3,0x9fb4a5)
   box(.6,2.61,-2.3,.15,.02,4.0,section);box(.6,.61,1.35,.15,.02,3.3,section)
   box(.6,.45,-2.85,.17,.7,2.9,0x6c8a78);box(.6,.36,1.35,.17,.5,3.3,0x6c8a78)
   for(const [z,s] of [[-1.38,1],[-.32,-1]])box(.6+.42,1.0,z+s*.05,.04,1.75,.5,0xc9cfcc,'',s*.9)
   box(1.25,2.18,-.85,1.15,.34,.05,white);box(.7,2.18,-.85,.06,.06,.06,iron)
   say('TRAUMA 1',1.25,2.09,-.82,0,.034,0xb3222c)
   // Trauma Room One: the cart under the surgical lamp, a doctor at every side.
   cyl(-3.4,.45,-1.7,.2,.7,0x9aa0a6,1,'',12)
   box(-3.4,.86,-1.7,.72,.1,1.95,0xc6cacd)
   box(-3.4,.94,-1.7,.68,.06,1.86,0xeef0ec)
   orb(-3.4,.99,-1.55,.26,0xeef0ec,'',.09,.72)
   box(-3.38,.975,-2.42,.34,.01,.3,blood);orb(-3.3,.97,-2.6,.12,blood,'',.01,.1)
   box(-3.4,2.36,-1.7,.015,.68,.015,ink)
   cyl(-3.4,2.0,-1.7,.62,.18,0xdfe3e6,.55,'',20)
   cyl(-3.4,1.905,-1.7,.48,.012,0xfff8e4,1,'lit',20)
   glow(-3.4,1.75,-1.7,3.6,0xfff6e0,.55);light(-3.4,1.55,-1.7,11,0xfff4e0)
   const scrubs=0x7fa597,coat=0xe4e7e3
   for(const [x,z,c,a] of [[-4.3,-2.2,scrubs,PI/2],[-4.3,-1.2,coat,PI/2],[-2.5,-2.1,scrubs,-PI/2],[-2.5,-1.1,scrubs,-PI/2],[-3.4,-2.95,coat,0],[-3.1,-.35,0xf4f4f0,PI]])
     figure(x,z,{coat:c,hat:false,a,y:.1})
   // IV stand, oxygen, the EKG cart, the instrument tray and a glass cabinet.
   cyl(-2.2,.12,-2.8,.18,.04,iron,1,'',8);cyl(-2.2,1.0,-2.8,.015,1.8,0xb8bcc0,1,'',6)
   box(-2.2,1.78,-2.8,.4,.02,.02,0xb8bcc0);box(-2.05,1.66,-2.8,.12,.2,.05,0xdff0f5,'lit')
   for(const [x,z] of [[-6.9,-3.9],[-6.6,-3.95]])cyl(x,.55,z,.12,.9,0x3d6b48,.8,'',10)
   table(-5.3,-.9,.8,.6,0xb8bcc0,.7)
   box(-5.3,1.05,-.95,.6,.36,.4,0x5b6064);box(-5.3,1.07,-.74,.42,.22,.02,0x7dff9a,'lit')
   glow(-5.3,1.07,-.6,1.2,0x7dff9a,.35)
   table(-2.2,-.5,.8,.5,0xb8bcc0,.7)
   for(let i=0;i<5;i++)box(-2.45+i*.12,.84,-.5,.05,.012,.3,0xd8dde2)
   box(-5.4,1.1,-4.1,1.6,1.9,.35,0xe6e9e6)
   for(const x of [-5.8,-5.0])box(x,1.25,-3.92,.7,1.2,.02,0xb6d0da,'lit')
   box(-7.1,.9,-2.0,.35,.2,.6,0xeef0ee);box(-7.25,1.4,-2.0,.02,.7,.8,0xb6d0da,'lit')
   box(-7.28,1.6,.4,.03,1.1,1.6,0xc6dcea,'lit');for(let y=1.1;y<2.15;y+=.1)box(-7.26,y,.4,.02,.03,1.65,0x8a948e)
   // The corridor: Emergency sign, elevator, stretchers. One of them held the bullet.
   for(const x of [3.0,5.0])box(x,2.5,-2.8,.012,.4,.012,ink)
   box(4.0,2.18,-2.8,2.6,.38,.05,white)
   say('EMERGENCY',4.0,2.09,-2.77,0,.042,0xb3222c)
   box(5.6,1.0,-4.29,1.3,1.85,.03,0x7a7f84)
   for(const x of [5.29,5.91])box(x,.97,-4.27,.6,1.75,.02,0xb4b9bd)
   orb(5.6,2.1,-4.27,.06,0xffb347,'lit');glow(5.6,2.1,-4.1,.9,0xffb347,.5)
   gurney(6.7,-2.6,0);gurney(6.7,-.2,0)
   gurney(3.4,-1.3,.5,.1,true)
   orb(3.62,.79,-1.0,.03,gold,'lit',.03,.07);glow(3.62,.85,-1.0,.9,0xffd27a,.7)
   figure(2.5,-.5,{coat:0x6f7468,hat:false,a:.8,y:.1})                // Tomlinson
   for(const [x,z,a] of [[1.4,.3,-1.0],[1.6,-2.4,-.4],[1.7,.9,-.6]])figure(x,z,{coat:0x1f2228,a,y:.1})
   for(const [x,z,c] of [[6.3,.5,0x4a3b2e],[6.9,-.1,0x2b2d33]])figure(x,z,{coat:c,a:-2.2,y:.1})
   box(6.95,.4,.3,.4,.08,.9,wood)
   pendant(4.0,-.6,2.2,0xfff0d8,7);pendant(4.6,1.6,2.2,0xfff0d8,6)
 },

 // ---------- SS-100-X, the presidential limousine at Parkland's emergency dock ----------
 secret_service_detail(){
   slab(-8,8,-1.7,5,.04,'roadx',0xdde2e8)
   slab(-8,8,-2.6,-1.7,.32,'snow')
   box(0,.18,-1.72,16,.3,.05,0x9aa0a6)
   for(const [t,z] of [[.11,-1.5],[.22,-1.62]])box(4.2,t/2+.04,z,1.0,t,.24,0xb7b2a8)
   for(let x=-7;x<8;x+=1.8)box(x,.045,1.95,1.0,.008,.08,0xe8e2c8)
   // The brick emergency wing.
   facadeBlock(-7.8,7.8,-5,-2.6,2.5,0x99583f)
   windowGrid(-4.7,1.75,-2.58,0,5,1,.42,.46,1.0,.9,.25);windowGrid(4.7,1.75,-2.58,0,5,1,.42,.46,1.0,.9,.25)
   for(const x of [-5.6,-3.6,3.6,5.6])box(x,.95,-2.58,.5,.45,.04,coldglass,'lit')
   say('PARKLAND MEMORIAL HOSPITAL',0,2.1,-2.57,0,.045,0xf4ead2,'')
   // Doors, canopy and the red-cross sign.
   box(0,.84,-2.59,2.1,1.05,.04,ink);box(0,.84,-2.55,1.9,.98,.03,0xf2d9a8,'lit')
   box(0,.84,-2.53,.04,.98,.02,ink)
   glow(0,.9,-2.2,2.6,0xffe0b0,.45);light(0,1.0,-2.0,5,0xffe2b8)
   box(0,1.5,-1.85,4.8,.12,1.5,0x8d8f92)
   for(const x of [-2.2,2.2])cyl(x,.9,-1.25,.06,1.2,0xa6a9ac,1,'',10)
   box(0,1.72,-1.08,3.0,.32,.06,white)
   say('EMERGENCY',.25,1.63,-1.045,0,.045,0xb3222c)
   box(-1.25,1.72,-1.045,.22,.07,.02,0xb3222c,'lit');box(-1.25,1.72,-1.045,.07,.22,.02,0xb3222c,'lit')
   // SS-100-X: the navy Lincoln, open, its rear seat stained, Mrs Kennedy's roses
   // on the floor, the two flags still on the front fenders.
   place(.5,0,.9,PI/2,()=>{
     const navy=0x22346a,hide=0x3a4c78
     openCar(3.3,1.12,navy,hide)
     box(0,.53,.55,.98,.1,.36,hide);box(0,.7,.39,.98,.26,.07,hide)
     box(0,.5,-.12,.9,.08,.34,0x2a3a60)
     box(0,.53,-.78,.98,.12,.46,hide);box(0,.74,-1.03,1.0,.34,.09,hide)
     box(.14,.595,-.76,.46,.012,.32,blood);orb(-.2,.595,-.7,.13,blood,'',.01,.1);box(.05,.545,-.3,.34,.012,.22,blood)
     for(const [u,v] of [[-.25,-.42],[-.15,-.46],[-.3,-.5]])orb(u,.5,v,.06,0xb3222c)
     box(-.22,.48,-.38,.04,.02,.25,0x3f6a3a,'',.3)
     box(0,1.0,-.28,1.1,.05,.06,chrome);for(const s of [-1,1])box(s*.53,.8,-.28,.04,.4,.05,chrome)
     box(0,.62,-1.48,.62,.04,.12,chrome);for(const s of [-1,1])box(s*.36,.6,-1.6,.26,.03,.14,chrome)
     for(const s of [-1,1])box(s*.6,.2,-.6,.08,.03,1.0,chrome)
     box(.08,.86,.5,.12,.1,.03,0xffffff,'lit',0,0,-.45)
     for(const [s,us] of [[-1,true],[1,false]]){
       cyl(s*.44,.72,1.42,.012,.46,chrome,1,'',6)
       if(us)flag(s*.44-.15,.86,1.42,PI/2,.3,.19)
       else box(s*.44-.15,.86,1.42,.012,.19,.3,0x1d2f6a)
     }
   })
   // The bubble top, lifted off and laid on two trestles.
   for(const z of [-.4,.6])place(-4.6,0,z,0,()=>{box(0,.42,0,1.3,.05,.1,wood);for(const s of [-1,1])box(s*.48,.2,0,.05,.42,.3,wood,'',0,s*.2)})
   shape(hemi,-4.6,.46,.1,.6,.48,1.3,0xa9c4d4)
   for(const z of [-.6,.1,.8])box(-4.6,.48,z,1.22,.03,.04,chrome)
   box(-4.6,.47,.1,1.24,.03,2.62,chrome)
   // The follow-up car Halfback, a Dallas cruiser, the motorcycle escort.
   place(5.4,0,1.6,PI/2-.2,()=>{openCar(2.8,1.0,0x15171a,0x3a3a3c);for(const s of [-1,1])box(s*.56,.18,0,.12,.03,1.5,chrome)})
   squad(-7.0,1.0,.06);moto(2.6,3.9,-PI/2-.25);moto(4.0,4.1,-PI/2-.1,false)
   // Agents: Kellerman and Greer by the car, the rest at the doors and the bubble top.
   for(const [x,z,a,y] of [[1.1,2.25,PI,.04],[-.4,2.2,PI*.9,.04],[-1.4,-2.2,0,.32],[1.4,-2.2,0,.32],[-3.6,1.2,-.6,.04],[-5.6,-.4,.8,.04],[3.9,2.9,PI,.04],[-1.9,.2,1.2,.04]])
     figure(x,z,{coat:0x1d2026,a,y})
   figure(-6.2,-1.2,{coat:0x2b3a52,a:.6})
   cyl(-1.75,.15,1.5,.13,.22,0x8a8f94,.85,'',10)
   streetLamp(7.4,-1.4,.04,PI,.4)
 },

 // ---------- Love Field: Air Force One, 2:38 PM ----------
 love_field(){
   slab(-8,8,-5,5,.04,'snow')
   for(let x=-7.5;x<8;x+=1.2)box(x,.045,3.9,.7,.008,.09,0xe8b830)
   box(-6.2,.045,1.0,.09,.008,5.6,0xe8b830)
   const yc=2.0,zc=-1.9,R=1
   const silver=0xc3cad1,top=0xf3f3ef,band=0x4f8fc8,navy=0x1d3c78,cabin=0xd9cdb0
   const tube=(x0,x1,c,r,a0=0,a1=PI*2,open=false)=>shape(new T.CylinderGeometry(1,1,1,40,1,open,a0,a1-a0),(x0+x1)/2,yc,zc,r,x1-x0,r,c,'',0,PI/2)
   // Paint: silver belly, white crown, the blue cheatline round the windows.
   const livery=(x0,x1)=>{
     tube(x0,x1,top,R*1.006,.42,PI-.42,true)
     tube(x0,x1,band,R*1.012,-.12,.42,true)
     tube(x0,x1,navy,R*1.015,-.2,-.12,true)
   }
   tube(-4.3,-1.4,silver,R);livery(-4.3,-1.4)
   tube(1.6,7.9,silver,R);livery(1.6,7.9)
   // The cut-away stateroom where Johnson takes the oath.
   tube(-1.4,1.6,silver,R,1.35,PI*2-.95,true)
   tube(-1.4,1.6,top,R*1.006,1.35,PI-.42,true)
   for(const x of [-1.39,1.59])shape(disc,x,yc,zc,R*.97,.01,R*.97,cabin,'',0,PI/2)
   box(.1,yc-.48,zc,3.0,.06,1.6,0x6b2f2a)
   box(.1,yc+.15,zc-.62,3.0,1.2,.04,cabin)
   for(let x=-1.0;x<1.6;x+=.55)box(x,yc+.2,zc-.6,.18,.24,.02,0xbfd8ea,'lit')
   box(.1,yc-.81,zc+.58,3.0,.04,.04,section);box(.1,yc+.976,zc+.22,3.0,.04,.04,section)
   box(.1,yc-.65,zc+.6,3.0,.32,.03,section)
   const floor=yc-.45
   figure(-.15,zc-.05,{coat:0x2a2c30,hat:false,y:floor})                    // Johnson
   box(-.33,floor+.88,zc+.02,.07,.32,.08,0x2a2c30);orb(-.33,floor+1.07,zc+.02,.05,0xc29a7c)
   figure(.4,zc-.1,{coat:0xd8849c,hat:false,y:floor,skin:0xd0a888})         // Jacqueline Kennedy
   figure(-.75,zc+.15,{coat:0x24202a,hat:false,y:floor,a:.9})               // Judge Hughes
   figure(.95,zc-.25,{coat:0x6a4a5a,hat:false,y:floor,a:-.4})               // Lady Bird
   figure(-1.1,zc-.3,{coat:0x3a3c40,hat:false,y:floor,a:.6})
   glow(.1,floor+1.0,zc+.3,2.2,0xffe6b8,.35);light(.1,floor+1.5,zc+.6,6,0xffe2b0)
   // Nose, radome and the cockpit glazing.
   orb(-4.3,yc,zc,1.5,top,'',R*.995,R*.995)
   orb(-5.62,yc-.12,zc,.22,0x2b2f36,'',.38,.42)
   for(const [dz,w] of [[-.34,.3],[0,.3],[.34,.3]])box(-5.0,yc+.42,zc+dz,.3,.16,w-.04,0x1c2a35,'lit',0,.6)
   box(-4.6,yc+.05,zc+.95,1.1,.2,.06,band,'',-.25)
   // Windows down both lit segments.
   for(const [x0,x1] of [[-3.6,-1.5],[1.8,7.6]])for(let x=x0;x<x1;x+=.36)box(x,yc+.15,zc+1.02,.14,.17,.03,0x1c2a35,'lit')
   say('UNITED STATES OF AMERICA',4.75,yc+R*1.02*sin(.6),zc+R*1.02*cos(.6),0,.042,navy,'',.6)
   // Sawn end: the plane is too long for the plinth.
   shape(disc,7.905,yc,zc,R*1.016,.01,R*1.016,section,'',0,PI/2)
   shape(disc,7.91,yc,zc,R*.88,.01,R*.88,0x3a3832,'',0,PI/2)
   // The forward door, open, with the boarding stairs.
   box(-3.3,yc+.05,zc+.93,.56,1.0,.2,0x3a2e22,'lit')
   box(-3.3,yc+.05,zc+1.035,.64,1.08,.01,ink)
   box(-3.88,yc+.05,zc+1.09,.5,1.0,.05,top)
   glow(-3.3,yc+.1,zc+1.3,1.8,0xffe2b0,.4)
   const sx=-3.3,top0=yc-.52,zs=zc+1.25,run=2.25,rise=top0-.04,n=10,pitch=Math.atan2(rise,run)
   box(sx,top0,zs-.12,.86,.06,.5,0xe9e9e2)
   for(let i=0;i<n;i++)box(sx,top0-(i+1)*rise/(n+1),zs+.13+(i+.5)*run/n,.72,.04,.2,0xe9e9e2)
   for(const s of [-1,1]){
     box(sx+s*.38,top0/2,zs+.13+run/2,.05,.14,Math.hypot(run,rise),0xd5d5ce,'',0,0,pitch)
     railing(sx+s*.4,zs+.13,sx+s*.4,zs+.13+run,top0,.04,.5,0xd5d5ce)
     box(sx+s*.32,top0/2-.05,zs,.06,top0-.1,.06,0x8a8f94)
   }
   box(sx,.3,zs+.5,.9,.3,1.3,0x5a6066)
   for(const z of [zs+.0,zs+1.0])for(const s of [-1,1])cyl(sx+s*.45,.12,z,.12,.08,ink,1,'',10,PI/2)
   // Landing gear.
   cyl(-4.4,.55,zc,.05,.95,0x9aa0a6,1,'',8);for(const s of [-1,1])cyl(-4.4,.14,zc+s*.12,.12,.08,ink,1,'',12,PI/2)
   for(const dz of [-.45,.45]){cyl(3.6,.5,zc+dz,.07,.9,0x9aa0a6,1,'',8);for(const dx of [-.22,.22])cyl(3.6+dx,.17,zc+dz,.17,.18,ink,1,'',12,PI/2)}
   // The swept wing and an inboard engine behind the fuselage.
   place(3.4,yc-.62,zc-.7,-.62,()=>{
     box(0,0,-1.55,2.3,.1,3.1,silver)
     box(.05,-.42,-1.5,.06,.4,.5,silver)
     cyl(-.25,-.72,-1.5,.26,1.5,0xb4bbc2,.85,'',16,PI/2)
     cyl(-1.0,-.72,-1.5,.18,.02,ink,1,'',16,PI/2)
   })
   // On the apron: the hearse, agents and the press at the foot of the stairs.
   car(5.9,2.0,-PI/2,0x6c7075)
   for(const [x,z,c,a] of [[-2.4,2.3,0x1d2026,-.4],[-4.2,2.6,0x1d2026,.4],[-1.4,1.6,0x3e5f8a,-.8],[-2.1,3.4,0x4a3b2e,.2],[4.1,3.2,0x1d2026,-1.2]])figure(x,z,{coat:c,a})
   figure(-3.3,zs+.02,{coat:0x1d2026,y:top0+.03,a:.2})
   flash(-2.8,3.0,{coat:0x3a3530,a:PI+.6})
 },

 // ---------- Dallas Trade Mart: the banquet that never began ----------
 trade_mart(){
   room({wall:0xd9ceb4,dado:0xb3a382,floor:0x9c9078,height:3.2})
   for(let x=-7.0;x<7.4;x+=1.0)if(Math.abs(x)>1)box(x,.103,-.65,.02,.006,7.8,0xb8ad96)
   box(0,.104,.4,1.7,.008,5.2,0x8c1722)
   // Two tiers of balconies round the courtyard, greenery on the rails.
   for(const [y,d] of [[1.35,.85],[2.4,.6]]){
     box(0,y-.04,-4.3+d/2,14.9,.08,d,0xcfc4a8);box(0,y-.14,-4.3+d,14.9,.2,.04,0xb8ab8c)
     railing(-7.3,-4.3+d+.02,7.3,-4.3+d+.02,y,y,.3,0xbfa36a)
     box(-7.3+d/2,y-.04,-.7,d,.08,7.2,0xcfc4a8);box(-7.3+d,y-.14,-.7,.04,.2,7.2,0xb8ab8c)
     railing(-7.3+d+.02,-4.3+d,-7.3+d+.02,2.9,y,y,.3,0xbfa36a)
     box(.3,y+.08,-4.3+d-.12,14.2,.16,.16,0x7a5a3e)
     for(let x=-6.6;x<7.2;x+=.45)orb(x+rnd()*.2,y+.2,-4.3+d-.12,.13,[0x3f6a3a,0x4d7a40][Math.floor(rnd()*2)],'',.13,.11)
     for(let x=-6.4;x<7.2;x+=1.3)box(x,y-.42,-4.3+d+.06,.06,.5,.06,0x4d7a40)
   }
   for(let i=0;i<9;i++)figure(-6.0+i*1.55+(rnd()-.5)*.4,-3.85,{coat:[0x2b2d33,0x6a4a5a,0x2d4b3c,0x4a3b2e][i%4],y:1.35,hat:i%3===0})
   for(const x of [-3.6,-1.2,1.2,3.6])flag(x,2.0,-3.68,0,.7,.42)
   // A blue drape behind the head table, the presidential seal on it.
   box(0,.75,-4.27,6.6,1.15,.03,0x1d2f6a)
   for(let x=-3.2;x<3.3;x+=.4)box(x,.75,-4.25,.03,1.15,.012,0x16244f)
   shape(disc,0,.82,-4.25,.36,.02,.36,0xbfa36a,'',0,0,PI/2);shape(disc,0,.82,-4.235,.3,.02,.3,0x1d2f6a,'',0,0,PI/2)
   orb(0,.84,-4.22,.12,0xbfa36a,'',.1,.02)
   // The head table on its dais, every chair empty, the lectern with the seal.
   box(0,.25,-2.75,7.4,.3,1.5,0x6b4a32)
   box(0,1.1,-2.95,6.4,.05,.62,white);box(0,.75,-2.65,6.4,.7,.02,white)
   for(let x=-2.8;x<=2.81;x+=.8){seat(x,.4,-3.5,0,0x7a2a2a);cyl(x,1.14,-2.85,.1,.012,0xffffff,1,'',12);cyl(x+.18,1.19,-2.95,.03,.1,0xdfeef5,1,'lit',8)}
   box(0,.95,-2.12,.62,1.1,.42,wood);box(0,1.52,-2.2,.7,.05,.5,wood)
   shape(disc,0,1.12,-1.9,.18,.02,.18,0xbfa36a,'',0,0,PI/2);shape(disc,0,1.12,-1.89,.15,.02,.15,0x1d2f6a,'',0,0,PI/2)
   for(const dx of [-.08,.08]){cyl(dx,1.65,-2.1,.01,.22,ink,1,'',6);orb(dx,1.78,-2.08,.035,0x9aa0a6)}
   // Round tables set for 2,600, the yellow roses, the food going cold.
   for(const x of [-5.5,-2.9,2.9,5.5])for(const z of [-.5,1.6]){
     cyl(x,.45,z,.66,.7,0xf1eee4,1,'',22);cyl(x,.81,z,.68,.03,white,1,'',22)
     for(let k=0;k<6;k++){
       const a=k*PI/3+.3
       cyl(x+sin(a)*.46,.83,z+cos(a)*.46,.1,.012,0xffffff,1,'',12)
       if(Math.abs(cos(a))<.95||cos(a)<0)seat(x+sin(a)*.95,.1,z+cos(a)*.95,a+PI,0x7a2a2a)
     }
     orb(x,.92,z,.1,0xf2c230);for(const [u,v] of [[.07,.05],[-.06,.06],[0,-.08]])orb(x+u,.92,z+v,.06,0xf2c230)
   }
   // Waiters standing still round a transistor radio; guests drifting to listen.
   for(const [x,z,a] of [[-1.0,.2,.6],[-.3,-.6,PI*.9],[1.1,1.4,-2.4],[-1.3,1.6,2.2]])figure(x,z,{coat:0xf0ede4,hat:false,a,y:.1})
   box(-.7,.82,-.1,.18,.12,.06,0x8c1722);glow(-.7,.85,0,.7,0xffd08a,.4)
   for(const [x,z,c] of [[4.2,.6,0x2b2d33],[4.6,2.6,0x5a3a4a],[-4.2,2.6,0x2b2d33],[-4.2,.5,0x6a5a3a]])figure(x,z,{coat:c,y:.1,a:-PI/2*Math.sign(x)})
   plant(-6.9,2.7);plant(6.9,2.7);plant(-6.9,-3.9);plant(6.9,-3.9)
   for(const x of [-4.2,0,4.2])pendant(x,.5,2.3,0xffe6b8,8)
   glow(0,3.0,-1.5,6,0xfff6e0,.25)
 },

 // ---------- Dallas Police Headquarters: the third-floor hallway ----------
 dallas_police_hq(){
   const wall=0xa9ae98,dado=0x667361
   room({wall,dado,floor:0x80796a})
   for(let x=-7.2;x<7.3;x+=.5)box(x,.103,-.65,.012,.006,7.6,0x6e685c)
   // Office doors with frosted glass along the hallway.
   for(const [x,label] of [[-5.6,'BURGLARY'],[-1.6,''],[2.2,'JUVENILE'],[5.9,'']]){
     box(x,.95,-4.29,.9,1.75,.03,0x5a3a24)
     box(x,1.35,-4.27,.66,.7,.02,0xe8e4d4,'lit')
     if(label)say(label,x,1.48,-4.25,0,.02,ink,'')
     box(x+.3,.9,-4.25,.06,.06,.04,brass)
   }
   for(const z of [-3.2]){box(-7.28,1.45,z,.03,1.3,1.0,0xd8e6ee,'lit');box(-7.26,1.45,z,.02,1.3,.05,0x4a4a40);box(-7.26,1.45,z,.02,.05,1.0,0x4a4a40)}
   // Sawn partition: the hallway behind, Captain Fritz's office and the press room in front.
   const low=(x,z,w,d)=>{box(x,.35,z,w,.5,d,wall);box(x,.61,z,w,.02,d,section)}
   low(-5.05,-1.05,4.5,.15);low(1.6,-1.05,6.2,.15);low(-.75,.95,.15,3.85)
   box(-5.05,.36,-.965,3.2,.2,.02,0xe8e4d4);say('HOMICIDE AND ROBBERY',-5.05,.3,-.95,0,.022,ink,'')
   // Fritz's office: the desk, Oswald's empty chair, and no tape recorder.
   table(-4.4,.9,1.6,.9,0x5b3a26,.62)
   box(-4.9,.82,.8,.36,.06,.26,0xe8e2cc);cyl(-3.9,.8,1.1,.09,.03,0x8e9398,1,'',10)
   cyl(-4.6,.87,.6,.1,.11,0xe9e2cc,.82,'',10);cyl(-4.6,.82,.6,.21,.015,0xe9e2cc,1,'',14)
   seat(-4.4,.1,1.75,PI,0x3b2a1e);seat(-4.4,.1,.0,0,0x3b2a1e)
   box(-7.0,.85,-.2,.55,1.5,.6,0x7c8288);for(const y of [.4,.8,1.2])box(-6.71,y,-.2,.02,.03,.3,0x3b3f44)
   box(-7.28,1.45,1.4,.03,1.3,1.0,0xd8e6ee,'lit');for(let y=.85;y<2.1;y+=.09)box(-7.26,y,1.4,.02,.03,1.05,0x7a7c70)
   lawman(-5.6,1.6,{a:.6,y:.1})
   pendant(-4.4,.9,2.1,0xffd08c,6)
   // The hallway: Oswald led through between detectives in Stetsons.
   lawman(-.1,-2.6,{a:-PI/2,y:.1});lawman(1.35,-2.4,{a:-PI/2,y:.1})
   figure(.62,-2.5,{coat:0x4a3a30,hat:false,a:-PI/2+.3,y:.1})                // Oswald
   box(.8,.85,-2.5,.08,.08,.16,0x9aa0a6)
   tvcam(-2.4,-3.1,1.6,'WFAA');tvcam(3.6,-3.6,-2.0,'NBC');tvcam(2.6,-1.5,-1.0,'CBS')
   flood(-3.6,-3.9,.8);flood(4.6,-1.6,-1.8)
   cable([[-2.4,-3.1],[-3.0,-2.0],[-2.1,-1.6],[-1.9,-.4],[-1.0,.6],[-.2,1.4]])
   cable([[3.6,-3.6],[4.6,-3.9],[5.4,-3.4],[6.4,-3.8],[7.2,-3.5]])
   cable([[2.6,-1.5],[3.4,-1.3],[4.0,-1.9],[5.4,-1.5],[6.6,-2.0],[7.2,-1.7]])
   cable([[-3.6,-3.9],[-2.6,-4.1],[-.6,-3.8],[1.0,-4.1],[3.6,-3.6]])
   const coats=[0x2b2d33,0x3a3530,0x4a3b2e,0x1f2a36,0x353331,0x5a5450]
   for(const [x,z,a] of [[-1.2,-3.7,.4],[-.3,-3.9,.1],[.9,-3.8,0],[2.0,-3.6,-.4],[-1.3,-1.6,2.2],[-.4,-1.5,2.8],[2.1,-2.9,-1.4],[3.0,-2.6,-1.6],[-3.3,-2.6,1.4],[5.4,-3.0,-1.7],[6.4,-2.4,-1.6]])
     figure(x,z,{coat:coats[Math.floor(rnd()*6)],a,y:.1})
   flash(.3,-1.55,{coat:0x3a3530,a:PI,y:.1});flash(-.9,-3.5,{coat:0x2b2d33,a:.3,y:.1})
   // Jack Ruby, at ease in the crowd at the end of the hall.
   figure(5.7,-1.6,{coat:0x22242a,a:-2.0,y:.1})
   // The press room: telephones and typewriters on a long table.
   table(3.0,2.45,4.4,.7,0x6b5a45,.66)
   for(const x of [1.4,2.6,3.8])box(x,.85,2.5,.26,.1,.2,0x161618)
   for(const x of [2.0,4.4])box(x,.86,2.45,.5,.14,.36,0x2c2f2e)
   figure(4.4,1.75,{coat:0x3a3530,a:PI,y:.1});figure(1.4,1.8,{coat:0x4a3b2e,a:PI+.3,y:.1})
   box(6.9,.4,.6,.45,.06,2.0,wood);box(7.15,.65,.6,.05,.4,2.0,wood)
   for(const x of [-3.6,.4,4.4])pendant(x,-2.6,2.2,0xfff0d0,7)
   pendant(3.0,1.0,2.2,0xffe0b0,5)
 },

 // ---------- The midnight press conference in the assembly room ----------
 midnight_press_conf(){
   room({wall:0x8a8672,dado:0x5b5848,floor:0x6e6658,height:2.8})
   // The lineup stage with its height lines.
   box(-.6,.35,-3.35,8.0,.5,1.9,0x4a3a2c);box(-.6,.61,-2.42,8.0,.03,.06,0x2a2018)
   for(let i=0;i<8;i++)box(-.6,.78+i*.2,-4.28,6.4,.018,.01,0xe8e2cc,'lit')
   for(const [i,t] of [[2,'4'],[4,'5'],[6,'6']])say(t,-3.95,.74+i*.2,-4.27,0,.03,0xe8e2cc)
   // Oswald under the lights, detectives either side; Wade at the lectern.
   figure(-.8,-3.3,{coat:0x4a3a30,hat:false,y:.6})
   box(-.8,1.3,-3.18,.1,.08,.12,0x9aa0a6)
   lawman(-1.6,-3.5,{y:.6});lawman(.0,-3.6,{y:.6})
   box(2.1,1.05,-2.75,.6,.9,.42,wood);box(2.1,1.52,-2.8,.68,.05,.5,wood)
   for(let i=0;i<6;i++){const a=(i-2.5)*.18;cyl(2.1+sin(a)*.2,1.68,-2.6+cos(a)*.05,.01,.28,ink,1,'',6);orb(2.1+sin(a)*.24,1.84,-2.55,.035,0x9aa0a6)}
   figure(2.1,-3.35,{coat:0x2a2c34,hat:false,y:.6})                          // Henry Wade
   // TV floods on stands blast the stage white.
   flood(-4.4,-1.2,PI-.7,.1,1.9);flood(3.9,-1.2,PI+.8,.1,1.9);flood(-.8,-.6,PI,.1,2.1)
   light(2.1,1.9,-2.0,6,0xfff0d8)
   light(-.6,2.0,-2.4,12,0xfff4e0);glow(-.6,1.4,-3.0,5,0xfff6e4,.3)
   // Pandemonium: reporters, cameras held high, flash bulbs.
   const coats=[0x2b2d33,0x3a3530,0x4a3b2e,0x1f2a36,0x353331,0x5a5450]
   for(let i=0;i<20;i++){
     const x=-3.6+(i%7)*1.15+(rnd()-.5)*.35,z=-1.75+Math.floor(i/7)*.95+(rnd()-.5)*.3
     if(Math.abs(x+.8)<.5&&z>-.9)continue
     if(i%4===1)flash(x,z,{coat:coats[i%6],a:PI+(rnd()-.5)*.5,y:.1})
     else figure(x,z,{coat:coats[i%6],a:PI+(rnd()-.5)*.6,y:.1,hat:i%3!==2})
   }
   tvcam(-5.6,-1.2,.6,'KRLD');tvcam(5.0,-1.4,-.7,'ABC')
   cable([[-5.6,-1.2],[-6.6,-1.8],[-6.3,-3.0],[-7.2,-3.6]]);cable([[5.0,-1.4],[6.2,-.4],[5.8,.6],[7.2,1.0]])
   // Jack Ruby on a table at the back of the room.
   table(4.8,1.7,1.5,.8,0x5b4a36)
   figure(4.8,1.65,{coat:0x22242a,a:PI-.3,y:.81})
   chair(3.6,2.2,PI*.8);chair(6.2,1.5,-PI*.6)
   for(const x of [-3.6,2.8])pendant(x,.6,2.3,0xfff0d0,6)
 },

 // ---------- Western Union, 1044 Main Street: 11:17 AM, Sunday ----------
 western_union(){
   slab(-8,8,2.3,5,.03,'roadx',0xdde2e8)
   slab(1.6,3.4,-5,2.3,.03,'roadz',0xdde2e8)
   slab(-8,1.6,-.6,2.3,.07,'snow');slab(3.4,8,-.6,2.3,.07,'snow')
   box(-3.2,.04,2.3,9.6,.09,.07,0x9aa0a6);box(5.7,.04,2.3,4.6,.09,.07,0x9aa0a6)
   for(const x of [1.6,3.4])box(x,.04,.85,.07,.09,2.9,0x9aa0a6)
   for(let k=0;k<6;k++)box(2.5,.035,2.6+k*.38,1.5,.01,.2,0xf0f0ea)
   // The office in section: counter, clock, the wire form, the clerk.
   slab(-7.6,1.2,-4.6,-.6,.1,'',0x6b5a45)
   box(-3.2,1.4,-4.45,8.8,2.8,.3,0xcdb894);box(-7.45,1.4,-2.6,.3,2.8,4.0,0xcdb894)
   box(-3.2,.45,-4.29,8.5,.7,.02,0x6b4226);box(-7.29,.45,-2.6,.02,.7,3.7,0x6b4226)
   box(-3.2,2.81,-4.45,8.8,.02,.3,section);box(-7.45,2.81,-2.6,.3,.02,4.0,section)
   box(1.05,.3,-2.6,.3,.6,4.0,0x9a6a4e);box(1.05,.61,-2.6,.3,.02,4.0,section)
   box(-3.75,.3,-.75,7.7,.6,.3,0x9a6a4e);box(-3.75,.61,-.75,7.7,.02,.3,section)
   box(-3.75,.36,-.595,7.4,.3,.02,ink);say('WESTERN UNION',-3.75,.27,-.58,0,.048,0xf2c230)
   box(.55,.06,-.75,.7,.12,.3,0x6b5a45)
   box(-3.4,.55,-2.6,5.2,.9,.5,0x6b4226);box(-3.4,1.02,-2.55,5.3,.05,.62,0x3e2414)
   for(let x=-5.8;x<-1.0;x+=.65)box(x,.55,-2.34,.03,.8,.02,0x4a2c1a)
   for(let x=-5.2;x<-1.2;x+=1.0)box(x,1.3,-2.7,.03,.5,.03,brass)
   box(-3.2,1.55,-2.7,4.0,.03,.03,brass)
   box(-2.7,1.052,-2.38,.32,.006,.22,0xf2e6a8,'lit');box(-2.6,1.08,-2.3,.12,.012,.012,ink,'',.4)
   box(-4.3,1.12,-2.75,.4,.14,.3,0x2c2f2e);box(-4.3,1.25,-2.85,.3,.12,.02,0xf2eee2,'lit')
   clock(-3.0,2.2,-4.28,0,.32,11,17)
   box(-5.6,1.9,-4.28,1.4,.85,.02,0x6b4a2a);box(-5.6,1.9,-4.27,1.25,.72,.01,0x7f9fb6)
   for(const [x,y,w,hh] of [[-5.75,1.98,.8,.36],[-5.3,1.86,.6,.4],[-5.45,1.66,.22,.14],[-5.9,1.82,.4,.2]])box(x,y,-4.26,w,hh,.01,0xd8c08a)
   box(-7.28,1.6,-2.4,.03,1.3,1.4,0xf2d79a,'lit');for(let y=1.0;y<2.25;y+=.09)box(-7.26,y,-2.4,.02,.035,1.45,0x8a6a3a)
   glow(-7.0,1.6,-2.4,2.4,0xffd28a,.3)
   box(-.6,1.0,-4.29,.8,1.7,.03,0x5a3a24)
   figure(-2.7,-3.1,{coat:0x4a4a42,hat:false,y:.1,skin:0xd0aa8c})            // the clerk
   figure(-2.75,-1.85,{coat:0x22242a,a:PI,y:.1})                             // Ruby
   pendant(-4.6,-2.4,2.3,0xffd08c,7);pendant(-1.2,-2.0,2.3,0xffd08c,6)
   // One block east: the Municipal Building and its Main Street ramp.
   facadeBlock(3.4,8,-5,-.8,3.3,0xb8a07c)
   windowGrid(5.7,1.75,-.78,0,6,3,.34,.4,.72,.6,.2)
   box(5.2,.6,-.78,1.5,1.1,.04,0x0d0e10,'lit');box(5.2,1.2,-.76,1.7,.12,.06,0x8a7a60)
   box(5.2,.07,-.45,1.5,.02,.7,0x3a3c40)
   say('POLICE',6.9,.92,-.75,0,.04,0x1a1a1a,'')
   figure(4.6,-.3,{coat:0x2b3a52,a:PI/2,hat:false});cyl(4.6,1.07,-.3,.11,.07,0x1a2236,1,'',10)
   // Ruby's four minutes: dashes from the office door to the ramp.
   for(let x=1.0;x<4.5;x+=.32)box(x,x>1.6&&x<3.4?.04:.08,.1+(x-1.0)*-.1,.18,.01,.05,0xc0281e,'lit',-.1)
   // Main Street on a Sunday morning: Ruby's car with Sheba waiting inside.
   car(-5.4,3.2,PI/2,0xece9e0);orb(-5.4,.62,3.15,.08,0x6a3a1a,'',.07,.12)
   squad(6.0,3.3,-PI/2);car(-.8,4.3,-PI/2,0x5c6b78)
   cyl(1.45,.95,2.05,.035,1.8,iron,1,'',8);box(1.45,1.7,2.05,.22,.6,.22,0x3a4a30)
   for(const [y,c] of [[1.88,0xd2382c],[1.7,0xe8b830],[1.52,0x3fae5a]])orb(1.45,y,2.17,.06,c,y===1.88?'lit':'')
   box(1.45,2.0,2.05,.6,.1,.02,0x2f5a3a);say('MAIN ST',1.45,1.97,2.07,0,.014,0xffffff)
   figure(-7.2,.1,{coat:0x5a3a4a,hat:false,a:.4});streetLamp(-.4,2.1,.07,PI,.4)
 },
 }
}
