// Close-up miniatures, see sites.js for the plinth and the helper kit.
// Dealey Plaza, Friday 22 November 1963, a minute or two after 12:30 PM:
// low November sun, dry lawns, the motorcade already gone under the bridge.
export const plazaLayout={
 dealey_plaza:{spot:[-2.0,.06,2.4,'x'],anchor:[-5.2,3.2,-3.6]},
 tsbd:{spot:[-1.4,1.22,2.2,'x'],anchor:[-1.0,4.5,-3.4]},
 grassy_knoll:{spot:[-3.4,.06,4.05,'x'],anchor:[1.6,3.7,-3.8]},
 triple_underpass:{spot:[.35,.06,2.95,'z'],anchor:[5.2,4.0,-2.4]},
 railroad_tower:{spot:[2.6,.06,-1.25,'x'],anchor:[3.4,3.2,-3.6]},
 dal_tex_building:{spot:[4.4,.09,3.9,'x'],anchor:[4.6,5.3,-3.4]},
 dealey_plaza_periphery:{spot:[-4.0,.06,3.35,'x'],anchor:[3.6,3.1,-4.0]},
}
export function plazaSites(h){
 const {T,PI,sin,cos,rnd,box,cyl,orb,shade,glow,light,place,shape,slab,windowGrid,facadeBlock,streetLamp,tree,railing,car,sign,door,chimney,
   roof,figure,beacon,police,oak,fence,track,bend,sheet,motorcycle,sashes}=h
 const {ink,slate,iron,coldglass,wood,brick,concrete,chrome}=h.colours
 const kerbc=0xbdb8ac, white=0xe6e0d2, section=0xd8d0c0, gravelc=0xc7bba5, clay=0x6e5440
 const copBlue=0x1f2a44, carton=[0xb08a58,0xa27c4c,0xbf9a66,0x9c7446]
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
 const ease=t=>t*t*(3-2*t)

 // ---------- Local helpers ----------
 const lawn=(y=.04)=>slab(-7.995,7.995,-4.995,4.995,y,'grass')
 // A road along a polyline of [x,z] points: asphalt, kerbs, centre dashes.
 function road(pts,w,{y=.055,dash=true,kerb=[1,1]}={}){
   for(let i=0;i<pts.length-1;i++){
     const [x0,z0]=pts[i],[x1,z1]=pts[i+1],len=Math.hypot(x1-x0,z1-z0)
     place((x0+x1)/2,0,(z0+z1)/2,Math.atan2(x1-x0,z1-z0),()=>{
       box(0,y-.045,0,w,.09,len+.08,0xffffff,'asphalt')
       ;[-1,1].forEach((s,k)=>{if(kerb[k])box(s*(w/2+.04),y+.005,0,.08,.1,len+.05,kerbc)})
       if(dash&&i%2===0)box(0,y+.003,0,.05,.006,len*.5,0xece7d6)
     })
   }
 }
 // A Dallas policeman with a peaked cap, or a motorcycle officer's white helmet.
 function cop(x,z,o={}){
   const {helmet=false,gun=false,...rest}=o
   figure(x,z,{coat:copBlue,legs:0x1a2236,...rest,hat:false})
   place(x,o.y||0,z,o.a||0,()=>{
     if(helmet)orb(0,1.04,-.01,.115,0xefede6,'',.09)
     else{cyl(0,1.08,0,.1,.07,0x1c2438,1,'',10);box(0,1.05,.1,.17,.02,.1,ink)}
     if(gun)box(-.31,1.04,.44,.05,.07,.16,ink)
   },o.s||1)
 }
 // A police Harley laid down on its side against the kerb (front to local +z).
 function tipped(x,z,a,y=.06){
   const r=1.3,c=cos(r),s=sin(r)
   const rb=(u,v,w,d,hh,dd,col,mat='')=>box(u*c-v*s,y+u*s+v*c,w,d,hh,dd,col,mat,0,r)
   place(x,0,z,a,()=>{
     shade(.3,0,1.2,1.5)
     for(const b of [.43,-.43])cyl(-.16*s,y+.16*c,b,.16,.07,ink,1,'',12,PI/2+r)
     rb(0,.32,0,.13,.14,.72,0x1d1e22)
     rb(0,.32,-.34,.44,.2,.26,0xe4e2dc)
     rb(0,.5,.38,.56,.025,.025,chrome)
     rb(0,.56,.44,.36,.2,.02,0xb5c4cc,'lit')
     rb(0,.33,.56,.07,.07,.04,0xf0ece0)
     orb(-.48*s,y+.48*c,.5,.04,0xd8352a,'lit')
   })
 }
 // The green-and-white Stemmons Freeway sign on two posts.
 function stemmons(x,y,z,a){
   place(x,y,z,a,()=>{
     for(const u of [-.75,.75])box(u,.75,-.04,.07,1.5,.07,0x6a6f74)
     box(0,1.2,-.02,2.2,.92,.05,0xe8e4d8)
     box(0,1.2,0,2.12,.84,.04,0x2f5a3a)
     sign('STEMMONS FWY',0,1.33,.025,0,.034,0xf2efe4,'')
     sign('KEEP RIGHT',0,.98,.025,0,.034,0xf2efe4,'')
   })
 }
 function pickup(x,z,a,c,y=0){
   place(x,y,z,a,()=>{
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
 function wagon(x,z,a,c,roofc=0xe8e4d8,y=0){
   place(x,y,z,a,()=>{
     car(0,0,0,c)
     box(0,.56,-.72,.8,.26,.62,c);box(0,.57,-.72,.82,.2,.56,0x1c2a35,'lit');box(0,.69,-.5,.82,.035,1.05,roofc)
   })
 }
 const bookBox=(x,y,z,w=.46,hh=.3,d=.34,c=carton[Math.floor(rnd()*4)],ay=0)=>{
   box(x,y+hh/2,z,w,hh,d,c,'',ay)
   box(x,y+hh+.003,z,w*.98,.006,.07,0xd9c9a2,'',ay)
 }
 const stack=(x,y,z,n,ay=0)=>{for(let k=0;k<n;k++)bookBox(x+(rnd()-.5)*.04,y+k*.3,z+(rnd()-.5)*.04,.46,.3,.34,carton[Math.floor(rnd()*4)],ay+(rnd()-.5)*.08)}
 const shell=(x,y,z,a)=>{place(x,y,z,a,()=>cyl(0,.04,0,.04,.16,0xe0aa3c,1,'',8,PI/2));glow(x,y+.08,z,.5,0xffd070,.7)}
 // A seat with its own floor height.
 function seat(x,y,z,a=0,c=0x6b4a32){
   place(x,y,z,a,()=>{
     box(0,.42,0,.42,.05,.42,c);box(0,.72,-.19,.42,.5,.05,c)
     for(const [u,v] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])box(u,.2,v,.04,.42,.04,ink)
   })
 }
 function desk(x,y,z,w,d,c=wood,hh=.68){
   box(x,y+hh,z,w,.06,d,c)
   for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]])box(x+u*(w/2-.06),y+hh/2,z+v*(d/2-.06),.06,hh,.06,ink)
 }
 // Something long carried at the right side (a rifle case, a bag).
 const carrying=(x,z,o,c=0x4a3a28,len=.95)=>place(x,o.y||0,z,o.a||0,()=>box(-.29,.55,.02,.07,len,.17,c,'',0,0,.12),o.s||1)
 // The colonnaded concrete pergola of the plaza, along local x.
 function pergola(x,y,z,a,len){
   place(x,y,z,a,()=>{
     box(0,.06,0,len+.4,.12,1.3,concrete)
     for(let u=-len/2;u<=len/2+.01;u+=.42)for(const v of [-.45,.45])box(u,.62,v,.1,1.0,.1,white)
     for(const v of [-.45,.45])box(0,1.16,v,len+.2,.1,.16,white)
     for(let u=-len/2;u<=len/2+.01;u+=.42)box(u,1.24,0,.08,.07,1.3,white)
   })
 }
 function shelter(x,y,z,a){
   place(x,y,z,a,()=>{
     box(0,.5,0,.95,1.0,1.4,concrete)
     box(0,1.05,0,1.15,.1,1.6,white)
     box(0,.42,.71,.5,.6,.02,0x47423a)
   })
 }
 // Bird shapes wheeling over a roof.
 const pigeons=(x,y,z,n)=>{for(let k=0;k<n;k++){const u=x+(rnd()-.5)*2,v=y+rnd()*.8,w=z+(rnd()-.5)*1.4;box(u,v,w,.18,.015,.05,0x3a3c40,'',rnd()*3,.3);orb(u,v,w,.04,0x3a3c40)}}

 return {
 // ---------- Dealey Plaza, moments after the shots ----------
 dealey_plaza(){
   lawn()
   // Elm Street bends down from the Depository (right) toward the underpass (left).
   const f=x=>{const d=8-x;return -2.4+.11*d+.0094*d*d}
   const pts=[];for(let x=7.99;x>=-7.7;x-=.5)pts.push([x,f(x)])
   pts.push([-7.7,f(-7.7)]);road(pts,1.7)
   const fN=x=>f(x)-.95
   // The lawn north of Elm rises to the knoll on the left and stays flat by the Depository.
   const hN=(x,z)=>.06+.55*clamp((4-x)/6)*ease(clamp((fN(x)-z)/2.6))
   sheet(64,10,(u,v)=>{const x=-7.995+15.99*u,b=fN(x),z=b+(-4.995-b)*v;return [x,hN(x,z),z]})
   // Main Street across the front, a walk along it, the south walk of Elm.
   slab(-8,8,3.5,4.7,.05,'roadx');slab(-8,8,4.7,4.995,.07,'snow')
   box(0,.06,3.47,16,.07,.07,kerbc)
   for(let x=7.6;x>-7.5;x-=.5){const z=f(x)+.97+.2;box(x,.06,z,.52,.05,.36,0xffffff,'snow',-Math.atan2(f(x-.5)-f(x),-.5))}

   // The Texas School Book Depository, back right: red brick, the sixth-floor window.
   {
     const x0=3.9,x1=7.99,z0=-4.995,z1=-3.75,g=.8,fl=.5,H=g+6*fl,cx=(x0+x1)/2,cz=(z0+z1)/2
     box(cx,H/2,cz,x1-x0,H,z1-z0,brick)
     box(cx,g/2,cz,x1-x0+.02,g,z1-z0+.02,0x9b5a40)
     for(const y of [g,g+fl*5])box(cx,y,cz,x1-x0+.03,.05,z1-z0+.03,0xc9b394)
     box(cx,H+.08,cz,x1-x0+.04,.16,z1-z0+.04,0x7e3d29)
     for(let k=0;k<=5;k++)box(x0+.08+k*(x1-x0-.16)/5,H/2,z1+.02,.14,H,.04,0x7e3d29)
     const nest=(i,j,cx,cy)=>{
       if(i!==6||j!==4)return false
       box(cx,cy+.08,.015,.26,.16,.03,coldglass,'lit')
       box(cx,cy-.07,.015,.26,.14,.03,0x08080a,'lit')
       for(const [u,v,w] of [[-.07,-.1,.1],[.05,-.1,.1],[-.02,-.04,.09]])box(cx+u,cy+v,.03,w,.06,.01,0xb08a58,'lit')
       return true
     }
     place(cx,g+fl*.5,z1,0,()=>sashes(8,6,.26,.3,.48,fl,0xe2d8c4,nest))
     place(cx,g*.5,z1,0,()=>sashes(8,1,.26,.36,.48,fl,0xe2d8c4,i=>i===3||i===4))
     place(cx+.04,0,z1,0,()=>{door(0,.07,.02,0,.5,.55,false);box(0,.62,.16,.8,.05,.34,0xc9b394)})
     place(x1,g+fl*.5,cz,PI/2,()=>sashes(2,6,.26,.3,.48,fl))
     sign('TEXAS SCHOOL BOOK DEPOSITORY',cx,H-.34,z1+.03,0,.026,0xe8dcc4,'')
     // Hertz on the roof, the clock at 12:31, pigeons scattered by the shots.
     const R=H+.16
     for(const x of [4.7,7.1])box(x,R+.4,-4.4,.05,.8,.05,0x2c2e31)
     box(5.9,R+.78,-4.38,2.6,.42,.05,0xe8d590);box(5.9,R+.78,-4.42,2.7,.5,.03,0x2c2e31)
     sign('HERTZ',5.6,R+.64,-4.34,0,.064,0x1d1d1f,'')
     box(6.8,R+.78,-4.34,.6,.3,.03,0x1d1d1f);sign('12:31',6.8,R+.71,-4.32,0,.024,0xf1c36a)
     pigeons(5.6,R+1.6,-4.2,9)
   }
   // A man stands on the low wall at the corner, pointing up at the sixth floor.
   box(3.4,.2,-3.25,1.4,.4,.24,concrete);box(3.4,.41,-3.25,1.46,.03,.3,white)
   figure(3.3,-3.2,{y:.42,a:1.95,coat:0x8b8070,pose:'point'})
   figure(2.5,-2.9,{a:2.2,coat:0x3a3530,dress:true,hat:false,pose:'point'})

   // The north pergola, Zapruder on his pedestal with Marilyn Sitzman.
   const ph=hN(-1.4,-4.2)
   pergola(-1.2,ph,-4.3,0,3.4)
   shelter(-3.4,ph,-4.25,0)
   const px=-3.0,pz=-2.9,py=hN(px,pz)
   box(px,py+.32,pz,.95,.7,.7,concrete);box(px,py+.69,pz,1.0,.05,.75,white)
   figure(px+.12,pz+.1,{y:py+.71,a:.55,coat:0x2a2a2e,pose:'camera'})
   figure(px-.22,pz-.18,{y:py+.71,a:.4,coat:0x8a7a62,dress:true,hat:false,hair:0x3a2a1e})
   // Trees and the stockade fence along the top of the knoll, back left.
   fence(-4.3,-4.55,-7.99,-4.55,hN(-6,-4.55),.9)
   oak(-6.4,-3.7,hN(-6.4,-3.7),1.5);oak(-4.8,-3.4,hN(-4.8,-3.4),1.2);oak(-7.4,-2.4,hN(-7.4,-2.4),1.2)
   oak(.9,-3.3,hN(.9,-3.3),.9)
   // The Stemmons Freeway sign by the kerb.
   stemmons(-6.2,hN(-6.2,-.35),-.35,.55)
   // The Newman family flat on the grass, the father over his son.
   for(const [x,z,c,s,dress,a] of [[-4.3,-1.45,0x2d3e52,1,0,2.6],[-3.55,-1.55,0x9a8c76,1,1,2.9],[-3.95,-.95,0x3e5a6e,.62,0,2.7],[-3.2,-1.05,0x6e4e3a,.6,0,3.0]])
     figure(x,z,{y:hN(x,z)+.01,a,coat:c,s,dress:!!dress,hat:false,pose:'lie'})
   // The motorcycle laid down at the kerb; its rider runs up the slope, pistol drawn.
   tipped(1.9,f(1.9)-.42,-1.72)
   cop(-1.5,-2.05,{y:hN(-1.5,-2.05),a:PI+.5,helmet:true,pose:'point',gun:true,coat:0x2e3442})
   // People running toward the knoll, others frozen on the south lawn.
   const coats=[0x2b2d33,0x4a3b2e,0x1f2a36,0x8a7a62,0x5b6470,0xa8a090,0x6a4a3a,0x2f3e2e]
   for(const [x,z,a,pose,dress] of [[.6,-1.9,PI+.6,'point',0],[-.4,-2.6,PI-.3,'',0],[1.6,-1.6,PI+.2,'',1],[-5.4,-1.6,PI-.6,'point',0]])
     figure(x,z,{y:hN(x,z),a,pose,dress:!!dress,hat:!dress,coat:coats[Math.floor(rnd()*8)]})
   for(const [x,z,a,pose,dress] of [[1.6,1.4,PI+.3,'point',0],[2.2,1.8,PI,'',1],[-5.4,2.3,PI-.4,'',1],[-6.0,2.7,PI-.5,'point',0],[3.0,.6,-2.6,'wave',0]])
     figure(x,z,{a,pose,dress:!!dress,hat:!dress,coat:coats[Math.floor(rnd()*8)]})
   // The reflecting pool and the peristyle on the right.
   box(5.4,.08,1.1,2.4,.08,1.5,0x3e4a54)
   for(const s of [-1,1]){box(5.4+s*1.24,.1,1.1,.1,.14,1.62,concrete);box(5.4,.1,1.1+s*.8,2.58,.14,.1,concrete)}
   // The peristyle: a curved colonnade on a platform, an obelisk at each end.
   box(7.35,.07,1.15,1.0,.14,3.0,concrete)
   for(let k=0;k<6;k++)box(7.4,.6,.05+k*.44,.18,.92,.18,white)
   box(7.4,1.12,1.15,.36,.14,2.6,white);box(7.4,1.21,1.15,.26,.05,2.5,0xd2cabb)
   for(const z of [-.65,2.95]){box(7.35,.15,z,.42,.3,.42,concrete);cyl(7.35,1.05,z,.17,1.5,white,.2,'',4)}
   // A squad car comes up Main, siren going; lamps along the walks.
   police(.8,4.1,-PI/2)
   for(const [x,z,a] of [[-2.2,3.25,PI],[4.4,3.25,PI],[-4.6,-1.15,0]])streetLamp(x,z,.06,a,.4)
 },

 // ---------- The Depository: the sixth floor cut open, the lunchroom below ----------
 tsbd(){
   // We look west across the sixth floor: the Elm Street (south) wall is on
   // the left, so the southeast corner is front left and the northwest
   // stairway back right. The front-right quarter is cut down to the second floor.
   const Y=1.2,Hh=2.3,top=Y+Hh,inner=0x8a5a44,floorc=0x8a6a48,lunch=0xb9c4a8
   slab(-8,8,3.6,4.995,.07,'snow')
   box(-2.7,Y/2,-.5,9.8,Y,8.2,brick)
   box(4.9,Y/2,-2.4,5.4,Y,4.4,brick)
   slab(-7.6,2.2,-4.6,3.6,Y+.012,'',floorc,.03)
   slab(2.2,7.6,-4.6,-.2,Y+.012,'',floorc,.03)
   for(let x=-7.4;x<7.6;x+=.42)box(x,Y+.014,-.5,.012,.004,8.2,0x6e5236)
   // The fronts of floors one to five, with the name across them.
   place(-2.7,.3,3.6,0,()=>sashes(14,1,.3,.28,.66,.4,0xe2d8c4))
   sign('TEXAS SCHOOL BOOK DEPOSITORY',-2.7,.62,3.63,0,.045,0xe8dcc4,'')
   box(-2.7,Y-.03,3.62,9.8,.06,.04,section)
   // Walls: the back (west) and the south wall full height, the others sawn low.
   box(0,Y+Hh/2,-4.45,15.2,Hh,.3,inner);box(-7.45,Y+Hh/2,-.5,.3,Hh,8.2,inner)
   box(-2.7,Y+.22,3.45,9.8,.44,.3,inner);box(7.45,Y+.22,-2.4,.3,.44,4.4,inner)
   for(const [x,z,w,d,y] of [[0,-4.45,15.2,.3,top],[-7.45,-.5,.3,8.2,top],[-2.7,3.45,9.8,.3,Y+.44],[7.45,-2.4,.3,4.4,Y+.44]])box(x,y+.01,z,w,.02,d,section)
   sign('6TH FLOOR',-3.4,Y+1.75,-4.29,0,.06,0xe8dcc4,'')
   // Wooden posts holding up the seventh floor, sawn off.
   for(const x of [-4.6,-1.6,1.4,4.4])for(const z of [-2.3,.9]){
     if(x>2.2)continue
     box(x,Y+Hh/2,z,.2,Hh,.2,0x6e5236);box(x,top+.01,z,.2,.02,.2,section)
   }
   // The south windows, paired; the corner one with its lower sash pushed up.
   for(const z of [-3.7,-3.1,-1.9,-1.3,-.1,.5,1.7,2.75]){
     const open=z===2.75
     box(-7.29,Y+1.05,z,.03,1.25,.5,0xe2d8c4)
     box(-7.27,Y+1.36,z,.03,.52,.42,coldglass,'lit')
     box(-7.27,Y+.76,z,.03,.52,.42,open?0xe6eae6:coldglass,'lit')
     if(open){box(-7.25,Y+1.2,z,.03,.5,.44,0x5d6873,'lit');box(-7.24,Y+.47,z,.06,.04,.5,0xe2d8c4)}
     else box(-7.26,Y+1.06,z,.03,.04,.44,0xe2d8c4)
   }
   glow(-7.0,Y+.8,2.75,1.6,0xfff4dc,.35);light(-6.4,Y+1.2,2.6,4,0xfff0d8)
   // The sniper's nest: cartons stacked as a wall around the corner window,
   // two small ones on the sill as a rest, one to sit on.
   for(let x=-7.05;x<-4.9;x+=.47)stack(x,Y,1.3,3)
   for(let z=1.75;z<3.2;z+=.36)stack(-4.95,Y,z,z>2.6?1:2,PI/2)
   bookBox(-7.05,Y,2.75,.34,.3,.46);bookBox(-7.05,Y+.3,2.85,.32,.22,.3,0xc29a64);bookBox(-7.05,Y+.3,2.55,.3,.22,.28,0xb08a58)
   bookBox(-6.4,Y,3.0,.46,.3,.34)
   shell(-6.75,Y+.02,2.1,.3);shell(-6.45,Y+.02,2.35,1.4);shell(-6.7,Y+.02,2.55,2.2)
   // The long paper bag, folded, on the floor by the wall.
   box(-5.6,Y+.035,2.3,.24,.05,1.0,0xb59a6a,'',.2);box(-5.52,Y+.07,2.72,.22,.02,.18,0xa88c5c,'',.2)
   // Rows of cartons across the floor.
   for(let x=-6.6;x<1.9;x+=.5)for(const z of [-3.9,-3.5])if(rnd()<.85)stack(x,Y,z,1+Math.floor(rnd()*4))
   for(let x=-3.8;x<.6;x+=.5)for(const z of [-1.4,-1.05])if(rnd()<.8)stack(x,Y,z,1+Math.floor(rnd()*3))
   for(let z=-2.6;z<.2;z+=.38)if(rnd()<.7)stack(-6.7,Y,z,1+Math.floor(rnd()*3),PI/2)
   // Near the northwest stairway the rifle lies hidden between two stacks.
   for(const x of [3.55,4.95])for(const z of [-3.7,-3.3,-2.9])stack(x,Y,z,x>4?2:3,PI/2)
   stack(4.25,Y,-3.95,3,PI/2)
   place(4.25,Y+.04,-3.1,.08,()=>{
     box(0,0,-.3,.13,.08,.5,0x7a4422);box(0,.01,.25,.08,.06,.6,0x6a3a1e);box(0,.02,.45,.035,.035,.65,0x1e1f22)
     box(0,.1,.1,.07,.07,.36,0x1e1f22);box(0,.06,.1,.02,.05,.02,ink)
     box(.04,-.01,-.05,.02,.02,.4,0x3a2a1a)
   })
   glow(4.25,Y+.2,-3.1,1.1,0xfff0d0,.35)
   // The stairway down, railed, and the two freight elevators.
   box(6.5,Y+.016,-3.4,1.4,.01,1.7,0x141210,'lit')
   for(let k=0;k<4;k++)box(6.5,Y+.02,-2.65-k*.22,1.2,.012,.05,0x4a3a2a)
   railing(5.75,-2.5,5.75,-4.2,Y,Y,.7,iron);railing(5.75,-2.5,7.25,-2.5,Y,Y,.7,iron)
   for(const x of [1.6,2.9]){
     box(x,Y+.95,-4.0,1.1,1.9,.06,0x2a2c30)
     for(let u=-.5;u<=.51;u+=.1)box(x,Y+.95,-3.95,.02,1.9,.02,0x55585d)
     box(x,Y+.02,-3.7,1.1,.02,.6,0x3a3c40)
   }
   // The second-floor lunchroom: the Coke machine, Officer Baker with his
   // revolver drawn, the man by the machine, Roy Truly at the door.
   slab(2.2,7.6,-.2,3.6,.12,'',0x9b9686,.05)
   for(let x=2.4;x<7.6;x+=.4)for(let z=0;z<3.6;z+=.4)if((Math.round(x/.4)+Math.round(z/.4))%2)box(x,.122,z,.4,.004,.4,0x85826f)
   box(2.21,.66,1.7,.02,1.06,3.8,lunch);box(4.9,.66,-.19,5.4,1.06,.02,lunch)
   box(2.215,.3,1.7,.025,.36,3.8,0x8a9878);box(4.9,.3,-.185,5.4,.36,.025,0x8a9878)
   for(const [x,z,w,d] of [[2.2,1.7,.06,3.8],[4.9,-.2,5.4,.06]])box(x,Y+.03,z,w,.04,d,section)
   sign('2ND FLOOR',4.4,.9,-.17,0,.04,0x4a4a40,'')
   box(2.75,.66,.15,.58,1.08,.46,0xb0261e);box(2.75,1.06,.385,.5,.16,.02,0xf4f0e6,'lit')
   sign('COKE',2.75,1.02,.4,0,.018,0xb0261e)
   box(2.75,.62,.39,.22,.3,.02,0x2a1a18);box(2.9,.42,.39,.06,.06,.03,chrome)
   door(5.9,.12,-.18,0,.6,.95,false);box(5.9,.82,-.15,.3,.22,.02,0xc8d4d8,'lit')
   figure(3.55,.75,{y:.12,a:1.05,coat:0x6a5a48,hat:false,legs:0x3a3a40})
   cop(4.85,1.45,{y:.12,a:-2.05,helmet:true,pose:'point',gun:true,coat:0x2e3442})
   figure(5.75,.45,{y:.12,a:-.9,coat:0x5b6470})
   desk(6.6,.12,2.4,1.1,.8,0xb8b0a0);seat(6.6,.12,1.75,0);seat(6.6,.12,3.05,PI)
   // On the street in front, police running in.
   for(const [x,a] of [[-6.4,PI],[-5.8,PI+.3]])cop(x,4.3,{a})
 },

 // ---------- The grassy knoll and the stockade fence ----------
 grassy_knoll(){
   lawn()
   const TOP=1.0
   const ec=x=>4.0-.006*(x-2)*(x-2)
   const pts=[];for(let x=7.95;x>=-8;x-=.5)pts.push([x,ec(x)])
   road(pts,1.5)
   slab(-8,8,4.86,4.995,.07,'snow')
   const fenceZ=x=>x>-4.6?-1.2:-1.2+(-4.6-x)*.8
   const zk=x=>ec(x)-.84
   const knoll=(x,z)=>.06+(TOP-.06)*ease(clamp((zk(x)-z)/(zk(x)-fenceZ(x))))
   sheet(64,12,(u,v)=>{const x=-7.995+15.99*u,b=zk(x),t=fenceZ(x),z=b+(t-b)*v;return [x,knoll(x,z),z]})
   for(let z=-1.2;z<zk(8);z+=.2){const y=knoll(7.99,z+.1);box(7.985,y/2,z+.1,.02,y,.21,clay)}
   // The parking lot behind the fence, level with the top of the knoll.
   box(0,TOP/2,-3.1,15.99,TOP,3.79,gravelc,'gravel')
   sheet(8,6,(u,v)=>{const x=-7.995+3.395*u,f=fenceZ(x),z=f+(-1.2-f)*v;return [x,TOP,z]},gravelc,'gravel')
   track([[-.4,-4.6],[8,-4.6]],TOP)
   // The fence: along the top and down toward the underpass at the corner.
   fence(5.3,-1.2,-4.6,-1.2,TOP,.9)
   fence(-4.6,-1.2,-7.99,1.512,TOP,.9)
   // The end of the pergola on the right.
   box(6.65,TOP/2,-1.55,2.68,TOP,2.1,concrete)
   for(let k=1;k<=4;k++)box(6.65,(TOP-k*.2)/2,-.5+k*.16,1.0,TOP-k*.2,.18,concrete)
   shelter(7.4,TOP,-1.6,-PI/2)
   for(let x=5.5;x<6.8;x+=.4)for(const z of [-2.2,-1.0])box(x,TOP+.5,z,.1,1.0,.1,white)
   for(const z of [-2.2,-1.0])box(6.15,TOP+1.04,z,1.5,.08,.14,white)
   // Live oaks at the corner and along the fence.
   oak(-6.0,-3.4,TOP,1.6);oak(-6.9,-.4,TOP,1.3);oak(-3.6,.4,knoll(-3.6,.4),1.0);oak(-5.6,1.4,knoll(-5.6,1.4),.8)
   oak(3.6,-4.0,TOP,1.3)
   // Cars in the lot. Behind the corner: mud, footprints, cigarette butts on a bumper.
   for(const [x,z,a,c] of [[-1.0,-3.2,0,0x6b6f73],[.6,-3.3,.05,0x2d3a46],[2.2,-3.2,-.05,0xd8d3c4],[5.4,-3.5,.1,0x3e4a3a]])place(x,TOP,z,a,()=>car(0,0,0,c))
   place(-3.0,TOP,-3.75,PI-.12,()=>{
     car(0,0,0,0x2b2f36)
     for(let k=0;k<6;k++){const u=-.3+k*.11,t=(rnd()-.5)*.6;box(u,.24,-1.22,.07,.022,.024,0xf8f6ee,'',t);box(u+.04*cos(t),.24,-1.22-.04*sin(t),.025,.024,.026,0xd08a3a,'',t)}
   })
   box(-3.5,TOP+.004,-2.2,3.0,.008,1.7,0x5a4a36,'',.15)
   for(let k=0;k<16;k++)box(-4.6+k*.19,TOP+.01,-1.5-(k%2)*.18-k*.06,.09,.008,.17,0x2a2018,'',.5)
   for(let k=0;k<7;k++)box(-3.4+rnd()*.8,TOP+.012,-2.4+rnd()*.25,.07,.016,.02,0xf2eee2,'',rnd()*3)
   // Witnesses on the slope pointing up the hill, a policeman running up with his pistol.
   for(const [x,z,a,pose,dress,c] of [[-1.2,1.9,PI+.45,'point',0,0x2b2d33],[.9,2.3,PI-.35,'point',0,0x8a7a62],[2.3,1.4,PI+.2,'',1,0x5b6470],[-2.8,2.4,PI+.6,'',0,0x4a3b2e],[3.6,2.6,PI-.5,'point',1,0xa8322c]])
     figure(x,z,{y:knoll(x,z),a,pose,dress:!!dress,hat:!dress,coat:c})
   cop(.0,.9,{y:knoll(0,.9),a:PI-.15,helmet:true,pose:'point',gun:true,coat:0x2e3442})
   tipped(1.3,3.55,-1.62)
   for(const [x,z] of [[-6.6,4.6],[6.4,4.6]])streetLamp(x,z,.07,PI,.4)
 },

 // ---------- The Triple Underpass ----------
 triple_underpass(){
   lawn()
   const cc=0xc8c0b0,deck=1.5,D=2.0,zf=-1.4,zb=-3.4
   // Main straight on; Elm curves in from the right, Commerce from the left.
   slab(-1.5,1.5,-4.995,4.995,.055,'roadz')
   for(const s of [-1,1])box(s*1.54,.06,0,.08,.1,9.99,kerbc)
   const elm=[[6.0,4.99],...bend([5.9,4.5],[4.65,2.0],[4.65,-1.2],10),[4.65,-4.99]]
   road(elm,2.6);road(elm.map(([x,z])=>[-x,z]),2.6)
   // The bridge: abutments, two piers, the deck and its parapet.
   for(const [x0,x1] of [[-7.99,-6.1],[-3.2,-1.7],[1.7,3.2],[6.1,7.99]]){
     box((x0+x1)/2,deck/2,(zf+zb)/2,x1-x0,deck,zf-zb,cc)
     for(const x of [x0+.12,x1-.12])if(Math.abs(x)<7.9){box(x,deck/2,zf+.04,.24,deck,.08,0xd2cabb);box(x,D+.32,zf+.1,.32,.14,.28,0xd2cabb)}
   }
   box(0,(deck+D)/2,(zf+zb)/2,15.99,D-deck,zf-zb,0xbdb5a5)
   box(0,D+.12,zf+.1,15.99,.24,.2,cc);box(0,D+.12,zb-.1,15.99,.24,.2,cc)
   box(0,D+.26,zf+.1,15.99,.04,.24,0xd2cabb)
   box(0,deck+.04,zf+.02,15.99,.06,.04,0x9b9384)
   for(let x=-7.8;x<7.9;x+=.6)box(x,D+.34,zf+.1,.05,.14,.05,cc)
   // Inside the portals: centre columns and shadow.
   for(const x of [-4.65,0,4.65])for(const z of [-2.0,-2.9])cyl(x,deck/2,z,.12,deck,0xa8a090,1,'',10)
   for(const x of [-4.65,0,4.65])shade(x,-2.4,2.6,2.6,.06)
   sign('DALLAS UNION TERMINAL CO.',0,deck+.11,zf+.03,0,.055,0x4a463e,'')
   box(-2.45,1.0,zf+.03,.6,.34,.02,0xb3ab9b);sign('1936',-2.45,.93,zf+.05,0,.03,0x4a463e,'')
   // Tracks on the deck, railroad men along the parapet, one pointing at the trees.
   for(const z of [-1.95,-2.45,-2.95])track([[-7.99,z],[7.99,z]],D)
   for(const [x,a,c,pose] of [[-4.6,.1,0x3b4a5a,''],[-3.95,-.1,0x5a5448,''],[-1.0,0,0x2e3a2c,''],[2.4,.2,0x4f5a66,''],[3.05,.9,0x3a3f46,'point'],[3.7,.4,0x6a5a48,'']])
     figure(x,-1.75,{y:D,a,coat:c,pose,hat:x>0})
   cop(5.4,-1.75,{y:D,a:.4})
   // James Tague by the Main Street kerb, a nick of blood on his cheek; an
   // officer crouches over the fresh scar on the curb.
   figure(-2.55,1.05,{a:.6,coat:0x3a4250,hat:false})
   place(-2.55,0,1.05,.6,()=>{box(-.05,.97,.095,.035,.025,.012,0xa01818);box(-.22,.92,.12,.07,.22,.08,0x3a4250,'',0,-.9,.5)})
   box(-1.55,.116,1.9,.1,.012,.07,0xf8f4ea);glow(-1.55,.15,1.9,.5,0xfff6e0,.6)
   cop(-2.0,1.95,{a:PI/2,pose:'sit',y:-.08})
   cop(-2.35,2.6,{a:1.3,pose:'point'})
   // Tague's car stopped on Commerce, door open.
   car(-5.0,2.1,PI-.25,0x5a6e7a)
   // Witnesses at the curve, a squad car arriving down Elm.
   police(5.4,3.3,PI-.2)
   for(const [x,z,a,dress] of [[6.6,-.2,-.4,0],[7.1,.3,-.8,1],[-6.7,.5,.5,1]])figure(x,z,{a,dress:!!dress,hat:!dress,coat:[0x4a3b2e,0x8a7a62,0x2f3e2e][Math.floor(rnd()*3)]})
   for(const [x,z] of [[-2.6,4.2],[2.6,4.2]])streetLamp(x,z,.04,0,.4)
 },

 // ---------- Lee Bowers in the switching tower ----------
 railroad_tower(){
   slab(-7.995,7.995,-4.995,4.995,.04,'gravel',gravelc)
   slab(-7.995,7.995,4.55,4.995,.045,'grass')
   // The rail yard: three tracks, a switch, a boxcar on the back road.
   track([[-8,-4.4],[8,-4.4]],.04)
   track([[-8,-3.6],[8,-3.6]],.04)
   track([[-8,-2.8],[-1,-2.8],...bend([-1,-2.8],[1.5,-2.8],[3.4,-3.55],5).slice(1)],.04)
   track([[3.4,-3.55],[8,-3.55]],.04)
   for(const [x,z] of [[-.8,-2.3],[2.2,-3.15]]){
     box(x,.3,z,.06,.55,.06,iron);box(x,.62,z,.04,.2,.2,0xe8e4d8);box(x,.62,z+.002,.042,.08,.2,0xb3222c)
     box(x,.08,z-.2,.3,.08,.12,iron)
   }
   place(5.2,.1,-4.4,PI/2,()=>{
     box(0,.75,0,.9,1.0,3.2,0x6a3a28);box(0,1.28,0,.95,.06,3.25,0x4a2a1e)
     for(const u of [-1,1])for(let v=-1.4;v<1.5;v+=.2)box(u*.452,.75,v,.01,.96,.02,0x5a3020)
     for(const v of [-1,1])cyl(0,.15,v*1.1,.12,.75,ink,1,'',10,PI/2)
     box(.455,.72,0,.01,.8,.7,0x5a3020)
   })
   // The two-storey tower: a frame base, the glazed cab, a hip roof, stairs.
   const tx=-3.8,tz=-1.5,tan=0x8c8270,B=1.6,C=2.3
   box(tx,B/2,tz,2.0,B,2.0,tan)
   for(let y=.15;y<B;y+=.12){box(tx,y,tz+1.005,2.0,.015,.01,0x6a614f);box(tx+1.005,y,tz,.01,.015,2.0,0x6a614f)}
   door(tx-.4,.04,tz+1.01,0,.45,.9,false)
   box(tx+.3,1.0,tz+1.01,.5,.4,.02,coldglass,'lit')
   box(tx,B+.03,tz,2.6,.06,2.6,0x5e564a)
   // The cab: a panelled base, windows all round (glazed at the back and
   // left, open toward the lot so we can see in), a hip roof.
   box(tx,B+.25,tz,C,.4,C,tan)
   for(const r of [0,PI/2,PI,-PI/2])place(tx,0,tz,r,()=>{
     if(r===PI||r===-PI/2)box(0,B+.95,C/2-.02,C-.1,1.0,.02,0x5d6873,'lit')
     for(let u=-C/2+.03;u<=C/2;u+=(C-.06)/5)box(u,B+.95,C/2,.05,1.0,.05,0xd9d2c0)
     box(0,B+.46,C/2+.01,C,.04,.08,0xd9d2c0)
     for(let v=B+.1;v<B+.45;v+=.1)box(0,v,C/2+.005,C,.012,.01,0x6a614f)
   })
   box(tx,B+1.48,tz,C+.2,.07,C+.2,0x4a4438)
   roof(tx,B+1.8,tz,C+.25,.6,C+.25,slate)
   // Lee Bowers at his levers, watching the lot.
   for(let k=0;k<6;k++)box(tx-.95+k*.18,B+.55,tz+.98,.035,.26,.035,k%2?0xb3222c:0x2a2a2a,'',0,0,.3)
   figure(tx+.45,tz+.72,{y:B+.06,a:.6,coat:0x4a5866,hat:false,hair:0x6a5a4a})
   glow(tx+.4,B+.9,tz+.5,1.4,0xfff0d0,.2)
   // The stairs up the right side.
   for(let k=0;k<8;k++)box(tx+1.32,.12+k*.2,tz+.9-k*.24,.45,.04,.24,0x5e564a)
   railing(tx+1.55,tz+.9,tx+1.55,tz-.85,.1,B,.45,0x4a4438)
   // The three cars that cruised the lot before the motorcade: a muddy
   // Oldsmobile wagon with a Goldwater sticker, a black Ford, a Chevrolet.
   const tyre=(pts)=>{for(let i=1;i<pts.length;i++){const [x0,z0]=pts[i-1],[x1,z1]=pts[i];for(const o of [-.35,.35])box((x0+x1)/2+o*(z1-z0)/Math.hypot(x1-x0,z1-z0),.047,(z0+z1)/2-o*(x1-x0)/Math.hypot(x1-x0,z1-z0),.05,.004,Math.hypot(x1-x0,z1-z0)+.02,0x5e5446,'',Math.atan2(x1-x0,z1-z0))}}
   tyre(bend([7.8,.6],[1,-.6],[-2.2,1.6],12))
   tyre(bend([-1.6,3.2],[2.5,1.2],[6.5,2.4],10))
   wagon(.9,-.1,-1.45,0x5a6e8a,0xe8e4d8)
   place(.9,0,-.1,-1.45,()=>{
     box(0,.215,-1.27,.36,.07,.01,0xf2efe4);sign('GOLDWATER',0,.193,-1.28,PI,.0085,0x1d3a6a,'')
     for(const s of [-1,1])box(s*.455,.2,0,.012,.1,2.2,0x7a4a2e)
   })
   car(5.0,1.8,-2.1,0x15161a)
   figure(4.6,2.9,{a:2.8,coat:0x3a3530})
   car(-1.8,1.9,.6,0xe4e2da)
   // Cars parked along the fence, the fence and its trees at the front edge.
   for(const [x,c] of [[-6.9,0x6b6f73],[-5.5,0x8a3a30],[-.2,0x2d4a5a],[1.2,0xd8d3c4],[6.6,0x3e4a3a]])car(x,3.1,0,c)
   fence(7.99,4.35,-7.99,4.35,.04,.9)
   oak(-7.1,4.6,.04,1.0);oak(-3.2,4.75,.04,.8);oak(3.6,4.7,.04,.9)
   for(const z of [-4.0,-1.9])cyl(7.4,.95,z,.05,1.8,0x4a3b2c,1,'',6)
 },

 // ---------- The Dal-Tex Building, 501 Elm at Houston ----------
 dal_tex_building(){
   // We look north: Elm across the front, Houston on the left.
   slab(-7.995,7.995,.6,3.0,.05,'roadx')
   slab(-7.995,-5.6,-4.995,.6,.05,'roadz');slab(-7.995,-5.6,3.0,4.995,.05,'roadz')
   slab(-5.6,7.995,-4.995,.6,.08,'snow');slab(-5.6,7.995,3.0,4.995,.08,'snow')
   box(1.2,.06,.6,13.6,.07,.07,kerbc);box(1.2,.06,3.0,13.6,.07,.07,kerbc)
   for(const [z0,z1] of [[-4.995,.6],[3.0,4.995]])box(-5.6,.06,(z0+z1)/2,.07,.07,z1-z0,kerbc)
   for(let z=.7;z<2.95;z+=.2)box(-5.25,.056,z,.5,.006,.1,0xece7d6)
   const bc=0x8a4a34,pier=0x7a3e2c,F=1.3,fl=.75,H=4.3,x0=-4.9,xc=-.8,z1=-.8,z0=-4.995
   // The tall part, right: four storeys of brick, fire escapes, the name.
   box((xc+7.995)/2,H/2,(z0+z1)/2,7.995-xc,H,z1-z0,bc)
   box((xc+7.995)/2,H+.07,(z0+z1)/2,7.995-xc+.04,.14,z1-z0+.04,0x5a3024)
   for(let k=0;k<=8;k++)box(xc+.1+k*(7.995-xc-.2)/8,H/2+.4,z1+.025,.12,H-.8,.05,pier)
   place((xc+7.995)/2,F+.45,z1,0,()=>sashes(8,4,.42,.46,1.08,fl,0xd8cfbc))
   place(xc,F+.45,(z0+z1)/2,-PI/2,()=>sashes(3,4,.42,.46,1.0,fl,0xd8cfbc))
   box((xc+7.995)/2,F,z1+.04,7.995-xc,.12,.08,0xc9b394)
   box(2.8,H-.1,z1+.04,3.6,.36,.04,0x2a2522);sign('DAL-TEX BUILDING',2.8,H-.22,z1+.07,0,.045,0xe8dcc4,'')
   for(const [x,c] of [[.2,0x56616b],[1.3,0x4a4038],[4.3,0x56616b],[5.4,0x4a4038],[6.8,0x56616b]])box(x,.55,z1+.02,.9,.7,.03,c,'lit')
   door(2.8,.08,z1+.03,0,.7,.9,true)
   box(2.8,1.08,z1+.25,1.3,.06,.5,0x2a2522);sign('DAL-TEX',2.8,1.12,z1+.51,0,.035,0xe8dcc4,'')
   for(let j=0;j<4;j++){
     const y=F+.12+j*fl
     box(6.1,y,z1+.22,1.3,.03,.42,iron)
     box(6.1,y+.2,z1+.42,1.3,.025,.025,iron)
     for(const x of [5.47,6.73])box(x,y+.1,z1+.42,.025,.2,.025,iron)
     if(j<3)box(6.1,y+.37,z1+.22,.04,.03,.85,iron,'',PI/2,.72)
   }
   // The cut-open office over the corner: the ground floor below, the
   // floors above sawn away, the window toward Elm pushed open.
   box((x0+xc)/2,F/2,(z0+z1)/2,xc-x0,F,z1-z0,bc)
   for(const [x,c] of [[-4.0,0x56616b],[-2.9,0x4a4038],[-1.7,0x56616b]])box(x,.55,z1+.02,.8,.7,.03,c,'lit')
   box((x0+xc)/2,F,z1+.04,xc-x0,.12,.08,0xc9b394)
   slab(x0+.2,xc,z0+.2,z1-.2,F+.015,'',0x7a6a58,.03)
   const W=1.05,wallc=0xc8c0a8
   box((x0+xc)/2,F+W/2,z1-.1,xc-x0,W,.2,bc)
   box(x0+.1,F+W/2,(z0+z1)/2,.2,W,z1-z0,bc);box((x0+xc)/2,F+W/2,z0+.1,xc-x0,W,.2,bc)
   box(xc-.01,F+W/2,(z0+z1)/2,.02,W,z1-z0-.4,wallc)
   box(x0+.21,F+W/2,(z0+z1)/2,.02,W,z1-z0-.4,wallc);box((x0+xc)/2,F+W/2,z0+.21,xc-x0-.4,W,.02,wallc)
   for(const [x,z,w,d] of [[(x0+xc)/2,z1-.1,xc-x0,.2],[x0+.1,(z0+z1)/2,.2,z1-z0],[(x0+xc)/2,z0+.1,xc-x0,.2]])box(x,F+W+.01,z,w,.02,d,section)
   box(xc+.01,F+W+.01,(z0+z1)/2,.02,.02,z1-z0,section)
   for(const [x,open] of [[-3.6,true],[-1.9,false]]){
     box(x,F+.55,z1+.005,.6,.78,.02,0xd8cfbc)
     box(x,F+.73,z1+.02,.48,.32,.02,coldglass,'lit')
     box(x,F+.38,z1+.02,.48,.32,.02,open?0x040405:coldglass,'lit')
     box(x,F+.73,z1-.21,.48,.32,.02,0x5d6873,'lit')
     box(x,F+.38,z1-.21,.48,.32,.02,open?0xe6eae6:0x5d6873,'lit')
     if(open){box(x,F+.62,z1+.035,.5,.3,.02,0x5d6873,'lit');box(x+.12,F+.36,z1+.1,.16,.3,.015,0xe8e2d0,'',.7);box(x,F+.2,z1+.06,.6,.03,.1,0xd8cfbc)}
   }
   seat(-3.6,F,-1.95,0,0x5a4a3a)
   desk(-2.5,F,-3.5,1.3,.7);box(-2.6,F+.78,-3.45,.32,.14,.26,0x2a2c30);box(-2.2,F+.72,-3.6,.3,.01,.22,0xf2f0ea)
   seat(-2.5,F,-4.15,0,0x4a3a2a)
   box(-1.25,F+.45,-4.5,.42,.9,.45,0x5a5e62);for(const y of [.25,.55,.8])box(-1.25,F+y,-4.27,.3,.04,.01,chrome)
   cyl(-4.3,F+.6,-4.4,.025,1.2,wood,1,'',6);orb(-4.3,F+1.1,-4.4,.12,0x5a4a3a,'',.2,.08)
   light(-2.6,F+1.6,-2.8,4,0xfff0d8)
   // At the street: the man in the leather jacket led out by two officers.
   figure(2.8,.05,{a:.15,coat:0x2a1a12,hat:false,legs:0x2a2a30})
   cop(2.38,-.05,{a:.15});cop(3.22,.1,{a:.15})
   police(4.6,1.35,-PI/2)
   for(const [x,z,a,pose,dress] of [[.6,-.1,.9,'',0],[-.2,-.4,1.1,'point',1],[5.6,0,-.9,'',0],[6.4,-.3,-1.1,'',1],[-1.8,3.6,PI+.5,'',0],[-.8,3.5,PI+.3,'camera',0],[.2,3.7,PI-.1,'',1],[1.3,3.5,PI-.3,'point',0],[-4.9,.2,.6,'',0]])
     figure(x,z,{a,pose,dress:!!dress,hat:!dress,coat:[0x2b2d33,0x4a3b2e,0x1f2a36,0x8a7a62,0x5b6470,0xa8a090][Math.floor(rnd()*6)]})
   // Street signs at the corner, a lamp.
   cyl(-5.25,.75,-.25,.03,1.4,iron,1,'',6)
   box(-5.25,1.45,-.25,.7,.14,.02,0x2f5a3a);sign('ELM',-5.25,1.41,-.235,0,.016,0xf2efe4)
   box(-5.25,1.28,-.25,.02,.14,.7,0x2f5a3a);sign('HOUSTON',-5.235,1.24,-.25,PI/2,.016,0xf2efe4)
   streetLamp(7.0,3.3,.08,PI,.4);streetLamp(-2.6,3.3,.08,PI,.4)
 },

 // ---------- The edge of the plaza: the witnesses nobody wanted ----------
 dealey_plaza_periphery(){
   lawn()
   const e=x=>1.3-.12*x+.004*x*x
   const pts=[];for(let x=7.85;x>=-7.9;x-=.5)pts.push([x,e(x)])
   road(pts,1.6)
   const zk=x=>e(x)-.88
   const back=(x,z)=>.06+.5*ease(clamp((zk(x)-z)/2.4))
   sheet(64,10,(u,v)=>{const x=-7.995+15.99*u,b=zk(x),z=b+(-4.995-b)*v;return [x,back(x,z),z]})
   for(let x=7.6;x>-7.6;x-=.5){const z=e(x)+.98;box(x,.06,z,.52,.05,.3,0xffffff,'snow',-Math.atan2(e(x-.5)-e(x),-.5))}
   // In back, left: Stemmons Freeway on its embankment, Ed Hoffman by his car.
   const FY=1.4
   box(-4.6,FY/2,-4.4,6.8,FY,1.2,0xb3ab9b)
   box(-4.6,(FY+.5)/2,-3.45,6.8,.05,1.25,0xffffff,'grass',0,0,-.95)
   slab(-7.995,-1.2,-4.995,-3.8,FY+.01,'roadx')
   for(let x=-7.8;x<-1.2;x+=.5)box(x,FY+.2,-3.85,.06,.3,.06,0x9a9fa4)
   box(-4.6,FY+.3,-3.85,6.8,.08,.04,0xd8dde2)
   place(-3.4,FY,-4.4,-PI/2,()=>car(0,0,0,0xa8b0b6))
   figure(-2.2,-4.1,{y:FY,a:.9,coat:0x3a4250,hat:false,pose:'point'})
   // The top of the knoll: the fence and its trees, back right.
   fence(7.99,-3.7,-.6,-3.7,back(3,-3.7),.9)
   oak(-.3,-3.0,back(-.3,-3.0),1.2);oak(5.8,-4.4,back(5.8,-4.4),1.2)
   // The Umbrella Man under his open umbrella beside the Stemmons sign, the
   // dark-complected man sitting on the curb next to him.
   stemmons(4.1,back(4.1,zk(4.1)-.5),zk(4.1)-.5,.45)
   const ux=2.75,uz=zk(2.75)-.35
   figure(ux,uz,{y:back(ux,uz),a:.2,coat:0x2a2b30,pose:'umbrella'})
   figure(1.9,zk(1.9)-.15,{y:-.26,a:.15,coat:0x6a5d4c,hat:false,skin:0x7a5440,pose:'sit',legs:0x3a3a40})
   // A stalled green pickup at the kerb near the underpass; a man carries a
   // long case up the slope toward the fence.
   pickup(-4.6,e(-4.6)-.42,-PI/2+.12,0x4f6a44)
   place(-4.6,0,e(-4.6)-.42,-PI/2+.12,()=>{sign('AIR',.43,.25,.35,PI/2,.014,0xe8e4d8,'');sign('COND.',.43,.17,.35,PI/2,.014,0xe8e4d8,'')})
   const mx=-3.3,mz=zk(-3.3)-1.3,mo={y:back(mx,mz),a:PI+.5}
   figure(mx,mz,{...mo,coat:0x6a5a48,hat:false});carrying(mx,mz,mo,0x3a2a1c,1.0)
   // On the south grass: Jean Hill in her red raincoat, Mary Moorman with her Polaroid.
   figure(-1.4,e(-1.4)+1.55,{a:PI-.45,coat:0xa8322c,dress:true,hat:false,pose:'point',hair:0x3a2418})
   figure(-.65,e(-.65)+1.5,{a:PI-.2,coat:0x3b3a40,dress:true,hat:false,pose:'camera'})
   box(-.45,.06,e(-.45)+1.75,.1,.01,.08,0xf4f2ec,'',.4)
   // Main Street along the front, a squad car heading for the underpass.
   slab(-8,8,3.9,4.995,.05,'roadx');box(0,.06,3.87,16,.07,.07,kerbc)
   police(3.0,4.45,-PI/2)
   oak(6.5,2.9,.04,.8)
   streetLamp(-6.2,e(-6.2)+1.25,.06,PI,.4)
 },
 }
}
