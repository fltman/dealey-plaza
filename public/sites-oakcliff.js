// Close-up miniatures, see sites.js for the plinth and the helper kit.
// Oak Cliff on Friday 22 November 1963, Jack Ruby's Dallas, and Sylvia
// Odio's door in September. North is not fixed: each board is turned so the
// focal point faces the camera (+z, slightly from the right).
export const oakcliffLayout={
 rooming_house:{spot:[1.4,.08,2.1,'x'],anchor:[-3.2,3.8,-2.6]},
 tippit_scene:{spot:[-4.4,.08,.33,'x'],anchor:[-2.2,2.9,-2.4]},
 oak_cliff_tenth_patton:{spot:[-.6,.08,4.18,'x'],anchor:[1.4,3.0,-3.0]},
 texas_theatre:{spot:[-5.4,.08,2.55,'x'],anchor:[-1,3.5,-4.4]},
 ruby_apartment:{spot:[-1.2,.1,2.3,'x'],anchor:[-5.2,2.8,-1.8]},
 carousel_club:{spot:[2.2,1.45,1.6,'x'],anchor:[.8,3.8,-2.8]},
 odio_apartment:{spot:[-3.4,.1,.2,'x'],anchor:[-3.4,2.9,-2.6]},
}
export function oakcliffSites(h){
 const {T,PI,sin,cos,rnd,box,cyl,orb,shade,glow,light,place,shape,slab,windowGrid,facadeBlock,streetLamp,tree,railing,car,sign,door,chimney,
   roof,figure,beacon,police,room,pendant,chair,table,avenue,shopWindow,thread}=h
 const {ink,slate,copper,iron,plaster,stone,snow,sodium,warm,coldglass,brass,gold,cream,ruby,wood,trim}=h.colours
 const grass=0x7d7a4c, pier=0x6b645b, kerbc=0x9aa0a6, roofc=0x4b4239, white=0xeeeae0, blue=0x1d2537
 const dim=(c,f)=>new T.Color(c).multiplyScalar(f).getHex()
 // The kit's sign() knows only a few letters; this five-row font has them all.
 const font={A:['.##.','#..#','####','#..#','#..#'],B:['###.','#..#','###.','#..#','###.'],C:['.###','#...','#...','#...','.###'],
  D:['###.','#..#','#..#','#..#','###.'],E:['####','#...','###.','#...','####'],F:['####','#...','###.','#...','#...'],
  G:['.##.','#...','#.##','#..#','.##.'],H:['#..#','#..#','####','#..#','#..#'],I:['###','.#.','.#.','.#.','###'],
  J:['..##','...#','...#','#..#','.##.'],K:['#..#','#.#.','##..','#.#.','#..#'],L:['#...','#...','#...','#...','####'],
  M:['#...#','##.##','#.#.#','#...#','#...#'],N:['#..#','##.#','#.##','#..#','#..#'],O:['.##.','#..#','#..#','#..#','.##.'],
  P:['###.','#..#','###.','#...','#...'],Q:['.##.','#..#','#..#','#.#.','.#.#'],R:['###.','#..#','###.','#.#.','#..#'],
  S:['.###','#...','.##.','...#','###.'],T:['###','.#.','.#.','.#.','.#.'],U:['#..#','#..#','#..#','#..#','.##.'],
  V:['#...#','#...#','.#.#.','.#.#.','..#..'],W:['#...#','#...#','#.#.#','##.##','#...#'],X:['#...#','.#.#.','..#..','.#.#.','#...#'],
  Y:['#...#','.#.#.','..#..','..#..','..#..'],Z:['####','...#','.##.','#...','####'],
  0:['.##.','#..#','#..#','#..#','.##.'],1:['.#.','##.','.#.','.#.','###'],2:['###.','...#','.##.','#...','####'],
  3:['###.','...#','.##.','...#','###.'],4:['#..#','#..#','####','...#','...#'],5:['####','#...','###.','...#','###.'],
  6:['.##.','#...','###.','#..#','.##.'],7:['####','...#','..#.','.#..','.#..'],8:['.##.','#..#','.##.','#..#','.##.'],
  9:['.##.','#..#','.###','...#','.##.'],'.':['.','.','.','.','#'],'*':['.....','.#.#.','..#..','.#.#.','.....']}
 // Text standing up (rows rise from y), or lying flat on a table (flat).
 function say(text,x,y,z,a,px,c,flat=false){
   const width=[...text].reduce((s,ch)=>s+(font[ch]?font[ch][0].length+1:2),-1)
   place(x,y,z,a,()=>{
     let cx=-width*px/2
     for(const ch of text){
       const g=font[ch]
       if(!g){cx+=2*px;continue}
       g.forEach((row,r)=>[...row].forEach((on,i)=>{
         if(on!=='#')return
         if(flat)box(cx+(i+.5)*px,0,(r-2)*px,px*.86,.008,px*.86,c,'lit')
         else box(cx+(i+.5)*px,(4-r)*px,0,px*.86,px*.86,.03,c,'lit')
       }))
       cx+=(g[0].length+1)*px
     }
   })
 }
 // Dry November lawn, inset a hair so streets laid to the edge don't flicker.
 const lawn=()=>slab(-7.995,7.995,-4.995,4.995,.04,'',grass)
 const kerbX=(x0,x1,z)=>box((x0+x1)/2,.06,z,x1-x0,.06,.07,kerbc)
 const kerbZ=(z0,z1,x)=>box(x,.06,(z0+z1)/2,.07,.06,z1-z0,kerbc)
 // A Texas live oak, still in leaf in November.
 function oak(x,z,s=1,y=.04){
   shade(x,z,1.9*s,1.9*s,y+.03)
   cyl(x,y+.7*s,z,.1*s,1.4*s,0x3a2e25,.65,'',8)
   for(let j=0;j<7;j++){
     const a=j*2.39,r=j?(.42+rnd()*.25)*s:0
     orb(x+cos(a)*r,y+(j?1.5+rnd()*.35:1.85)*s,z+sin(a)*r,(.42+rnd()*.16)*s,[0x4c5a2a,0x5f6a30,0x6f6630,0x7a5c2c][Math.floor(rnd()*4)],'',(.32+rnd()*.1)*s)
   }
 }
 function shrub(x,z,s=1){orb(x,.12,z,.28*s,[0x4c5a2a,0x55602c][Math.floor(rnd()*2)],'',.22*s)}
 // Creosoted telephone pole with its crossarm; wires are thin boxes.
 function pole(x,z,ht=3.1){
   cyl(x,ht/2,z,.05,ht,0x4a3a2c,.8,'',6);box(x,ht-.25,z,.9,.05,.06,0x4a3a2c)
   for(const u of [-.35,.35])cyl(x+u,ht-.19,z,.025,.07,0xd8d0c0,1,'',6)
 }
 const wire=(x0,x1,z,y)=>box((x0+x1)/2,y,z,x1-x0,.012,.012,ink)
 // A one-storey frame bungalow on piers: clapboard, hip roof, porch.
 function bungalow(x,z,w,d,c,{a=0,ht=1.15,rc=roofc,lit=false,dx=0,porch=true}={}){
   const Y=.22,top=Y+ht,f=d/2
   place(x,0,z,a,()=>{
     box(0,Y/2,0,w+.04,Y,d+.04,pier)
     box(0,Y+ht/2,0,w,ht,d,c)
     for(let v=Y+.1;v<top-.04;v+=.12)box(0,v,f+.006,w,.014,.012,dim(c,.78))
     roof(0,top+.32,0,w+.3,.64,d+.3,rc)
     for(const u of [-.3,.3]){
       const wx=u*w;if(Math.abs(wx-dx)<.6)continue
       box(wx,Y+ht*.55,f+.012,.56,.62,.02,white)
       box(wx,Y+ht*.55,f+.03,.44,.5,.03,lit?0xffcf86:coldglass,'lit')
       box(wx,Y+ht*.55,f+.05,.03,.5,.02,white)
     }
     for(const s of [-1,1]){box(s*(w/2+.012),Y+ht*.55,0,.02,.5,.5,white);box(s*(w/2+.03),Y+ht*.55,0,.03,.4,.4,coldglass,'lit')}
     door(dx,Y,f,0,.36,.78,lit)
     if(porch){
       box(dx,Y/2,f+.4,1.3,Y,.8,0x8a8378)
       box(dx,.08,f+.9,.6,.12,.2,0x8a8378)
       for(const s of [-1,1])cyl(dx+s*.6,Y+(ht-.05)/2,f+.74,.035,ht-.05,white,1,'',6)
       box(dx,top-.02,f+.42,1.42,.05,.9,rc)
     }
   })
 }
 // A man fallen on his back, head toward local −x.
 function fallen(x,z,a,coat,{y=.05,cap=0}={}){
   place(x,y,z,a,()=>{
     shade(0,0,1.3,.8)
     cyl(0,.15,0,.15,.52,coat,.72,'',10,PI/2)
     orb(-.37,.1,0,.1,0xc29a7c)
     for(const s of [-.07,.07])box(.45,.06,s*1.3,.44,.1,.11,0x15161a)
     for(const s of [-1,1])box(-.1,.07,s*.24,.4,.08,.1,coat,'',s*.5)
     if(cap){cyl(-.66,.05,.22,.12,.08,cap,1,'',10);cyl(-.66,.015,.22,.15,.02,ink,1,'',10)}
   })
 }
 // Patrol car with the driver's door standing open (car faces local +z).
 function openDoor(x,z,a,c=0xe4e7ea){
   place(x,0,z,a,()=>place(.43,0,.36,-.95,()=>{
     box(.02,.36,-.28,.04,.3,.56,c);box(.02,.56,-.28,.035,.16,.5,0x1c2a35,'lit')
   }))
 }
 function pickup(x,z,a,c){
   place(x,0,z,a,()=>{
     shade(0,0,1.25,2.5)
     box(0,.32,.35,.84,.3,1.4,c)
     box(0,.58,.25,.8,.3,.7,c);box(0,.59,.25,.82,.2,.64,0x1c2a35,'lit');box(0,.74,.25,.8,.03,.72,c)
     box(0,.2,-.6,.84,.16,1.0,c)
     for(const s of [-1,1])box(s*.4,.42,-.6,.05,.3,1.0,c)
     box(0,.42,-1.08,.84,.3,.05,c)
     box(0,.2,1.07,.9,.1,.06,0x9fa4a8)
     for(const a of [-1,1])for(const b of [-.66,.68])cyl(a*.42,.15,b,.15,.1,ink,1,'',12,PI/2)
     for(const a of [-1,1]){box(a*.3,.33,1.06,.16,.12,.03,0xfff3d0,'lit');box(a*.36,.36,-1.11,.08,.1,.02,0xd2382c,'lit')}
   })
 }
 // A Rambler-style station wagon: a car with the roof carried to the tail.
 function wagon(x,z,a,c){
   car(x,z,a,c)
   place(x,0,z,a,()=>{box(0,.56,-.72,.8,.26,.62,c);box(0,.57,-.72,.82,.2,.56,0x1c2a35,'lit');box(0,.71,-.72,.8,.03,.64,0xe8e4d8)})
 }
 function dachshund(x,z,a,c){
   place(x,.1,z,a,()=>{
     shade(0,0,.3,.6)
     orb(0,.15,0,.07,c,'',.065,.2)
     orb(0,.2,.21,.055,c);orb(0,.18,.29,.035,c,'',.03,.05);orb(0,.18,.33,.015,ink)
     for(const s of [-1,1])orb(s*.05,.17,.2,.02,dim(c,.7),'',.05,.03)
     for(const [u,v] of [[-.04,.12],[.04,.12],[-.04,-.12],[.04,-.12]])box(u,.05,v,.025,.1,.025,c)
     box(0,.19,-.22,.015,.015,.1,c,'',0,0,0)
   })
 }
 const sawn=(x,y,z,w,d)=>box(x,y+.01,z,w,.02,d,0xd8d0c0)

 return {
 // ---------- 1026 North Beckley Avenue: Oswald's rooming house ----------
 rooming_house(){
   lawn()
   slab(-8,8,2.75,5,.05,'roadx',0xdde2e8);kerbX(-8,8,2.75)
   slab(-8,8,1.75,2.5,.08,'snow')
   slab(-2.5,-1.9,.45,1.75,.065,'snow')
   // The two-storey frame house; the ground floor is hollow behind the
   // living-room window, where Earlene Roberts stands watching the street.
   const W=0xd9d3c2,Y=.25,F=1.25
   box(-3.2,Y/2,-2.62,6.04,Y,3.39,pier)
   slab(-6.1,-.3,-4.2,-1.05,Y+.01,'',0x6b4a32,.02)
   box(-3.2,Y+F+F/2,-2.62,6,F,3.35,W)
   box(-3.2,Y+F/2,-4.25,6,F,.1,W)
   box(-6.15,Y+F/2,-2.62,.1,F,3.35,W);box(-.25,Y+F/2,-2.62,.1,F,3.35,W)
   box(-5.65,Y+F/2,-1.0,1.1,F,.1,W);box(-2.1,Y+F/2,-1.0,3.8,F,.1,W)
   box(-4.55,(Y+.62)/2,-1.0,1.1,.62-Y,.1,W);box(-4.55,1.475,-1.0,1.1,.05,.1,W)
   for(const [x,y,w,hh] of [[-5.1,1.05,.05,.9],[-4.0,1.05,.05,.9],[-4.55,.6,1.16,.05],[-4.55,1.47,1.16,.05]])box(x,y,-.93,w,hh,.03,white)
   for(let v=Y+.1;v<Y+2*F-.05;v+=.12){
     const c=dim(W,.8)
     if(v>.6&&v<1.5){box(-5.65,v,-.945,1.1,.012,.01,c);box(-2.1,v,-.945,3.8,.012,.01,c)}
     else box(-3.2,v,-.945,6,.012,.01,c)
     if(v>Y+F)box(-.195,v,-2.62,.01,.012,3.35,c)
   }
   for(const x of [-5.0,-3.2,-1.4]){
     box(x,Y+F+.6,-.93,.62,.72,.02,white);box(x,Y+F+.6,-.91,.5,.6,.03,coldglass,'lit')
   }
   box(-1.0,Y+.65,-.93,.62,.72,.02,white);box(-1.0,Y+.65,-.91,.5,.6,.03,coldglass,'lit')
   roof(-3.2,Y+2*F+.4,-2.62,6.4,.8,3.75,roofc)
   chimney(-5.0,Y+2*F+.15,-3.4)
   light(-4.5,1.2,-2.0,4,0xffc884);light(-3.0,2.0,-.2,3,0xfff0d8)
   figure(-4.55,-1.22,{y:Y,coat:0x7a5a78,hat:false})
   // The front door under its little porch roof.
   door(-2.2,Y,-.95,0,.42,.86,false)
   box(-2.2,Y/2,-.45,1.9,Y,1.0,0x8a8378);box(-2.2,.1,.15,1.0,.14,.3,0x8a8378)
   for(const x of [-3.05,-1.35])cyl(x,Y+.6,.0,.04,1.2,white,1,'',6)
   box(-2.2,Y+1.22,-.45,2.0,.05,1.1,roofc);roof(-2.2,Y+1.37,-.45,2.0,.26,1.1,roofc)
   for(const x of [-5.6,-4.6,-3.7,-.7])shrub(x,-.7,1)
   // Oswald's room, a narrow lean-to, sawn open: bed, dresser, the empty holster.
   box(1.35,Y/2,-2.9,3.1,Y,2.8,pier)
   slab(-.2,2.9,-4.3,-1.5,Y+.01,'',0x8a6a48,.02)
   box(1.35,Y+F/2,-4.25,3.1,F,.1,0xcfc6b0)
   box(2.85,Y+.2,-2.9,.1,.4,2.8,W);box(1.35,Y+.2,-1.55,3.1,.4,.1,W)
   sawn(2.85,Y+.4,-2.9,.1,2.8);sawn(1.35,Y+.4,-1.55,3.1,.1);sawn(1.35,Y+F,-4.25,3.1,.1)
   box(1.05,Y+.2,-3.85,1.7,.14,.6,0x6e6a64);box(1.05,Y+.32,-3.85,1.66,.1,.56,0xe3ddcf)
   box(1.3,Y+.385,-3.83,1.15,.04,.58,0x5a6a7a,'',.06)
   orb(.4,Y+.42,-3.85,.12,0xf0ece2,'',.05,.2)
   for(const x of [.2,1.9])box(x,Y+.35,-3.85,.04,.5,.6,iron)
   box(1.35,Y+.44,-3.72,.3,.06,.12,0x6a3a1e,'',.5);box(1.25,Y+.44,-3.62,.04,.04,.16,0x6a3a1e,'',.5)
   box(2.55,Y+.38,-2.8,.5,.76,.8,wood)
   for(const y of [.25,.5])box(2.29,Y+y,-2.8,.01,.02,.7,0x3a2418)
   cyl(2.55,Y+.82,-2.6,.06,.12,0xd8b77a,1,'',8);orb(2.55,Y+.96,-2.6,.09,warm,'lit')
   glow(2.5,Y+.95,-2.6,1.8,0xffc070,.45);light(1.8,1.6,-2.6,6,0xffd8a0)
   box(2.1,Y+.95,-4.19,.6,.5,.02,0xbfd4e0,'lit')
   box(.3,Y+.7,-4.18,.5,.6,.04,0x8a7a5a);box(2.3,Y+.02,-1.9,.5,.02,.3,0x3a4a5a,'',.4)
   // The street: a squad car rolls by and honks; Oswald waits at the bus stop.
   police(-.4,3.75,-PI/2)
   cyl(5.0,.7,2.62,.03,1.3,iron,1,'',6);box(5.0,1.28,2.64,.36,.24,.02,white);say('BUS',5.0,1.22,2.66,0,.022,0x1d3a6a)
   figure(4.45,2.1,{coat:0x9a9384,hat:false})
   pole(-7.3,2.6);pole(6.9,2.6);wire(-7.3,6.9,2.6,2.92)
   oak(-7.0,-.6,1.15);oak(4.4,-.2,1.0);oak(4.0,-4.3,1.2);oak(-6.9,-4.4,1.0)
   bungalow(6.6,-2.9,2.4,2.6,0xb7c2bd)
   for(let x=-7.8;x<-6.3;x+=.3)box(x,.3,-2.2,.04,.52,.04,white)
   // A rooms-to-let board on a stake in the yard; the mailbox at the walk.
   box(-5.2,.35,.9,.05,.6,.05,wood);box(-5.2,.72,.92,.7,.3,.03,white);say('ROOMS',-5.2,.63,.94,0,.026,0x8a1a1a)
   cyl(-1.6,.4,1.55,.03,.72,iron,1,'',6);box(-1.6,.8,1.55,.16,.14,.3,0x3a4048)
 },

 // ---------- 10th Street and Patton Avenue: Officer Tippit ----------
 tippit_scene(){
   // We look south across 10th Street; Patton Avenue runs away on the right.
   lawn()
   slab(-8,8,.9,3.3,.05,'roadx',0xdde2e8)
   for(const [z0,z1] of [[-5,.9],[3.3,5]])slab(3.4,5.4,z0,z1,.05,'roadz',0xdde2e8)
   for(const z of [.9,3.3])for(const [a,b] of [[-8,3.4],[5.4,8]])kerbX(a,b,z)
   for(const x of [3.4,5.4])for(const [a,b] of [[-5,.9],[3.3,5]])kerbZ(a,b,x)
   for(const [a,b] of [[-8,2.6],[6.2,8]]){slab(a,b,.05,.6,.08,'snow');slab(a,b,3.6,4.15,.08,'snow')}
   for(const [z0,z1] of [[-5,.6],[3.6,5]]){slab(2.6,3.15,z0,z1,.08,'snow');slab(5.65,6.2,z0,z1,.08,'snow')}
   for(const z of [.325,3.875])slab(3.15,3.4,z-.275,z+.275,.08,'snow')
   bungalow(-5.9,-2.6,2.9,2.2,0xc9c2ae);bungalow(-1.9,-2.7,2.9,2.2,0xa9b4b0)
   bungalow(1.2,-2.6,2.5,2.2,0xd8cdb4);bungalow(7.1,-2.6,1.6,2.2,0xb8a890,{porch:false})
   // Tippit's car No. 10, door open, and Tippit by the left front wheel.
   police(-.4,1.4,-PI/2);openDoor(-.4,1.4,-PI/2)
   place(-.4,0,1.4,-PI/2,()=>place(.445,0,.75,PI/2,()=>say('10',0,.24,0,0,.024,ink)))
   fallen(-1.55,2.35,.5,blue,{cap:blue})
   orb(-1.91,.056,2.54,.26,0x4a0a0a,'',.006,.17)
   box(-1.25,.08,2.85,.16,.04,.05,ink,'',.3)
   // Four spent shells in the corner yard, where the gunman reloaded.
   for(const [x,z,a] of [[2.15,-.35,.4],[2.4,-.55,1.3],[1.95,-.7,2.2],[2.5,-.2,.9]]){
     place(x,.075,z,a,()=>cyl(0,0,0,.035,.12,0xe0a83a,1,'',8,PI/2))
     glow(x,.12,z,.35,0xffd070,.5)
   }
   // The gunman walks off down Patton, reloading; witnesses come running.
   figure(4.5,-1.9,{coat:0xb8ae96,hat:false,a:PI})
   box(4.3,.6,-1.85,.05,.08,.16,ink)
   pickup(-4.7,2.75,PI/2,0x7d8f96)
   figure(-3.0,2.75,{coat:0x4a4038,hat:false,a:PI/2})
   figure(2.9,3.9,{coat:0x6a4a6a,hat:false})
   figure(-.6,.35,{coat:0x6b5a44,hat:false})
   cyl(6.0,.7,3.65,.03,1.3,iron,1,'',6)
   place(6.0,1.32,3.67,0,()=>{shape(new T.CylinderGeometry(1,1,1,8).rotateX(PI/2).rotateZ(PI/8),0,0,0,.2,.2,.02,0xb0261e);say('STOP',0,-.045,.015,0,.018,white)})
   pole(-7.6,.75);pole(6.0,.75);wire(-7.6,6.0,.75,2.92)
   oak(-3.9,-1.1,1.15);oak(6.7,-.8,1.0);oak(-7.1,4.45,.65);oak(7.1,4.45,.65);oak(-.2,-4.3,1.1)
   for(const [x,z] of [[-6.9,4.5],[-5.6,4.6],[1.1,4.6],[6.6,4.4]])shrub(x,z,.9)
 },

 // ---------- 10th & Patton from the other side: Witness Row ----------
 oak_cliff_tenth_patton(){
   // Now we look north at the houses whose yards and porches saw it all.
   lawn()
   slab(-8,8,1.2,3.6,.05,'roadx',0xdde2e8)
   for(const [z0,z1] of [[-5,1.2],[3.6,5]])slab(-5.6,-3.6,z0,z1,.05,'roadz',0xdde2e8)
   for(const z of [1.2,3.6])for(const [a,b] of [[-8,-5.6],[-3.6,8]])kerbX(a,b,z)
   for(const x of [-5.6,-3.6])for(const [a,b] of [[-5,1.2],[3.6,5]])kerbZ(a,b,x)
   for(const [a,b] of [[-8,-6.4],[-2.8,8]]){slab(a,b,.2,.75,.08,'snow');slab(a,b,3.9,4.45,.08,'snow')}
   for(const [z0,z1] of [[-5,.75],[3.9,5]]){slab(-6.4,-5.85,z0,z1,.08,'snow');slab(-3.35,-2.8,z0,z1,.08,'snow')}
   bungalow(-1.3,-2.7,2.7,2.0,0xd3c7a8,{lit:true});bungalow(1.9,-2.7,2.7,2.0,0xaab7b2)
   bungalow(5.2,-2.7,2.7,2.0,0xc8b49a,{lit:true});bungalow(-7.0,-2.6,2.0,1.3,0xb9c0b0,{a:PI/2,porch:false})
   for(const x of [-.3,2.9,6.2])slab(x-.25,x+.25,-.4,.2,.06,'snow')
   // Acquilla Clemmons at her steps; neighbours out in their yards.
   figure(2.5,-.25,{coat:0x5a4a6e,hat:false,skin:0x6b4a35,a:.3})
   figure(5.8,-.2,{coat:0x8a6a4a,hat:false})
   figure(-.9,-.15,{coat:0x3a4048,hat:false})
   figure(3.6,.4,{coat:0x24262b})
   // Helen Markham at the bus-stop corner.
   figure(-3.1,.45,{coat:0x6a4a6a,hat:false});box(-2.88,.5,.47,.12,.14,.06,0x2a1a14)
   cyl(-2.95,.7,.98,.03,1.3,iron,1,'',6);box(-2.95,1.28,1.0,.36,.24,.02,white);say('BUS',-2.95,1.22,1.02,0,.022,0x1d3a6a)
   // Tippit's car at the near kerb, his cap and blood beyond it.
   police(3.0,3.1,PI/2);openDoor(3.0,3.1,PI/2)
   orb(3.95,.056,2.3,.3,0x4a0a0a,'',.006,.18)
   cyl(4.35,.08,2.15,.12,.06,blue,1,'',10);cyl(4.35,.06,2.15,.15,.02,ink,1,'',10)
   // Domingo Benavides's pickup, stopped in the westbound lane.
   pickup(6.3,1.75,-PI/2,0x7d8f96)
   figure(5.4,2.4,{coat:0x4a4038,hat:false})
   // Deputy Roger Craig's car, and the Rambler wagon he swore he saw.
   car(-4.6,-2.4,0,0x2b2f36)
   place(-4.6,0,-2.4,0,()=>{
     for(const s of [-1,1])orb(s*.44,.4,.1,.09,gold,'',.09,.02)
     orb(0,.8,-.12,.07,0xff3a2a,'lit',.06);glow(0,.85,-.12,1.4,0xff4030,.45)
   })
   figure(-3.05,-1.8,{coat:0x8a7650})
   wagon(-6.9,2.95,PI/2,0x9db59a)
   pole(-6.1,.98);pole(.5,.98);pole(6.9,.98);wire(-6.1,6.9,.98,2.92)
   oak(3.55,-1.2,.95);oak(7.3,-1.0,.9);oak(-2.4,-4.4,1.2);oak(3.6,-4.5,1.1)
   for(const [x,z] of [[-7.2,4.65],[7.0,4.7]])oak(x,z,.6)
 },

 // ---------- The Texas Theatre, 231 West Jefferson Boulevard ----------
 texas_theatre(){
   slab(-8,8,3.1,5,.05,'roadx',0xdde2e8);kerbX(-8,8,3.1)
   slab(-8,8,.9,3.1,.08,'snow')
   // Neighbours: a drugstore to the left, Hardy's Shoe Store to the right.
   facadeBlock(-8,-4.4,-4.8,.9,2.6,0x8c7462)
   shopWindow(-6.2,.93,2.6,0xe9c98a)
   box(-6.2,1.45,.95,3.2,.3,.06,0x1a1a1c);say('DRUGS',-6.2,1.37,.99,0,.04,0xfff0cc)
   windowGrid(-6.2,1.95,.92,0,3,1,.4,.4,1.0,0,.3)
   facadeBlock(2.4,7.9,-4.8,.9,2.2,0x9c7c5a)
   shopWindow(5.6,.93,3.0,0xf2c37f);door(3.4,.08,.92,0,.55,1.0,true)
   box(5.15,1.55,.95,5.3,.34,.06,0x1a1a1c);say('HARDYS SHOES',5.15,1.47,.99,0,.035,0xfff0cc)
   figure(3.6,1.55,{coat:0x3a3a40,hat:false,a:-.6})
   // The auditorium with its roof lifted: screen, curtains, rows of seats.
   slab(-4.4,2.4,-4.6,.9,.1,'',0x3a2424)
   box(-1,1.5,-4.65,6.8,3.0,.3,0x4a3430);sawn(-1,3.0,-4.65,6.8,.3)
   for(const x of [-4.37,2.37])box(x,1.3,-1.85,.02,2.4,5.5,0x6a3a30)
   box(-1,1.95,-4.49,4.2,1.5,.03,0xc9d3da,'lit')
   box(-1,1.45,-4.47,4.2,.5,.01,0x7d8a8e,'lit')
   for(const [x,y,w,hh] of [[-2.2,1.55,1.0,.22],[.3,1.6,.7,.16],[.2,1.72,.5,.03]])box(x,y,-4.46,w,hh,.01,0x3a4448,'lit')
   for(let k=0;k<9;k++)for(const s of [-1,1])box(-1+s*(2.25+k*.13),1.45,-4.42,.1,2.6,.08,k%2?0x8a1a2a:0x6a1420)
   box(-1,2.85,-4.42,6.6,.3,.1,0x6a1420)
   box(-1,.3,-4.15,6.0,.4,.6,0x3a2a24)
   light(-1,1.6,-3.2,6,0xbfd4e8);glow(-1,1.95,-4.3,4.5,0xcfe0ff,.25)
   for(const z of [-3.6,-2.2,-.8]){orb(-4.33,1.9,z,.07,warm,'lit',.1,.05);glow(-4.2,1.9,z,1.3,0xffc070,.45);light(-3.9,1.9,z,4.5,0xffc884)}
   const seat=0x7a1e24
   for(let k=0;k<7;k++){
     const z=-3.4+k*.5
     for(const [x0,x1] of [[-4.2,-1.8],[-1.2,1.1],[1.6,2.3]]){
       const cx=(x0+x1)/2,w=x1-x0
       box(cx,.3,z,w,.08,.32,seat);box(cx,.5,z-.17,w,.38,.06,seat)
       for(let u=x0;u<=x1+.01;u+=.3)box(u,.36,z,.03,.18,.34,0x2a1a1a)
     }
   }
   // Oswald on his feet in the third row from the back, Officer McDonald on him.
   figure(.2,-1.4,{y:.1,coat:0x7f6a4e,hat:false})
   box(.42,.62,-1.3,.12,.06,.05,ink,'',.3)
   figure(.75,-1.45,{y:.1,coat:blue,a:-PI/2})
   figure(1.35,-1.15,{y:.1,coat:blue});figure(-1.5,-2.0,{y:.1,coat:blue});figure(-1.5,-.6,{y:.1,coat:0x3a3a40})
   for(const [x,z] of [[-3.0,-2.9],[-2.4,-.9],[1.9,-2.4]])figure(x,z,{y:-.2,coat:0x2b2d33})
   // The lobby front sawn low, the ticket booth, the marquee and the blade sign.
   box(-3.5,.62,.85,1.8,1.04,.1,0xc9a77a);box(1.5,.62,.85,1.8,1.04,.1,0xc9a77a)
   box(-1,1.17,.85,3.2,.16,.1,0xc9a77a);sawn(-1,1.25,.85,6.8,.1)
   for(let k=0;k<4;k++)door(-2.2+k*.8,.1,.85,0,.6,.95,true)
   box(-1.0,.38,1.45,.8,.6,.7,0xb08a4a);box(-1.0,1.22,1.45,.84,.06,.74,0xb08a4a)
   for(const [u,v] of [[-.38,-.33],[.38,-.33],[-.38,.33],[.38,.33]])box(-1+u,.95,1.45+v,.04,.5,.04,0xb08a4a)
   say('TICKETS',-1.0,.47,1.81,0,.018,0xfff0cc)
   figure(-1.0,1.4,{y:.08,coat:0xa8485a,hat:false})
   box(-1.1,1.75,1.3,4.7,.8,.8,0x1e1a18)
   box(-1.1,1.345,1.3,4.6,.02,.75,0xffe3a8,'lit')
   box(-1.1,1.75,1.71,4.5,.64,.02,0xf3ead2,'lit')
   say('WAR IS HELL',-1.1,1.83,1.725,0,.042,0x1a1a1a)
   say('CRY OF BATTLE',-1.1,1.5,1.725,0,.042,0x8a1a1a)
   for(let k=0;k<=22;k++)for(const y of [1.4,2.1])orb(-3.35+k*.205,y,1.72,.022,0xfff6d8,'lit')
   box(-1.1,2.85,1.3,.6,1.5,.14,0x1a1614)
   ;[...'TEXAS'].forEach((ch,i)=>say(ch,-1.1,3.32-i*.29,1.38,0,.045,0xffd36b))
   glow(-1.1,2.85,1.6,2.4,0xffc070,.4);glow(-1.1,1.3,1.6,4.4,0xffd28a,.42);light(-1.1,1.1,1.9,6,0xffc983)
   // Squad cars pile up outside; officers run in.
   police(-5.6,4.0,PI/2+.06);police(2.6,4.05,-PI/2+.05);police(6.4,4.15,-PI/2)
   figure(.3,2.2,{coat:blue,a:-.5});figure(1.0,2.55,{coat:blue,a:-.3});figure(1.9,2.3,{coat:blue,a:.6})
 },

 // ---------- Jack Ruby's apartment, 223 South Ewing Avenue ----------
 ruby_apartment(){
   const wall=0x9aa487
   room({wall,dado:0x6e7a5e,floor:0x6a5542})
   for(let x=-7;x<7.3;x+=.5)box(x,1.75,-4.285,.08,1.7,.012,0x8b9677)
   // Partitions: the bedroom on the left, the kitchenette on the right.
   box(-3.0,1.3,-3.0,.16,2.6,3.0,wall);sawn(-3.0,2.6,-3.0,.16,3.0)
   box(3.5,1.3,-3.35,.16,2.6,2.3,wall);sawn(3.5,2.6,-3.35,.16,2.3)
   // Windows with venetian blinds and the grey Sunday-morning light.
   for(const x of [-4.4,.6]){
     box(x,1.6,-4.28,1.3,1.0,.03,0xd8e4ec,'lit')
     for(let y=1.15;y<2.1;y+=.09)box(x,y,-4.25,1.35,.035,.02,0x8a8f86)
     glow(x,1.6,-4.0,2.4,0xe8f0ff,.22)
   }
   // Bedroom: the unmade bed, newspapers, a dachshund asleep on it.
   box(-5.9,.3,-3.3,1.4,.36,2.0,0x5a3a26);box(-5.9,.52,-3.25,1.34,.1,1.9,0xe6e0d2)
   box(-5.85,.6,-2.95,1.38,.06,1.2,0x7a6a8a,'',.06);orb(-5.9,.62,-4.0,.4,0xf0ece2,'',.08,.18)
   box(-5.9,.75,-4.28,1.44,.9,.06,0x5a3a26)
   for(const [x,z,a] of [[-5.6,-2.6,.3],[-6.2,-2.9,-.4]])box(x,.64,z,.5,.01,.36,0xeae4d4,'',a)
   place(0,.55,0,0,()=>dachshund(-5.7,-2.45,.6,0x4a2a18))
   box(-6.95,.4,-4.0,.5,.6,.45,wood);cyl(-6.95,.8,-4.0,.05,.2,0xd8b77a,1,'',8);cyl(-6.95,1.0,-4.0,.17,.2,0xe8dcc0,.6,'',12)
   glow(-6.9,.95,-3.8,1.8,0xffc070,.45);light(-6.6,1.1,-3.4,4.5,0xffc884)
   // The dresser against the wall: a holstered Colt Cobra, a box of shells, his hat.
   box(-6.95,.6,-.7,.6,1.0,1.7,0x6a4228)
   for(const y of [.35,.65,.9]){box(-6.64,y,-.7,.01,.02,1.6,0x3a2418);for(const u of [-.45,.45])orb(-6.64,y+.1,-.7+u,.025,brass)}
   box(-7.27,1.8,-.7,.02,1.0,1.2,0x6a4228);box(-7.25,1.8,-.7,.02,.86,1.05,0xbcc8d0,'lit')
   box(-6.9,1.15,-1.05,.2,.09,.44,0x6a3a1e,'',.3);box(-6.95,1.15,-1.28,.06,.05,.12,0x6a3a1e,'',.3)
   place(-6.85,1.12,-.55,PI/2+.4,()=>{
     box(.05,.035,0,.36,.07,.07,0x1a1a1c);cyl(-.04,.045,0,.07,.12,0x2a2a2c,1,'',8,PI/2)
     box(-.2,.03,0,.16,.06,.1,0x5a3a22);box(-.08,.015,.05,.06,.03,.06,0x1a1a1c)
   })
   box(-6.95,1.15,-.1,.18,.1,.14,0xc8a040)
   cyl(-6.9,1.17,-1.4,.15,.14,0x2a2420,1,'',12);cyl(-6.9,1.11,-1.4,.25,.02,0x2a2420,1,'',14)
   // Living room: couch, coffee table under the papers, the television.
   box(.6,.35,-3.8,2.4,.3,.8,0x4a5a6a);box(.6,.75,-4.15,2.4,.6,.2,0x4a5a6a)
   for(const x of [-.55,1.75])box(x,.5,-3.8,.2,.5,.8,0x4a5a6a)
   box(.4,.105,-2.0,4.4,.01,2.8,0x7a3a2a)
   table(.6,-2.75,1.3,.6,wood,.36)
   box(.4,.5,-2.75,.7,.01,.46,0xeae4d4,'',.1);say('KENNEDY SLAIN',.4,.508,-2.8,.1,.0095,0x1a1a1a,true)
   for(const [x,z,y,a] of [[1.0,-2.6,.51,-.5],[-.1,-3.75,.52,.3],[1.4,-3.8,.52,-.2],[-.8,-2.1,.11,.8],[2.2,-1.4,.11,-.3],[-1.6,-.6,.11,.5]])box(x,y,z,.55,.01,.4,0xeae4d4,'',a)
   cyl(1.1,.5,-2.9,.09,.02,0x8e9398,1,'',10);box(1.18,.52,-2.9,.14,.03,.03,0x5a3a22)
   place(2.7,.1,-3.6,-.5,()=>{
     box(0,.4,0,.9,.6,.55,0x5a3a26);box(0,.95,0,.8,.55,.5,0x3a2a1e)
     box(0,.96,.26,.62,.44,.02,0xbfd0d8,'lit');for(const u of [-.3,.3])box(u,.05,0,.04,.1,.04,ink)
   })
   glow(2.5,1.05,-3.2,2.2,0xbfe0ff,.35);light(2.2,1.1,-2.8,4.5,0xbfd8ff)
   place(-1.8,.1,-1.9,PI/2-.5,()=>{box(0,.35,0,.85,.3,.8,0x6a4a3a);box(0,.7,-.35,.85,.55,.15,0x6a4a3a);for(const s of [-1,1])box(s*.4,.5,0,.12,.4,.8,0x6a4a3a)})
   // Ruby at the telephone, Sheba and another dog at his feet.
   table(.6,-.9,.8,.55,wood,.62)
   box(.5,.8,-.9,.3,.1,.22,0x161618)
   for(const [x,z,a] of [[.85,-.75,.2],[.8,-1.05,-.5]])box(x,.76,z,.12,.005,.08,0xf2eee2,'',a)
   figure(1.3,-.35,{coat:0x2b2b32,a:-.6})
   place(1.3,0,-.35,-.6,()=>box(.13,.96,.05,.05,.2,.06,0x161618))
   thread(.55,.85,1.15,.95,-.7)
   dachshund(1.0,.25,.7,0x6b3a1e);dachshund(2.0,-.1,-2.4,0x7a4a26)
   // Kitchenette: counter, stove, refrigerator, the dogs' bowls.
   box(5.4,.55,-4.0,3.6,.9,.6,0xd9d4c8);box(5.4,1.02,-4.0,3.65,.04,.65,0x8a8478)
   for(const [x,z] of [[4.4,-4.1],[4.75,-3.9]])cyl(x,1.05,z,.12,.02,ink,1,'',10)
   box(6.95,.95,-2.5,.7,1.7,.65,0xeae6dc);box(6.58,1.3,-2.5,.02,.03,.3,0x8e9398)
   table(5.2,-1.6,.9,.7,0xc9c4b8,.62);chair(4.6,-1.6,PI/2,0x8a3a2a);chair(5.8,-1.6,-PI/2,0x8a3a2a)
   for(const x of [4.3,4.65])cyl(x,.14,-.4,.12,.06,0xb83a2a,1,'',12)
   cyl(6.6,.35,-.5,.18,.5,0x8e9398,1,'',12)
   box(-7.28,.95,1.6,.04,1.7,.85,0x6a4228);orb(-7.24,.92,1.92,.03,brass)
   pendant(.6,-1.9,2.05,0xffd08c,7.5);pendant(5.2,-1.6,2.1,0xffd08c,6)
 },

 // ---------- The Carousel Club, 1312½ Commerce Street ----------
 carousel_club(){
   slab(-8,8,3.6,5,.05,'roadx',0xdde2e8);kerbX(-8,8,3.6)
   slab(-8,8,2.45,3.6,.08,'snow')
   const brick=0x7a4c3c,U=1.35
   // Street level: a café, a closed shopfront, and the door to the stairs.
   box(-1.1,.7,-1.1,13.0,1.4,7.0,brick);box(7.3,.7,-1.1,.6,1.4,7.0,brick)
   shopWindow(-4.6,2.42,3.0,0xe9c98a)
   box(-4.6,1.22,2.47,3.2,.24,.06,0x1a1a1c);say('CAFE',-4.6,1.15,2.51,0,.032,0xfff0cc)
   box(.9,.62,2.42,2.4,.95,.04,coldglass,'lit');door(2.7,.08,2.42,0,.5,.95,false)
   box(6.2,.7,2.4,1.6,1.4,.1,brick);door(6.2,.08,2.45,0,.7,1.0,true)
   say('1312',6.2,1.17,2.48,0,.025,0xfff0cc)
   for(let i=0;i<10;i++){const top=(i+1)*.14;box(6.2,top/2,2.35-(i+.5)*.335,1.5,top,.335,0x5a3a30)}
   orb(6.2,1.3,1.0,.06,0xff8aa8,'lit');glow(6.2,1.2,1.0,1.8,0xff7aa0,.4);light(6.2,1.5,.8,3.5,0xff9ab0)
   car(-1.6,4.3,PI/2,0xd8d2c2);figure(4.9,3.0,{coat:0x3a3a40})
   // Upstairs, the club itself with its roof taken off.
   place(0,U,0,0,()=>{
     slab(-7.6,5.4,-4.6,2.35,.1,'',0x3a1c22);slab(5.4,7.6,-4.6,-1.0,.1,'',0x3a1c22)
     box(0,1.1,-4.45,15.2,2.0,.3,0x5a1a22);box(-7.45,1.1,-1.1,.3,2.0,7.0,0x5a1a22)
     box(-.2,.35,2.3,13.4,.5,.2,brick);box(7.45,.35,-1.1,.3,.5,7.0,brick)
     sawn(0,2.1,-4.45,15.2,.3);sawn(-7.45,2.1,-1.1,.3,7.0);sawn(-.2,.6,2.3,13.4,.2);sawn(7.45,.6,-1.1,.3,7.0)
     railing(5.45,-.95,5.45,2.2,.1,.1,.5)
     // The stage, its curtain and the runway under the spotlight.
     for(let k=0;k<28;k++)box(-6.6+k*.18,1.0,-4.24,.14,1.8,.1,k%2?0x8a1a2a:0x6a1420)
     box(-4.1,.25,-3.7,5.0,.3,1.3,0x2a1a18);box(-4.1,.25,-1.7,.9,.3,2.7,0x2a1a18)
     for(let x=-6.4;x<=-1.8;x+=.3)orb(x,.32,-3.04,.03,warm,'lit')
     for(let z=-2.9;z<=-.4;z+=.3)for(const s of [-1,1])orb(-4.1+s*.47,.32,z,.03,warm,'lit')
     figure(-4.1,-1.4,{y:.4,coat:0xd6a84a,hat:false})
     glow(-4.1,1.3,-1.3,2.6,0xfff0d0,.5);light(-4.1,1.9,-.6,8,0xffe8c8)
     glow(-4.1,.9,-3.7,3.5,0xff6a90,.35);light(-4.1,1.2,-3.4,6,0xff7aa0)
     cyl(-4.1,.6,1.6,.04,1.0,iron,1,'',6);cyl(-4.1,1.15,1.55,.12,.24,iron,.6,'',10);orb(-4.1,1.12,1.42,.07,warm,'lit')
     // Little tables with red lamps around the runway.
     for(const [x,z] of [[-6.2,-1.8],[-6.0,.4],[-2.3,-2.2],[-2.1,.1],[.6,-2.4]]){
       cyl(x,.4,z,.05,.6,ink,1,'',8);cyl(x,.72,z,.34,.04,0x2a1a18,1,'',16)
       orb(x,.8,z,.05,0xff5a5a,'lit');glow(x,.85,z,1.1,0xff6a5a,.45)
       chair(x-.45,z+.2,PI/2+.4,0x3a2a2a);chair(x+.45,z+.2,-PI/2-.4,0x3a2a2a)
     }
     for(const [x,z] of [[-6.65,-1.6],[-2.75,.3],[1.05,-2.2]])figure(x,z,{y:-.15,coat:0x2b2d33})
     // Jack Ruby, in his fedora, watching the runway.
     figure(-1.55,-1.0,{coat:0x22222a,a:-2.2})
     // The bar, its bottles and stools.
     box(4.2,.55,-2.8,.55,.9,2.8,0x4a2a1e);box(4.2,1.02,-2.8,.68,.05,2.9,0x2a1a14)
     box(5.0,1.2,-4.29,1.9,.8,.02,0x6a5a4a,'lit')
     for(const y of [.9,1.3]){
       box(5.0,y,-4.18,1.9,.04,.22,0x3a2418)
       for(let k=0;k<8;k++)cyl(4.2+k*.23,y+.12,-4.18,.035,.2,[0x3d5a2a,0x8a5a1a,0xd8d0b8,0x5c3a1a][k%4],.6,'',8)
     }
     figure(5.0,-2.6,{coat:0xe8e4da,hat:false})
     for(const z of [-3.8,-3.1,-2.4,-1.7]){cyl(3.65,.38,z,.03,.56,iron,1,'',6);cyl(3.65,.68,z,.16,.06,0x8a1a2a,1,'',12)}
     for(const [x,z] of [[-7.28,-3.0],[-7.28,-.4]]){orb(x,1.4,z,.06,0xffb0c0,'lit');glow(x+.15,1.4,z,1.4,0xff8aa8,.4)}
     light(0,2.6,-1.4,5.5,0xd0a8b0);light(4.6,2.2,-2.4,5,0xffc884)
     // The neon sign standing on the parapet.
     for(const x of [-5.1,-2.1])box(x,.7,2.32,.06,.4,.06,iron)
     box(-3.6,1.12,2.34,3.3,.76,.08,0x16141a)
     for(const y of [.75,1.49])box(-3.6,y,2.39,3.3,.03,.02,0xff4f7a,'lit')
     for(const x of [-5.25,-1.95])box(x,1.12,2.39,.03,.76,.02,0xff4f7a,'lit')
     say('CAROUSEL',-3.6,1.18,2.4,0,.052,0xff5a84)
     say('CLUB',-3.6,.86,2.4,0,.04,0xffd36b)
     glow(-3.6,1.05,2.6,3.4,0xff5a8a,.45);light(-3.6,1.1,3.0,5,0xff7aa0)
   })
 },

 // ---------- Sylvia Odio's apartment, late September 1963 ----------
 odio_apartment(){
   const wall=0xc8b89a,dado=0xa8987a,brick=0x9a6a50
   slab(-8,8,3.9,5,.05,'roadx',0xc9ccd0);kerbX(-8,8,3.9)
   slab(-7.995,7.995,1.05,3.9,.04,'',grass)
   slab(2.9,6.0,1.05,2.3,.08,'snow');slab(4.0,4.8,2.3,3.9,.07,'snow')
   // The living room, sawn open; only the wall round the front door stands.
   slab(-7.6,7.6,-4.6,1.0,.1,'',0x7a6a52)
   box(0,1.3,-4.45,15.2,2.6,.3,wall);box(-7.45,1.3,-1.8,.3,2.6,5.6,wall)
   box(0,.45,-4.29,14.9,.9,.02,dado);box(-7.29,.45,-1.8,.02,.9,5.3,dado)
   box(-2.1,.3,.95,11.0,.6,.2,brick);box(6.5,.3,.95,2.2,.6,.2,brick);box(7.45,.3,-1.8,.3,.6,5.6,brick)
   box(3.7,1.3,.95,.6,2.6,.2,brick);box(5.1,1.3,.95,.6,2.6,.2,brick);box(4.4,2.175,.95,.8,.85,.2,brick)
   for(const [x,z,w,d] of [[0,-4.45,15.2,.3],[-7.45,-1.8,.3,5.6],[4.4,.95,2.0,.2]])sawn(x,2.6,z,w,d)
   for(const [x,z,w,d] of [[-2.1,.95,11.0,.2],[6.5,.95,2.2,.2],[7.45,-1.8,.3,5.6]])sawn(x,.6,z,w,d)
   place(4.02,.1,.85,1.2,()=>{box(.39,.82,-.03,.76,1.62,.05,0x6a4a30);orb(.68,.8,-.07,.03,brass)})
   box(4.4,.09,1.3,1.0,.1,.5,0x9a968c)
   // Porch light and number outside; the three visitors at the door.
   box(5.1,1.9,1.08,.1,.16,.06,iron);orb(5.1,1.8,1.14,.07,warm,'lit')
   glow(5.1,1.75,1.3,2.4,0xffc477,.55);light(4.8,1.7,1.7,5,0xffb862)
   say('1084',4.4,1.95,1.07,0,.022,0xe8e0c8)
   figure(3.95,1.75,{coat:0x2e2a26,a:PI})
   figure(4.8,1.8,{coat:0x4a3a30,hat:false,a:PI})
   figure(4.4,2.4,{coat:0x6a6a5a,hat:false,a:PI})
   // Sylvia in the doorway, her sister Annie behind her.
   figure(4.4,.4,{y:.1,coat:0x3a5a7a,hat:false})
   figure(3.1,-.4,{y:.1,coat:0x8a6a8a,hat:false})
   // Sofa, coffee table, lamp, a Cuban flag over the sofa.
   box(-4.0,.35,-3.85,2.6,.3,.85,0x7a5a3a);box(-4.0,.75,-4.2,2.6,.55,.2,0x7a5a3a)
   for(const x of [-5.25,-2.75])box(x,.5,-3.85,.2,.45,.85,0x7a5a3a)
   table(-4.0,-2.6,1.3,.6,wood,.36)
   box(-4.2,.5,-2.6,.4,.02,.3,0xd8d0b8,'',.3);cyl(-3.6,.52,-2.55,.08,.05,0xd8d0b8,1,'',10)
   const tri=new T.CylinderGeometry(1,1,1,3).rotateY(PI/2).rotateX(-PI/2)
   for(let k=0;k<5;k++)box(-4.0,1.9-k*.1,-4.27,1.0,.1,.02,k%2?white:0x1d3f8a)
   shape(tri,-4.36,1.7,-4.255,.3,.29,.02,0xc0281e);orb(-4.43,1.7,-4.24,.035,white,'',.035,.01)
   box(-6.4,.45,-3.9,.6,.7,.55,wood);cyl(-6.4,.95,-3.9,.06,.3,0xd8b77a,1,'',8);cyl(-6.4,1.22,-3.9,.22,.26,0xe8dcc0,.6,'',12)
   glow(-6.4,1.15,-3.7,2.2,0xffc070,.5);light(-6.1,1.2,-3.3,6,0xffc884)
   chair(-1.6,-2.4,-PI/2-.4,0x6a4a5a);box(-1.6,.55,-2.4,.6,.04,.6,0x6a4a5a)
   box(-.6,.45,-4.0,.9,.7,.5,wood);box(-.6,.86,-4.0,.32,.1,.24,0x161618)
   box(-7.0,1.05,-1.2,.5,1.9,1.4,wood)
   for(const y of [.5,.95,1.4])for(let k=0;k<8;k++)box(-6.85,y+.15,-1.75+k*.15,.25,.26+rnd()*.06,.1,[0x8a3a2a,0x3a5a7a,0xc9b48a,0x4a6a3a][k%4])
   // A crib for her children, toys on the rug.
   box(-.1,.105,-1.5,2.4,.01,1.6,0x8a3a3a)
   box(1.4,.5,-3.6,1.1,.08,.6,0xe8e0d0)
   for(let k=0;k<8;k++)for(const z of [-3.9,-3.3])cyl(.9+k*.14,.55,z,.015,.7,0xe8e0d0,1,'',6)
   for(const x of [.85,1.95])for(const z of [-3.9,-3.3])cyl(x,.5,z,.03,.8,0xe8e0d0,1,'',6)
   for(const [x,z,c] of [[.5,-1.1,0xd0402a],[-.5,-1.8,0x2a6ab0],[0,-1.4,0xf0c030]])box(x,.16,z,.14,.12,.14,c)
   // The window shows the evening; a kitchenette beyond the door.
   box(2.6,1.6,-4.28,1.4,1.1,.03,0x4a6488,'lit')
   for(const x of [1.75,3.45])box(x,1.5,-4.22,.3,1.5,.05,0x8a5a3a)
   box(6.4,.55,-4.0,2.0,.9,.6,0xd9d4c8);box(6.4,1.02,-4.0,2.05,.04,.65,0x8a8478)
   box(7.0,.95,-2.8,.7,1.7,.65,0xeae6dc);box(6.65,1.3,-2.8,.02,.03,.3,0x8e9398)
   table(5.6,-1.8,.9,.7,0xc9c4b8,.62);chair(5.0,-1.8,PI/2,0x8a3a2a);chair(6.2,-1.8,-PI/2,0x8a3a2a)
   for(const x of [-4.4,0,4.4])light(x,3.0,-1.4,5.5,0xa9b4c4)
   pendant(5.6,-1.8,2.0,0xffd08c,6)
   // Outside: shrubs along the wall, and the visitors' car at the kerb.
   for(const x of [-6.8,-5.6,-4.4,-3.2,-2.0,-.8,.4,1.6,2.8,6.0,7.2])shrub(x,1.4,.9)
   car(1.0,4.45,PI/2,0x3a4a5a)
   oak(-6.6,2.9,.85)
 },
 }
}
