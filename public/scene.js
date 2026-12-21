import * as T from './three.module.js'
import {sculptDetective} from './detectives.js'
import {world} from './data.js'
import {siteLayout,buildSite} from './sites.js'

const PI=Math.PI, sin=Math.sin, cos=Math.cos
// Where the detectives stand at each place in the model ([x,y,z,spread axis])
// and where its label floats, in Dealey Plaza's own coordinates: north at the
// back (−z), east to the right (+x), the camera looking in from the south.
const layout={
 dealey_plaza:{spot:[-.4,.03,-.95,'x'],anchor:[-.6,.75,.35]},
 tsbd:{spot:[2.6,.07,-2.15,'x'],anchor:[2.55,5.15,-4.3]},
 grassy_knoll:{spot:[-6.6,.55,-2.55,'x'],anchor:[-5.4,1.75,-2.3]},
 triple_underpass:{spot:[-9.9,.76,1.6,'z'],anchor:[-10.4,1.6,4.6]},
 railroad_tower:{spot:[-4.6,.7,-5.2,'x'],anchor:[-7.6,3.0,-5.2]},
 dal_tex_building:{spot:[8.0,.07,-2.15,'x'],anchor:[8.1,4.1,-4.4]},
 dealey_plaza_periphery:{spot:[-4.6,.02,1.25,'x'],anchor:[-4.7,.75,2.5]},
}
// Every place also has a close-up miniature of its own, on its own plinth, in
// the same coordinates (public/sites.js). models[i] is i when it has one.
// The plaza is the overview of the places in Dealey Plaza; a place away from
// it (distant) has only its own miniature.
export const models=world.places.map((p,i)=>siteLayout[p.id]?i:-1)
export const distant=world.places.map(p=>!layout[p.id])
const citySpots=world.places.map(p=>layout[p.id]?layout[p.id].spot:null)
export const closeups=world.places.map(p=>siteLayout[p.id]?.spot||null)
// Where a pawn stands in its overview: the city, or its own miniature.
export const spots=world.places.map((p,i)=>citySpots[i]||closeups[i])
const cityAnchors=world.places.map(p=>layout[p.id]?layout[p.id].anchor:null)
const siteAnchors=world.places.map(p=>siteLayout[p.id]?.anchor||null)
// The six bays of the board, one per firing point, as [x0,x1,z0,z1]. Hover
// and selection light a bay; a click in a bay picks its nearest open place.
const bays=[
 [-12,.9,-7,-3.2],    // 0 the railroad yard, the parking lot and Bowers's tower
 [-9.2,.9,-3.2,-.6],  // 1 the grassy knoll and the north pergola
 [.9,5.25,-7,.6],     // 2 the Texas School Book Depository
 [-12,-9.2,-3.2,7],   // 3 the Triple Underpass
 [-9.2,.9,-.6,7],     // 4 Elm Street, the south lawns
 [5.25,12,-7,.6],     // 5 the Dal-Tex Building
]
const bayAt=(x,z)=>{
 let best=0,far=Infinity
 bays.forEach(([x0,x1,z0,z1],i)=>{
   const d=Math.hypot(Math.max(x0-x,0,x-x1),Math.max(z0-z,0,z-z1))
   if(d<far){far=d;best=i}
 })
 return best
}
const bayOf=i=>i>=0&&citySpots[i]?bayAt(citySpots[i][0],citySpots[i][2]):-1
const brass=0xbb8448, gold=0xf1bc6c, ink=0x14151b, wood=0x542619, trim=0x311a18, cream=0xffe6be, ruby=0x8c1722
let seed=1986
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function texture(size,paint){
 const cn=document.createElement('canvas')
 cn.width=cn.height=size
 const c=cn.getContext('2d')
 paint(c,size)
 const map=new T.CanvasTexture(cn)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
// Ground surfaces. 'snow' (the name is kept for the other builders) is
// sun-bleached concrete, 'grass' the November lawns and 'asphalt' plain road;
// these three tile in world space (see WORLD_UV). 'roadx'/'roadz' are a whole
// street with its centre line, mapped once across the slab.
const WORLD_UV=['snow','grass','asphalt','gravel']
function surface(type){
 const map=texture(1024,(c,s)=>{
  // A soft blot, repeated across the edges so the tile wraps seamlessly.
  const blot=(x,y,r,colour)=>{
   for(const dx of [-s,0,s])for(const dy of [-s,0,s]){
    const X=x+dx,Y=y+dy
    if(X+r<0||X-r>s||Y+r<0||Y-r>s)continue
    const g=c.createRadialGradient(X,Y,0,X,Y,r)
    g.addColorStop(0,colour);g.addColorStop(1,'rgba(0,0,0,0)')
    c.fillStyle=g;c.fillRect(X-r,Y-r,2*r,2*r)
   }
  }
  const speckle=(n,a,b,w=2,h=w)=>{for(let i=0;i<n;i++){c.fillStyle=rnd()>.5?a:b;c.fillRect(rnd()*s,rnd()*s,w,h)}}
  if(type==='snow'){
   // Poured slabs with saw-cut joints every 0.75 units, stains and hairline cracks.
   c.fillStyle='#d4cfc2';c.fillRect(0,0,s,s)
   for(let i=0;i<420;i++)blot(rnd()*s,rnd()*s,12+rnd()*60,rnd()>.55?'rgba(255,252,240,.2)':'rgba(105,95,80,.11)')
   speckle(40000,'#ffffff14','#00000012')
   c.fillStyle='rgba(72,66,56,.42)'
   for(let k=0;k<8;k++){c.fillRect(k*s/8-1,0,3,s);c.fillRect(0,k*s/8-1,s,3)}
   c.strokeStyle='rgba(78,70,58,.28)';c.lineWidth=1.3
   for(let i=0;i<26;i++){
    let x=rnd()*s,y=rnd()*s
    c.beginPath();c.moveTo(x,y)
    for(let k=0;k<6;k++){x+=(rnd()-.5)*44;y+=(rnd()-.5)*44;c.lineTo(x,y)}
    c.stroke()
   }
  }else if(type==='grass'){
   // Dry November lawn: mottled, with worn and greener patches.
   c.fillStyle='#5f6c3b';c.fillRect(0,0,s,s)
   for(let i=0;i<700;i++)blot(rnd()*s,rnd()*s,14+rnd()*70,rnd()>.5?'rgba(176,176,118,.2)':'rgba(52,64,34,.18)')
   for(let i=0;i<70000;i++){
    c.fillStyle=['#56622f','#848c52','#46532a','#959160'][Math.floor(rnd()*4)]+'66'
    c.fillRect(rnd()*s,rnd()*s,1.5,3+rnd()*3)
   }
  }else if(type==='gravel'){
   // Packed cinders and gravel of the railroad yard and the parking lot.
   c.fillStyle='#b9b2a4';c.fillRect(0,0,s,s)
   for(let i=0;i<300;i++)blot(rnd()*s,rnd()*s,12+rnd()*60,rnd()>.5?'rgba(80,70,58,.16)':'rgba(240,232,214,.14)')
   for(let i=0;i<60000;i++){c.fillStyle=['#7d7466','#d6cfbf','#958a78','#5e564b'][Math.floor(rnd()*4)]+'88';c.fillRect(rnd()*s,rnd()*s,2+rnd()*2,2+rnd()*2)}
  }else if(type==='asphalt'){
   c.fillStyle='#3e3f42';c.fillRect(0,0,s,s)
   for(let i=0;i<160;i++)blot(rnd()*s,rnd()*s,10+rnd()*50,rnd()>.4?'rgba(20,20,22,.22)':'rgba(150,148,140,.12)')
   speckle(50000,'#ffffff16','#0000001c',3)
  }else{
   // Asphalt with worn wheel paths, pale concrete gutters and the centre
   // dashes. They run along the canvas y axis for north–south streets (u
   // across the road) and along x for east–west ones.
   c.fillStyle='#3e3f42';c.fillRect(0,0,s,s)
   speckle(40000,'#ffffff16','#0000001c',3)
   const along=type==='roadz'
   if(!along){c.translate(s,0);c.rotate(PI/2)}
   for(const lane of [.2,.34,.66,.8]){
    const x=lane*s+(rnd()-.5)*12
    const g=c.createLinearGradient(x-30,0,x+30,0)
    g.addColorStop(0,'rgba(20,20,22,0)');g.addColorStop(.5,'rgba(20,20,22,.2)');g.addColorStop(1,'rgba(20,20,22,0)')
    c.fillStyle=g;c.fillRect(x-30,0,60,s)
   }
   c.fillStyle='rgba(206,200,186,.6)'
   for(const edge of [0,s-40])c.fillRect(edge,0,40,s)
   c.fillStyle='rgba(240,236,222,.82)'
   for(let y=0;y<s;y+=96)c.fillRect(s/2-5,y,10,52)
   c.resetTransform()
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}

// A dry-brush field with distinct values for paint density, direction and bristles.
// Paint stays fixed on the canvas as the camera moves, like a print on paper.
function brushMap(){
 let state=38
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const paint=texture(1024,(ctx,s)=>{
   ctx.fillStyle='#888';ctx.fillRect(0,0,s,s)
   for(let i=0;i<19000;i++){
     const x=rand()*s,y=rand()*s,scale=i<5800?1:.46
     const angle=.43*sin(y*.021)+.56*sin(x*.016)-.6+(rand()-.5)*.8
     const width=scale*(4+rand()*12),length=width*(1.9+rand()*3.5)
     const red=rand()*255,green=rand()*255,blue=rand()*255
     const color=(alpha)=>'rgba('+red+','+green+','+blue+','+alpha+')'
     ctx.save();ctx.translate(x,y);ctx.rotate(angle)
     ctx.fillStyle=color(.37)
     ctx.beginPath();ctx.moveTo(-length*.5,0)
     ctx.lineTo(-length*.16,-width*.47);ctx.lineTo(length*.5,-width*.28)
     ctx.lineTo(length*.28,width*.46);ctx.lineTo(-length*.39,width*.38)
     ctx.fill()
     ctx.strokeStyle=color(.52);ctx.lineWidth=.85
     ctx.beginPath()
     for(let k=0;k<6;k++){
       const dy=(rand()-.5)*width
       ctx.moveTo(-length*rand()*.65,dy)
       ctx.lineTo(length*rand()*.7,dy-width*.12)
     }
     ctx.stroke();ctx.restore()
   }
 })
 paint.colorSpace=T.NoColorSpace
 paint.wrapS=paint.wrapT=T.RepeatWrapping
 return paint
}

// Towards the sun: azimuth 30° west of south, elevation 37°. hotel-lighting.js
// bakes the same direction for the Apple TV.
const SUN=new T.Vector3(-.40,.60,.69).normalize()
function noirRenderer(renderer,scene,camera){
 // The November sun at half past noon, 37° up in the south-south-west. Keep the
 // shadow projection independent of the viewer, so a detective's shadow stays
 // attached when orbiting. (The uniforms keep their old moon* names.)
 const moon=new T.OrthographicCamera(-17,17,13,-13,1,90)
 moon.position.copy(SUN).multiplyScalar(36);moon.lookAt(0,0,0);moon.updateMatrixWorld()
 const depth=new T.WebGLRenderTarget(3072,2304,{
    depthTexture:new T.DepthTexture(3072,2304,T.UnsignedIntType),
    minFilter:T.NearestFilter,magFilter:T.NearestFilter
 })
 const caster=new T.ShaderMaterial({
   colorWrite:false,side:T.DoubleSide,
   vertexShader:`
    varying vec3 p;
    void main(){
      p=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`
    varying vec3 p;
    void main(){
      // Let the light come through the glazing. Keep the mullions and curtains.
      gl_FragColor=vec4(1.);
    }`
 })
 const sunUniforms={
   moonDepth:{value:depth.depthTexture},
   moonMatrix:{value:new T.Matrix4().multiplyMatrices(moon.projectionMatrix,moon.matrixWorldInverse)},
   moonDir:{value:moon.position.clone().normalize()}
 }
 let changed=true
 const brushes=brushMap()
 const makeFrame=samples=>new T.WebGLRenderTarget(1,1,{
   samples,colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1)
 })
 const still=makeFrame(4),moving=makeFrame(0)
 const worldFromClip=new T.Matrix4()
 const selectedRoom=new T.Vector3()
 const quadScene=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const grade=new T.ShaderMaterial({
  uniforms:{
    image:{value:null},brush:{value:brushes},viewport:{value:new T.Vector2()},moving:{value:false},
    sceneDepth:{value:null},worldFromClip:{value:worldFromClip},selectedRoom:{value:selectedRoom},roomSize:{value:new T.Vector2(4,3.5)},fade:{value:1},punch:{value:1}
  },
  depthTest:false,depthWrite:false,
  vertexShader:`
    varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,
  fragmentShader:`
    varying vec2 coord;
    uniform sampler2D image,brush,sceneDepth;
    uniform mat4 worldFromClip;
    uniform vec3 selectedRoom;
    uniform vec2 roomSize;
    uniform float fade;
    // 1 over the whole plaza model, 0 over a close-up: the overview gets a
    // harder print, deeper blacks and a little more colour.
    uniform float punch;
    uniform vec2 viewport;
    uniform bool moving;
    float luma(vec3 x){return dot(x,vec3(.30,.59,.11));}
    // Flatten small gradients along the brush stroke without blurring silhouettes.
    vec3 stroke(vec2 p,vec2 a,vec2 b,vec3 center){
      vec3 sum=center;
      float weight=1.;
      float y=sqrt(luma(center));
      for(int i=0;i<10;i++){
        float f=float(i);
        vec2 shift=(mod(f,5.)-2.)*a+(i<5?-1.:1.)*b;
        vec3 sampleColor=texture2D(image,p+shift).rgb;
        float delta=abs(sqrt(luma(sampleColor))-y);
        float w=1.-smoothstep(.035,.21,delta);
        sum+=w*sampleColor;
        weight+=w;
      }
      return sum/weight;
    }
    void main(){
      vec2 uv=coord,px=1./viewport;
      vec2 canvas=uv*viewport;
      vec3 pigment=texture2D(brush,canvas/490.).rgb-.5;
      vec3 bristle=texture2D(brush,canvas.yx/181.).bgr-.5;
      vec2 p=uv+px*(pigment.rg*1.94+bristle.gb*.58);
      vec4 source=texture2D(image,p);
      if(source.a<.004){gl_FragColor=vec4(0.);return;}
      vec2 axis=normalize(vec2(1.,.51+pigment.z*2.9));
      vec2 a=axis*px*(1.+pigment.r),b=vec2(-axis.y,axis.x)*px*.89;
      vec3 paint=source.rgb;
      if(!moving)paint=mix(paint,stroke(p,a,b,paint),.83);
      vec3 nearGlow=texture2D(image,p+a*3.).rgb+texture2D(image,p-a*3.).rgb+
                    texture2D(image,p+b*3.).rgb+texture2D(image,p-b*3.).rgb;
      float edge=max(0.,sqrt(luma(nearGlow*.25))-sqrt(luma(paint)));
      float fleck=pigment.r*.32+pigment.b*.24+bristle.r*.17;
      float y=sqrt(max(0.,luma(paint)));
      y=clamp((y-.038)*1.15,0.,1.);
      y=mix(y,smoothstep(-.14,1.08,y),.65);
      y=mix(y,smoothstep(.1,.86,y),.85*punch);
      y*=1.+fleck*(1.25-y*1.06);
      y-=edge*.16;
      // Full colour, a little sun-faded: the graded value keeps the painted
      // print, the pigment's own hue rides on top of it. Cool shade, warm sun.
      vec3 pc=sqrt(max(paint,vec3(0.)));
      vec3 hue=pc-luma(pc);
      vec3 tint=mix(vec3(.93,.97,1.03),vec3(1.05,1.,.92),smoothstep(.2,.9,y));
      vec3 color=tint*y+hue*(.8+.12*punch)*(.55+.45*y);
      // Reconstruct the visible surface, so the colour wash stops at the walls
      // even when a neighbouring room is in front of the camera.
      if(selectedRoom.z>0.){
        float depth=texture2D(sceneDepth,p).r;
        vec4 world=worldFromClip*vec4(vec3(p,depth)*2.-1.,1.);
        vec3 pos=world.xyz/world.w;
        vec2 d=abs(pos.xz-selectedRoom.xy)-roomSize;
        float mask=(1.-smoothstep(-.12,.09,max(d.x,d.y)))*smoothstep(-.16,0.,pos.y);
        vec3 pigmentColor=sqrt(max(paint,vec3(0.)));
        vec3 chroma=pigmentColor-luma(pigmentColor);
        color+=chroma*selectedRoom.z*mask*.22;
      }
      color+=vec3(.013,.019,.027)+max(nearGlow*.25-.42,0.)*.095;
      color+=bristle.b*.027;
      gl_FragColor=vec4(clamp(color,0.,1.)*source.a,source.a)*fade;
    }`
 })
 quadScene.add(new T.Mesh(new T.PlaneGeometry(2,2),grade))
 return {
   sunUniforms,
   invalidate(){changed=true},
   fade(amount){grade.uniforms.fade.value=amount},
   contrast(amount){grade.uniforms.punch.value=amount},
   resize(){
     const size=renderer.getDrawingBufferSize(new T.Vector2())
     still.setSize(size.x,size.y)
     moving.setSize(innerWidth,innerHeight)
     grade.uniforms.viewport.value.set(innerWidth,innerHeight)
   },
   draw(inMotion,room,amount){
     if(changed){
       const hidden=[]
       scene.traverse(obj=>{
         if(obj.visible&&(obj.isSprite||obj.material?.transparent||obj.userData.glass)){
           obj.visible=false;hidden.push(obj)
         }
       })
       scene.overrideMaterial=caster
       renderer.setRenderTarget(depth)
       renderer.render(scene,moon)
       scene.overrideMaterial=null
       hidden.forEach(obj=>obj.visible=true)
       changed=false
     }
     const frame=inMotion?moving:still
     renderer.setRenderTarget(frame)
     renderer.render(scene,camera)
     grade.uniforms.image.value=frame.texture
     grade.uniforms.sceneDepth.value=frame.depthTexture
     worldFromClip.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
     if(models[room]>=0){selectedRoom.set(0,0,amount);grade.uniforms.roomSize.value.set(8.4,5.4)}
     else{
       const [x0,x1,z0,z1]=bays[Math.max(0,bayOf(room))]
       selectedRoom.set((x0+x1)/2,(z0+z1)/2,amount);grade.uniforms.roomSize.value.set((x1-x0)/2,(z1-z0)/2)
     }
     grade.uniforms.moving.value=inMotion
     renderer.setRenderTarget(null)
     renderer.render(quadScene,lens)
   }
 }
}

export function startScene(select){
 const host=document.querySelector('#stage'), labels=document.querySelector('#rooms')
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.1,180)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
 host.append(renderer.domElement)
 const noir=noirRenderer(renderer,scene,camera)
 const materials={snow:surface('snow'),grass:surface('grass'),asphalt:surface('asphalt'),gravel:surface('gravel'),roadz:surface('roadz'),roadx:surface('roadx')}
 const shadow=texture(128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#000f');g.addColorStop(.52,'#000b');g.addColorStop(1,'#0000')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const flare=texture(128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   for(const [a,b] of [[0,1],[.12,.52],[.35,.2],[.7,.05],[1,0]])g.addColorStop(a,'rgba(255,255,255,'+b+')')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const {roomAt,pickBoxes,halos,roomLight,detectives,city,sites}=buildHotel(scene,noir,materials,shadow,flare)
 const focusRing=new T.Mesh(new T.RingGeometry(.55,.604,48),new T.MeshBasicMaterial({color:0xffdd81,side:T.DoubleSide}))
 focusRing.rotation.x=-PI/2;scene.add(focusRing)
 let open=world.places.flatMap((p,i)=>p.start?[i]:[])
 const markers=world.places.map((place,i)=>{
   if(!cityAnchors[i]&&!siteAnchors[i])return null
   const el=document.createElement('button')
   el.innerHTML='<span>'+place.short+'</span>';el.className='marker';el.onclick=()=>select(i)
   el.onpointerenter=e=>{if(e.pointerType!=='touch')highlight(i)}
   el.onpointerleave=clearHover
   el.onfocus=()=>{if(el.matches(':focus-visible'))highlight(i)}
   el.onblur=clearHover
   labels.append(el)
   return el
 })
 const defaults={yaw:.31,pitch:.655,zoom:1,x:0,z:0}
 const goal={...defaults},view={...goal}
 let settling=false,dragging=false,px,py,moved=false,active=-1,previous=0,dirty=true
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
 const mouse=new T.Vector2(),ray=new T.Raycaster(),pointHit=new T.Vector3()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let hovered=-1,pointer=null,colourRoom=0,colour=0
 function highlight(index){
   if(active>=0)index=-1
   if(index===hovered)return
   hovered=index
   markers.forEach((m,i)=>m?.classList.toggle('hover',i===index))
   host.style.cursor=index>=0?'pointer':'grab'
   dirty=true
 }
 function clearHover(){pointer=null;highlight(-1)}
 function fadeRooms(dt){
   let changed=false
   if(active>=0)colourRoom=active
   const targetColour=active>=0?1:0
   if(colour!==targetColour){
     const delta=(colour-targetColour)*Math.exp(-dt*6.5)
     colour=reduced.matches||Math.abs(delta)<.008?targetColour:targetColour+delta
     dirty=true
   }
   for(let i=0;i<roomLight.length;i++){
     const goal=model>=0?0:i===bayOf(hovered)?1:i===bayOf(active)?Math.fround(.38):0
     if(roomLight[i]===goal)continue
     const delta=(roomLight[i]-goal)*Math.exp(-dt*(goal?15:11))
     roomLight[i]=reduced.matches||Math.abs(delta)<.012?goal:goal+delta
     changed=true
   }
   if(changed){
     for(const [sprite,opacity,i] of halos){
       sprite.material.opacity=opacity*(1+.55*roomLight[i])
     }
     dirty=true
   }
 }
 function hit(e){
   if(swap)return -1
   mouse.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1)
   ray.setFromCamera(mouse,camera)
   if(model>=0)return open.includes(model)&&ray.ray.intersectsBox(sites[model].bounds)?model:-1
   let nearest=Infinity,index=-1
   for(const box of pickBoxes){
     if(!ray.ray.intersectBox(box,pointHit))continue
     const distance=pointHit.distanceToSquared(ray.ray.origin)
     if(distance>=nearest)continue
     nearest=distance
     // The nearest open place in the bay that was hit.
     const bay=roomAt(pointHit.x,pointHit.z),at=pointHit.clone()
     index=-1;let best=Infinity
     for(const i of open){
       if(bayOf(i)!==bay)continue
       const d=(spots[i][0]-at.x)**2+(spots[i][2]-at.z)**2
       if(d<best){best=d;index=i}
     }
   }
   return index
 }
 function track(e){
   if(e.pointerType==='touch'||active>=0)return
   pointer=e
   highlight(hit(e))
 }
 host.onpointerenter=track
 host.onpointerdown=e=>{host.setPointerCapture(e.pointerId);dragging=true;moved=false;px=e.clientX;py=e.clientY}
 host.onpointermove=e=>{
   if(!dragging)return track(e)
   if(!moved&&Math.hypot(e.clientX-px,e.clientY-py)<4)return
   if(!moved)clearHover()
   moved=true;goal.yaw-=(e.clientX-px)*.006
   goal.pitch=clamp(goal.pitch+(e.clientY-py)*.004,.34,1.33)
   px=e.clientX;py=e.clientY
 }
 host.onpointerleave=clearHover
 host.onpointerup=e=>{
   dragging=false
   if(moved)return track(e)
   const i=hit(e)
   if(i>=0)select(i)
 }
 host.onpointercancel=()=>{dragging=false;clearHover()}
 addEventListener('blur',clearHover)
 function zoom(factor){goal.zoom=clamp(goal.zoom*factor,.74,2.4)}
 host.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001))}
 // Which miniature is on the table: -1 the city, else a place index.
 let model=-1,home=-1,last=null
 const framing=m=>m<0?{...defaults}:{yaw:.31,pitch:.62,zoom:1.42,x:0,z:0}
 // Changing place: the miniature on the table sinks into the dark, the next
 // one rises onto the plinth while the camera glides in, and only then are
 // the detectives set down on it.
 const groupOf=m=>m<0?city:sites[m]?.group
 let swap=null
 function settle(m){
   city.visible=m<0;city.position.y=0
   sites.forEach((site,i)=>{if(site){site.group.visible=i===m;site.group.position.y=0}})
   noir.fade(1)
 }
 function show(m){
   if(m===model)return
   const from=swap?(swap.t<swap.out?swap.from:swap.to):model
   model=m
   if(reduced.matches||!groupOf(from)||!groupOf(m)){
     swap=null;settle(m)
     if(last)pawns(last)
   }else{
     settle(from)
     swap={from,to:m,t:0,out:.34,in:.7,landed:false}
     detectives.forEach(d=>d.visible=false);focusRing.visible=false
   }
   noir.invalidate();dirty=true
 }
 function transition(dt){
   if(!swap)return false
   swap.t+=dt
   const a=groupOf(swap.from),b=groupOf(swap.to),drop=1.8
   if(swap.t<swap.out){
     const k=swap.t/swap.out
     a.position.y=-drop*k*k
     noir.fade(1-k*k)
   }else{
     if(!swap.landed){
       swap.landed=true
       a.visible=false;a.position.y=0;b.visible=true
       // Start the glide a little further out and higher, on the new plinth.
       Object.assign(view,goal,{zoom:goal.zoom*.8,pitch:Math.min(1.33,goal.pitch+.1)})
     }
     const k=Math.min(1,(swap.t-swap.out)/swap.in),e=1-(1-k)**3
     b.position.y=-drop*(1-e)
     noir.fade(e)
     if(k>=1){b.position.y=0;swap=null;noir.fade(1);if(last)pawns(last)}
   }
   noir.invalidate()
   return true
 }
 function reset(m=home){show(m);Object.assign(goal,framing(m));active=-1;dirty=true}
 function pawns(state){
   focusRing.visible=false
   detectives.forEach((pawn,i)=>{
    const p=state.players[i]
    const at=!p||p.failed?null:model<0?citySpots[p.room]:p.room===model?closeups[p.room]:null
    pawn.visible=!!at
    if(!pawn.visible)return
    const [x,y,z,axis]=at
    const here=state.players.filter(q=>q.room===p.room&&!q.failed)
    const offset=(here.indexOf(p)-(here.length-1)/2)*.78
    pawn.position.set(x+(axis==='x'?offset:0),y,z+(axis==='z'?offset:0))
    pawn.rotation.y=.62
    if(p.id===state.id){focusRing.position.copy(pawn.position);focusRing.position.y+=.045;focusRing.visible=!p.failed}
   })
 }
 function resize(){
   renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(5100000/(innerWidth*innerHeight))))
   renderer.setSize(innerWidth,innerHeight)
   noir.resize()
   camera.aspect=innerWidth/innerHeight
   camera.updateProjectionMatrix();dirty=true
 }
 addEventListener('resize',resize);resize()
 function frame(time){
   requestAnimationFrame(frame)
   const dt=Math.min(.09,(time-previous)*.001)
   previous=time
   for(const k in view){
    if(Math.abs(view[k]-goal[k])>.0001){
     view[k]+=(goal[k]-view[k])*(1-Math.exp(-dt*8));dirty=true
    }
   }
   const swapping=transition(dt)
   const moving=swapping||Object.keys(view).some(k=>Math.abs(view[k]-goal[k])>.002)
   fadeRooms(dt)
   if(!dirty&&!settling)return
   const cameraChanged=moving||settling
   settling=moving
   dirty=false
   const {x,z,yaw,pitch}=view
   const focus=new T.Vector3(x,1.25,z)
   const wide=camera.aspect>1.15
   const dist=Math.max(42,56/camera.aspect)/view.zoom
   camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(dist).add(focus)
   camera.lookAt(focus)
   camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*(wide?.044:.027),innerWidth,innerHeight)
   camera.updateMatrixWorld()
   if(cameraChanged&&pointer&&!dragging)highlight(hit(pointer))
   markers.forEach((m,i)=>{
    if(!m)return
    const anchor=model<0?cityAnchors[i]:i===model?siteAnchors[i]:null
    if(!anchor){m.hidden=true;return}
    const point=new T.Vector3(...anchor).project(camera)
    m.style.left=(point.x+1)*50+'%';m.style.top=(1-point.y)*50+'%'
    m.hidden=!open.includes(i)||active>=0||!!swap||point.y<-.63||point.y>.79
   })
   noir.contrast(city.visible?1:0)
   noir.draw(moving,colourRoom,colour)
 }
 requestAnimationFrame(frame)
 return {reset,zoom,models,distant,focus(i){
   clearHover()
   if(!spots[i])return
   const wide=innerWidth>700
   show(models[i])
   if(models[i]>=0)Object.assign(goal,{zoom:wide?1.3:1.62,x:wide?3.6:0,z:wide?0:1.5,yaw:.29,pitch:.6})
   else{
     const [x,,z]=citySpots[i]
     Object.assign(goal,{zoom:wide?1.82:2.26,x:x+(wide?3.2:0),z:z+(wide?0:1.25),yaw:.29,pitch:.65})
   }
   active=i;dirty=true
 },update(state){
   noir.invalidate()
   open=state.unlocked||open
   markers.forEach((m,i)=>m?.classList.toggle('visited',!!state.searched?.includes(i)))
   last=state
   // Home is where you stand; on the shared screen, where the player on turn stands.
   const me=state.players.find(p=>p.id===state.id)??state.players.find(p=>p.id===state.turn)
   const next=me&&distant[me.room]&&models[me.room]>=0?me.room:-1
   if(next!==home){home=next;if(active<0){show(home);Object.assign(goal,framing(home))}}
   if(!swap)pawns(state)
   dirty=true
 }}
}

// Geometry is shared by the WebGL renderer and the offline SceneKit exporter.
// Dealey Plaza, Dallas, Friday 22 November 1963, 12:30 PM. North is the back
// of the board (−z), east is to the right (+x). The six bays are in `bays`:
// 0 railroad yard, 1 grassy knoll, 2 Book Depository, 3 Triple Underpass,
// 4 Elm Street, 5 Dal-Tex.
export function buildHotel(scene,noir={sunUniforms:{}},materials={},shadow=null,flare=null){
 seed=1963
 const groups=new Map(),lights=[],halos=[],pickBoxes=[]
 const roomLight=new Float32Array(6)
 const roomAt=bayAt
 const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,12,10)
 const shapes=new Map()
 const city=new T.Group();scene.add(city)
 let origin=new T.Matrix4(),target=city
 // Build fn() turned by angle about y at (x,y,z), optionally scaled by s.
 function place(x,y,z,angle,fn,s=1){
   const old=origin
   origin=old.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x,y,z))
   if(s!==1)origin.multiply(new T.Matrix4().makeScale(s,s,s))
   fn()
   origin=old
 }
 function shape(geo,x,y,z,w,h,d,color,mat='',ay=0,az=0,ax=0){
   const key=mat
   if(!groups.has(key))groups.set(key,{pos:[],norm:[],col:[],uv:[],index:[],boxes:[]})
   const batch=groups.get(key)
   const matrix=origin.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(ax,ay,az,'YXZ')).scale(new T.Vector3(w,h,d)).setPosition(x,y,z))
   const nm=new T.Matrix3().getNormalMatrix(matrix)
   const {position,normal,uv}=geo.attributes, offset=batch.pos.length/3,vec=new T.Vector3()
   if(geo===cube)batch.boxes.push(offset)
   const tint=new T.Color(color)
   const bounds=target===city&&mat!=='shade'?new T.Box3():null
   for(let i=0;i<position.count;i++){
     vec.fromBufferAttribute(position,i).applyMatrix4(matrix)
     bounds?.expandByPoint(vec)
     batch.pos.push(vec.x,vec.y,vec.z)
     vec.fromBufferAttribute(normal,i).applyNormalMatrix(nm)
     batch.norm.push(vec.x,vec.y,vec.z)
     const value=geo.attributes.tone?.getX(i)??1
     batch.col.push(tint.r*value,tint.g*value,tint.b*value);batch.uv.push(uv.getX(i),uv.getY(i))
   }
   if(bounds&&bounds.max.y>=0)pickBoxes.push(bounds)
   if(geo.index)for(const i of geo.index.array)batch.index.push(offset+i)
   else for(let i=0;i<position.count;i++)batch.index.push(offset+i)
 }
 const box=(...args)=>shape(cube,...args)
 function cyl(x,y,z,r,h,c,top=1,mat='',sides=20,tilt=0){
   const key=top+'-'+sides
   if(!shapes.has(key))shapes.set(key,new T.CylinderGeometry(top,1,1,sides))
   shape(shapes.get(key),x,y,z,r,h,r,c,mat,0,tilt)
 }
 const orb=(x,y,z,r,c,mat='',h=r,d=r)=>shape(round,x,y,z,r,h,d,c,mat)
 const plane=new T.PlaneGeometry()
 const shade=(x,z,w,d,y=.026)=>shape(plane,x,y,z,w,d,1,0xffffff,'shade',0,0,-PI/2)
 function glow(x,y,z,size,color=0xff9a36,opacity=.55){
   const sp=new T.Sprite(new T.SpriteMaterial({map:flare,blending:T.AdditiveBlending,transparent:true,opacity,depthWrite:false,color}))
   sp.position.set(x,y,z).applyMatrix4(origin);sp.scale.setScalar(size*new T.Vector3().setFromMatrixScale(origin).x)
   halos.push([sp,opacity,roomAt(sp.position.x,sp.position.z)]);target.add(sp)
 }
 function light(x,y,z,power,color=0xffad59){
   const pos=new T.Vector3(x,y,z).applyMatrix4(origin)
   lights.push([pos,new T.Color(color).multiplyScalar(power)])
 }
 function finish(list=lights){
   if(!list.length)list=[[new T.Vector3(0,-50,0),new T.Color(0)]]
   const rects=bays.map(([x0,x1,z0,z1])=>new T.Vector4(x0,z0,x1,z1))
   for(const [key,b] of groups){
     const geo=new T.BufferGeometry()
     for(const [name,arr] of [['position',b.pos],['normal',b.norm],['color',b.col],['uv',b.uv]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,name==='uv'?2:3))
     geo.setIndex(b.index)
     let mat
     if(key==='lit'||key==='shade'){
       mat=new T.MeshBasicMaterial({vertexColors:true,...(key==='shade'?{map:shadow,transparent:true,depthWrite:false,opacity:.42}:{})})
     }else{
       mat=new T.ShaderMaterial({
         vertexColors:true,
         uniforms:{...noir.sunUniforms,roomLight:{value:roomLight},bayRects:{value:rects},lp:{value:list.map(l=>l[0])},lc:{value:list.map(l=>l[1])},tex:{value:materials[key]||null}},
         vertexShader:`
           varying vec3 vPos,vN,vCol;
           varying vec2 vUv;
           void main(){
             vPos=(modelMatrix*vec4(position,1.)).xyz;
             vN=mat3(modelMatrix)*normal;
             vUv=uv; vCol=color;
             gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
           }`,
         fragmentShader:`
           varying vec3 vPos,vN,vCol;
           varying vec2 vUv;
           uniform vec3 lp[${list.length}],lc[${list.length}];
           uniform sampler2D tex;
           uniform sampler2D moonDepth;
           uniform mat4 moonMatrix;
           uniform vec3 moonDir;
           uniform float roomLight[6];
           uniform vec4 bayRects[6];
           float moonlight(vec3 p,vec3 n){
             vec3 uvw=(moonMatrix*vec4(p+n*.018,1.)).xyz*.5+.5;
             float d=uvw.z-.00032;
             float amount=0.;
             for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
               vec2 shift=vec2(float(i),float(j))*vec2(.00042,.00056);
               amount+=step(d,texture2D(moonDepth,uvw.xy+shift).r);
             }
             return amount/9.;
           }

           void main(){
             vec3 n=normalize(vN), v=normalize(cameraPosition-vPos);
             vec3 base=vCol${materials[key]?'*texture2D(tex,'+(WORLD_UV.includes(key)?'vPos.xz/6.':'vUv')+').rgb':''};
             // moonDir and moonDepth carry the sun.
             float sun=moonlight(vPos,n);
             float incidence=max(dot(n,moonDir),0.);
             // Cool sky from above, warm bounce off the sunlit pavement below.
             vec3 diffuse=mix(vec3(.2,.18,.155),vec3(.24,.29,.37),.5+.5*n.y);
             diffuse*=.9+.1*max(dot(n,normalize(vec3(.5,.3,-.8))),0.);
             vec3 spec=vec3(0.);
             for(int i=0;i<${list.length};i++){
               vec3 delta=lp[i]-vPos;
               float dist=dot(delta,delta);
               if(dist<33.){
                 vec3 dir=normalize(delta);
                 vec3 flux=lc[i]*pow(1.-dist/33.,2.)/(.55+dist);
                 diffuse+=flux*(.13+.87*max(dot(n,dir),0.));
                 spec+=flux*pow(max(dot(n,normalize(dir+v)),0.),32.);
               }
             }
             diffuse+=sun*incidence*vec3(2.9,2.55,2.0);
             vec3 col=base*diffuse+spec*(.055+base*.32);
             col+=sun*.22*vec3(1.,.94,.82)*pow(max(dot(n,normalize(moonDir+v)),0.),36.)*(.15+base);
             // A soft overhead pool of light in a highlighted bay.
             int bay=-1;
             for(int i=0;i<6;i++){
               vec4 r=bayRects[i];
               if(bay<0&&vPos.x>=r.x&&vPos.x<=r.z&&vPos.z>=r.y&&vPos.z<=r.w)bay=i;
             }
             float amount=bay<0?0.:roomLight[bay];
             if(amount>0. && vPos.y>=-.01){
               vec4 r=bayRects[bay];
               vec2 center=(r.xy+r.zw)*.5,size=(r.zw-r.xy)*.5;
               vec2 local=vPos.xz-center;
               float falloff=1.-smoothstep(.66,1.04,max(abs(local.x)/size.x,abs(local.y)/size.y));
               vec3 lightDir=normalize(vec3(-local.x,4.6-vPos.y,-local.y+.35));
               float bounce=.22+.78*max(0.,dot(n,lightDir));
               vec3 fill=(sqrt(base)*.78+.038)*bounce*vec3(1.,.8,.55);
               col+=amount*falloff*(col*.45+fill*.55);
             }
             gl_FragColor=vec4(col/(1.+col*.59),1.);
             #include <colorspace_fragment>
           }`
       })
     }
     const mesh=new T.Mesh(geo,mat)
     mesh.userData.boxes=b.boxes
     mesh.userData.surface=key
     mesh.userData.glass=key==='lit'
     target.add(mesh)
   }
   groups.clear()
 }

 // Palette: Dallas brick, concrete and dry lawns under a clear November sky.
 const ink=0x14151b, slate=0x3d424a, copper=0x4d7a69, iron=0x1b1d22
 const plaster=[0xc9b89a,0xa89880,0x8c7a66,0xd6c8a8,0x7c7266,0xb39f80]
 const stone=0x5a5d62, snow=0xd8d2c4, sodium=0xffb15a, warm=0xffd99a, coldglass=0x2a3540
 const brick=0x8f4630, concrete=0xd8d2c4, chrome=0xc9cdd0, leaf=0x3d4a2c, kerbC=0xbdb8ac
 const TOP=.7  // the railroad yard and the parking lot, level with the top of the knoll

 // The plaza stands on a cut through the ground, like a museum model:
 // Texas clay over limestone, on a dark plinth.
 function plinth(W,D){
 box(0,-1.35,0,W,1.5,D,0x2b2520)
 for(let i=0;i<4;i++)place(0,0,0,i*PI/2,()=>{
   const w=i%2?D:W,z=i%2?W/2:D/2
   for(const [y0,h0] of [[-.95,.32],[-1.42,.5],[-1.86,.36]]){
     let x=-w/2
     while(x<w/2-.05){
       const len=Math.min(w/2-x,.55+rnd()*.9),h=h0*(.75+rnd()*.25)
       const c=[0x4a4c50,0x56575a,0x3c3f44,0x5e5a55,0x45403b][Math.floor(rnd()*5)]
       box(x+len/2,y0+(rnd()-.5)*.06,z+.02+rnd()*.05,len-.05,h,.1,c)
       x+=len
     }
   }
 })
 box(0,-2.32,0,W+.8,.42,D+.8,0x111419)
 box(0,-2.1,0,W+.86,.04,D+.86,brass)
 for(const [y,h,extra,c] of [[-.68,.43,.42,ink],[-.44,.05,.6,0x8c8f93],[-.32,.19,.52,slate],[-.22,.06,.68,0xc9ccd0],[-.13,.14,.56,ink]])box(0,y,0,W+extra,h,D+extra,c)
 }
 plinth(24,14)
 let kit

 // ---------- The kit: street furniture, also used by the close-ups (sites-*.js) ----------
 const slab=(x0,x1,z0,z1,y,mat,c=0xffffff,t=.09)=>box((x0+x1)/2,y-t/2,(z0+z1)/2,x1-x0,t,z1-z0,c,mat)
 // A low clipped hedge on a concrete kerb (the name is from the snowbanks it replaced).
 function bank(x,z,w,d,h=.16){
   box(x,.04,z,w+.06,.08,d+.06,kerbC)
   box(x,.08+h*.4,z,w,h*.8,d,leaf)
   orb(x,.08+h*.8,z,w/2,0x4a5836,'',h*.3,d/2)
 }
 function windowGrid(x,y,z,angle,cols,rows,w,h,gapX,gapY,lit=.34){
   place(x,y,z,angle,()=>{
     for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
       const cx=(i-(cols-1)/2)*gapX,cy=j*gapY
       // Daylight: the panes reflect the sky, some brighter than others.
       const on=rnd()<lit*.6
       box(cx,cy,.02,w,h,.04,on?[0x6f7b86,0x5d6873,0x8a949c][Math.floor(rnd()*3)]:coldglass,'lit')
       box(cx,cy-h/2-.03,.05,w+.1,.05,.08,0xcbc2b0)
       box(cx,cy,.05,.035,h,.05,ink)
     }
   })
 }
 function facadeBlock(x0,x1,z0,z1,h,c,cap=0x6b6862){
   const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2
   box(x,h/2,z,w,h,d,c)
   box(x,h+.035,z,w+.06,.07,d+.06,cap)
   box(x,h-.14,z,w+.1,.08,d+.1,0xd2c6b0)
   box(x,.12,z,w+.04,.24,d+.04,0x5a554c)
 }
 // A cast-iron lamp post, switched off in daylight.
 function streetLamp(x,z,y=0,arm=0,reach=.55){
   cyl(x,y+.05,z,.09,.1,iron,1,'',10)
   cyl(x,y+1.1,z,.032,2.2,iron,1,'',8)
   const dx=sin(arm)*reach,dz=cos(arm)*reach
   box(x+dx/2,y+2.18,z+dz/2,.03,.03,reach,iron,'',arm)
   cyl(x+dx,y+2.1,z+dz,.13,.12,iron,.4,'',10)
   orb(x+dx,y+2.02,z+dz,.08,0xd4d0c4,'',.05)
 }
 // A deciduous street tree in thin autumn leaf.
 function tree(x,z,y=0,s=1){
   shade(x,z,1.1*s,1.1*s,y+.03)
   cyl(x,y+.55*s,z,.07*s,1.1*s,0x3a2f26,.7,'',8)
   for(let j=0;j<7;j++){
     const a=j*2.39,lean=.55+rnd()*.35,l=(.55+rnd()*.4)*s
     place(x,y+(.8+rnd()*.5)*s,z,a,()=>{
       box(0,l*.5*cos(lean),l*.5*sin(lean),.03*s,l,.03*s,0x3a2f26,'',0,0,lean)
       orb(0,l*.9*cos(lean),l*.9*sin(lean),.21*s,[0x626437,0x76703c,0x535c33][j%3],'',.15*s,.21*s)
     })
   }
 }
 // A Texas live oak: a short trunk under a broad, dark, evergreen crown.
 function oak(x,z,y=0,s=1){
   shade(x,z,2.1*s,1.9*s,y+.03)
   cyl(x,y+.3*s,z,.1*s,.6*s,0x2f2720,.7,'',8)
   for(let j=0;j<3;j++)place(x,y+.5*s,z,j*2.1+.4,()=>box(0,.12*s,.22*s,.06*s,.5*s,.06*s,0x2f2720,'',0,0,.9))
   for(let j=0;j<12;j++){
     const a=j*2.39+rnd(),r=(j?.3+rnd()*.5:0)*s
     orb(x+sin(a)*r,y+(.8+rnd()*.25-r*.3)*s,z+cos(a)*r,(.34+rnd()*.14)*s,[leaf,0x4a5733,0x34402a][j%3],'',(.25+rnd()*.08)*s)
   }
 }
 function railing(x0,z0,x1,z1,y0=0,y1=y0,h=.55,c=iron){
   const n=Math.max(2,Math.round(Math.hypot(x1-x0,z1-z0)/.42))
   for(let i=0;i<=n;i++){
     const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,y=y0+(y1-y0)*t
     cyl(x,y+h/2,z,.018,h,c,1,'',6)
   }
   const len=Math.hypot(x1-x0,z1-z0,y1-y0),angle=Math.atan2(x1-x0,z1-z0)
   const pitch=Math.atan2(y1-y0,Math.hypot(x1-x0,z1-z0))
   box((x0+x1)/2,(y0+y1)/2+h,(z0+z1)/2,.035,.035,len,c,'',angle,0,-pitch)
 }
 // A long, low 1960s American sedan, front to +z: chrome bumpers and side
 // spears, tail fins, a flat roof over a wrap-round glasshouse.
 function car(x,z,angle,c,taxi=false){
   place(x,0,z,angle,()=>{
     shade(0,0,1.3,2.9)
     box(0,.27,0,.9,.24,2.38,c)
     box(0,.43,.66,.88,.08,.98,c)
     box(0,.43,-.86,.88,.08,.62,c)
     box(0,.55,-.16,.8,.2,1.04,0x26313b,'lit')
     box(0,.665,-.2,.82,.035,.9,c)
     for(const a of [-1,1]){
       box(a*.39,.55,-.64,.05,.2,.08,c)
       box(a*.452,.31,0,.012,.025,2.3,chrome)
       box(a*.38,.47,-1.0,.1,.08,.4,c)
       orb(a*.3,.31,1.2,.07,0xf0ece0,'',.06,.02)
       box(a*.37,.36,-1.19,.09,.1,.03,0xa8281f,'lit')
     }
     box(0,.28,1.195,.78,.12,.02,0x8f9499)
     for(const b of [1.22,-1.22])box(0,.19,b,.96,.08,.08,chrome)
     for(const a of [-1,1])for(const b of [.78,-.74]){
       cyl(a*.43,.14,b,.14,.1,ink,1,'',12,PI/2)
       cyl(a*.485,.14,b,.07,.012,chrome,1,'',10,PI/2)
     }
     if(taxi)box(0,.72,-.2,.3,.09,.14,0xffd36b,'lit')
   })
 }
 // A police car's single red roof lamp.
 function beacon(x,y,z){
   cyl(x,y-.03,z,.05,.03,chrome,1,'',10)
   orb(x,y+.03,z,.06,0xd8352a,'lit',.07)
   glow(x,y+.05,z,1.1,0xff3b2a,.4)
   light(x,y+.2,z,1.2,0xff4a36)
 }
 // A 1963 Dallas police car: black with white doors and roof, one red lamp.
 function police(x,z,a){
   car(x,z,a,0x141518)
   place(x,0,z,a,()=>{
     for(const s of [-1,1])box(s*.453,.3,.12,.012,.2,.62,0xe8e6e0)
     box(0,.686,-.2,.8,.012,.86,0xe8e6e0)
     beacon(0,.75,-.2)
   })
 }
 // A Dallas police Harley with its rider, front to +z.
 function motorcycle(x,z,angle,{rider=true,c=0x1d1e22}={}){
   place(x,0,z,angle,()=>{
     shade(0,0,.55,1.3)
     for(const b of [.43,-.43])cyl(0,.16,b,.16,.07,ink,1,'',12,PI/2)
     box(0,.32,0,.13,.14,.72,c)
     box(0,.32,-.34,.44,.2,.26,0xe4e2dc)
     box(0,.5,.38,.56,.025,.025,chrome)
     box(0,.56,.44,.36,.2,.02,0xb5c4cc,'lit',0,0,-.3)
     orb(0,.33,.55,.06,0xf0ece0,'',.06,.03)
     orb(0,.48,.5,.035,0xd8352a,'lit')
     if(rider){
       for(const s of [-1,1])box(s*.12,.38,.06,.08,.08,.34,0x1f2430)
       cyl(0,.66,-.04,.15,.4,0x2e3442,.75,'',10)
       for(const s of [-1,1])box(s*.17,.64,.18,.06,.06,.36,0x2e3442,'',0,0,-.5)
       orb(0,.94,-.03,.09,0xc29a7c)
       orb(0,.99,-.03,.1,0xefede6,'',.08)
     }
   })
 }
 // People seated in an open car: [x,z,coat,hat,skin] in car coordinates;
 // hat 1 is a fedora, 2 a pillbox.
 function riders(list,y){
   for(const [x,z,coat,hat,skin=0xc29a7c] of list){
     cyl(x,y+.14,z,.13,.3,coat,.75,'',10)
     orb(x,y+.37,z,.08,skin)
     if(hat===1){cyl(x,y+.44,z,.065,.06,0x18181c,1,'',10);cyl(x,y+.42,z,.11,.012,0x18181c,1,'',12)}
     if(hat===2)cyl(x,y+.44,z,.07,.05,coat,1,'',12)
   }
 }
 // The presidential 1961 Lincoln Continental, SS-100-X: open, midnight blue,
 // two flags on the front fenders and the steel bar over the rear seat.
 // With flags:false and boards:true it stands in for the Secret Service
 // follow-up car, agents riding on the running boards.
 function limousine(x,z,angle,{c=0x17213b,flags=true,boards=false,people=null}={}){
   place(x,0,z,angle,()=>{
     shade(0,0,1.15,3.3)
     box(0,.27,0,.92,.24,3.1,c)
     box(0,.43,1.08,.9,.08,.94,c)
     box(0,.43,-1.3,.9,.08,.5,c)
     for(const a of [-1,1])box(a*.43,.45,-.15,.06,.1,1.85,c)
     box(0,.4,-.15,.8,.02,1.85,0x2c2420)
     for(const [zz,w] of [[.42,.8],[-.3,.7],[-.86,.8]]){box(0,.45,zz,w,.08,.26,0x3a2c26);box(0,.58,zz-.15,w,.2,.05,0x3a2c26)}
     box(0,.62,.62,.84,.26,.03,0x9fb0bc,'lit',0,0,-.4)
     for(const a of [-1,1])box(a*.43,.64,-.55,.03,.38,.03,chrome)
     box(0,.83,-.55,.89,.03,.04,chrome)
     box(0,.28,1.56,.8,.12,.02,0x9aa0a5)
     for(const b of [1.6,-1.6])box(0,.19,b,.96,.08,.08,chrome)
     for(const a of [-1,1])for(const b of [1.0,-1.0]){
       cyl(a*.43,.14,b,.14,.1,ink,1,'',12,PI/2)
       cyl(a*.485,.14,b,.07,.012,chrome,1,'',10,PI/2)
     }
     for(const a of [-1,1])box(a*.37,.36,-1.55,.09,.1,.03,0xa8281f,'lit')
     if(flags)for(const a of [-1,1]){
       cyl(a*.37,.6,1.42,.008,.32,chrome,1,'',4)
       box(a*.37+a*.07,.71,1.42,.14,.09,.01,a<0?0xb04a44:0x27386e)
       box(a*.37+a*.04,.725,1.425,.06,.05,.012,a<0?0x27386e:0xd8d2c0)
     }
     riders(people||(boards?
       [[.2,.42,0x24262b,1],[-.2,.42,0x24262b,1],[.2,-.3,0x2b2d33,1],[-.2,-.3,0x2b2d33,1],[.22,-.86,0x30333a,1],[-.22,-.86,0x30333a,1]]:
       [[.2,.42,0x24262b,1],[-.2,.42,0x24262b,1],[.18,-.3,0xc78d9a,0],[-.18,-.3,0x3a3a40,0],[.22,-.86,0xd98aa6,2],[-.22,-.86,0x2f3440,0]]),.48)
     if(boards)for(const a of [-1,1])for(const b of [.3,-.45]){
       box(a*.5,.16,b,.12,.03,.34,chrome)
       figure(a*.52,b,{y:.17,coat:0x2a2c31,a:a*.2,s:.9})
     }
   })
 }
 // A bystander, about two thirds of a pawn at s=1, facing +z. pose: 'point'
 // (right arm out), 'camera' (both hands at the face), 'umbrella', 'wave',
 // 'sit' (on a ledge .4·s high above y), 'sitpoint' (sitting, pointing up),
 // 'lie' (face down, head to +z).
 // dress: a skirt instead of trousers.
 function figure(x,z,{coat=0x24262b,hat=true,y=0,a=0,skin=0xc29a7c,s=1,dress=false,legs=0x15161a,pose='',hair=0x2b211b}={}){
   place(x,y,z,a,()=>{
     if(pose==='lie'){
       shade(0,0,.7,1.4,.03)
       box(0,.1,-.05,.34,.16,.64,coat)
       for(const u of [-.08,.08])box(u,.06,-.62,.1,.1,.52,dress?skin:legs)
       for(const u of [-1,1])box(u*.24,.08,.36,.09,.08,.4,coat,'',u*.4)
       orb(0,.13,.42,.1,hat?0x18181c:hair)
       return
     }
     shade(0,0,.62,.62,.03)
     if(pose==='sit'||pose==='sitpoint')for(const u of [-.07,.07]){box(u,.42,.16,.09,.09,.34,dress?coat:legs);box(u,.2,.31,.09,.42,.09,dress?skin:legs)}
     else if(dress){
       cyl(0,.29,0,.21,.3,coat,.62,'',10)
       for(const u of [-.06,.06])box(u,.08,0,.06,.16,.07,skin)
     }else for(const u of [-.07,.07])box(u,.2,0,.09,.4,.11,legs)
     cyl(0,.64,0,.19,.52,coat,.72,'',10)
     const arm=(u,dx,dy,dz)=>{
       const l=.42,n=Math.hypot(dx,dy,dz);dx/=n;dy/=n;dz/=n
       box(u*.2+dx*l/2,.84+dy*l/2,dz*l/2,.08,l,.1,coat,'',0,-Math.asin(dx),Math.atan2(dz,dy))
     }
     // The right hand is at −x when facing +z.
     if(pose==='camera'){
       for(const u of [-1,1])arm(u,-u*.5,.35,.8)
       box(0,.95,.19,.16,.12,.1,ink)
     }else if(pose==='point'){arm(-1,-.25,.45,.86);arm(1,.12,-1,0)}
     else if(pose==='sitpoint'){arm(-1,-.15,.8,.6);arm(1,.12,-1,0)}
     else if(pose==='wave'){arm(-1,-.35,1,.1);arm(1,.12,-1,0)}
     else if(pose==='umbrella'){
       arm(-1,.2,.75,.35);arm(1,.12,-1,0)
       cyl(-.12,1.2,.14,.012,.62,ink,1,'',6)
       cyl(-.12,1.52,.14,.46,.22,0x101113,0,'',12)
     }else for(const u of [-1,1])arm(u,u*.12,-1,0)
     orb(0,.98,0,.1,skin)
     if(hat){cyl(0,1.07,0,.09,.09,0x18181c,1,'',10);cyl(0,1.03,0,.16,.015,0x18181c,1,'',12)}
     else orb(0,1.03,-.02,.105,hair,'',.07)
   },s)
 }
 // A wooden stockade fence, h high, from (x0,z0) to (x1,z1) standing at y.
 function fence(x0,z0,x1,z1,y=0,h=.42){
   const len=Math.hypot(x1-x0,z1-z0),n=Math.round(len/.1)
   place((x0+x1)/2,y,(z0+z1)/2,Math.atan2(x1-x0,z1-z0),()=>{
     box(0,h/2,0,.04,h,len,0x86714f)
     for(let i=0;i<=n;i++){
       const t=-len/2+i*len/n,tall=i%2?0:.03
       for(const u of [-.024,.024])box(u,(h+tall)/2,t,.012,h+tall,.03,i%3?0x9a8462:0x6c5a40)
     }
     for(let t=-len/2;t<=len/2+.01;t+=1.2)box(-.05,h/2,t,.06,h+.04,.06,0x4f4030)
     for(const v of [.25,.75])box(-.05,h*v,0,.03,.05,len,0x5e4c38)
   })
 }
 // A railroad track along a polyline of [x,z] points at height y.
 function track(points,y=0){
   for(let i=0;i<points.length-1;i++){
     const [x0,z0]=points[i],[x1,z1]=points[i+1],len=Math.hypot(x1-x0,z1-z0)
     place((x0+x1)/2,y,(z0+z1)/2,Math.atan2(x1-x0,z1-z0),()=>{
       box(0,.015,0,.5,.03,len+.03,0x8a8275)
       for(let t=-len/2+.1;t<len/2;t+=.2)box(0,.042,t,.36,.024,.07,0x4b3b2d)
       for(const u of [-.1,.1])box(u,.066,0,.025,.028,len+.02,0x55585d)
     })
   }
 }
 // Points along a quadratic curve from p0 to p2, bent towards p1.
 function bend(p0,p1,p2,n=8){
   return Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return [u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]]})
 }
 // A smooth ground surface: fn(u,v) gives [x,y,z] for u west→east and v
 // south→north, both 0…1.
 function sheet(nu,nv,fn,c=0xffffff,mat='grass'){
   const g=new T.PlaneGeometry(1,1,nu,nv),p=g.attributes.position
   for(let i=0;i<p.count;i++){const [x,y,z]=fn(p.getX(i)+.5,p.getY(i)+.5);p.setXYZ(i,x,y,z)}
   g.computeVertexNormals()
   shape(g,0,0,0,1,1,1,c,mat)
 }
 // A five-row pixel font for the signs: A–Z, 0–9 and - . : ' & / !
 const glyphs={A:['.##.','#..#','####','#..#','#..#'],B:['###.','#..#','###.','#..#','###.'],C:['.###','#...','#...','#...','.###'],
  D:['###.','#..#','#..#','#..#','###.'],E:['####','#...','###.','#...','####'],F:['####','#...','###.','#...','#...'],
  G:['.##.','#...','#.##','#..#','.##.'],H:['#..#','#..#','####','#..#','#..#'],I:['###','.#.','.#.','.#.','###'],
  J:['..##','...#','...#','#..#','.##.'],K:['#..#','#.#.','##..','#.#.','#..#'],L:['#...','#...','#...','#...','####'],
  M:['#...#','##.##','#.#.#','#...#','#...#'],N:['#..#','##.#','#.##','#..#','#..#'],O:['.##.','#..#','#..#','#..#','.##.'],
  P:['###.','#..#','###.','#...','#...'],Q:['.##.','#..#','#..#','#.#.','.#.#'],R:['###.','#..#','###.','#.#.','#..#'],
  S:['.###','#...','.##.','...#','###.'],T:['###','.#.','.#.','.#.','.#.'],U:['#..#','#..#','#..#','#..#','.##.'],
  V:['#...#','#...#','.#.#.','.#.#.','..#..'],W:['#...#','#...#','#.#.#','##.##','#...#'],X:['#...#','.#.#.','..#..','.#.#.','#...#'],
  Y:['#...#','.#.#.','..#..','..#..','..#..'],Z:['#####','...#.','..#..','.#...','#####'],
  0:['.##.','#..#','#..#','#..#','.##.'],1:['.#.','##.','.#.','.#.','###'],2:['###.','...#','.##.','#...','####'],3:['###.','...#','.##.','...#','###.'],
  4:['#..#','#..#','####','...#','...#'],5:['####','#...','###.','...#','###.'],6:['.##.','#...','###.','#..#','.##.'],7:['####','...#','..#.','.#..','.#..'],
  8:['.##.','#..#','.##.','#..#','.##.'],9:['.##.','#..#','.###','...#','.##.'],
  '-':['...','...','###','...','...'],'.':['.','.','.','.','#'],':':['.','#','.','#','.'],"'":['#','#','.','.','.'],
  '&':['.#..','#.#.','.#..','#.##','.##.'],'/':['...#','..#.','.#..','#...','#...'],'!':['#','#','#','.','#']}
 // Letters px per pixel, centred on (x,z), bottom at y. mat 'lit' glows;
 // pass '' for painted lettering that takes the sun.
 function sign(text,x,y,z,angle,px,color,mat='lit'){
   text=String(text).toUpperCase()
   const width=[...text].reduce((s,ch)=>s+(glyphs[ch]?glyphs[ch][0].length+1:2),-1)
   place(x,y,z,angle,()=>{
     let cx=-width*px/2
     for(const ch of text){
       const g=glyphs[ch]
       if(!g){cx+=2*px;continue}
       g.forEach((row,r)=>[...row].forEach((on,i)=>{
         if(on==='#')box(cx+(i+.5)*px,(4-r)*px,0,px*.86,px*.86,.03,color,mat)
       }))
       cx+=(g[0].length+1)*px
     }
   })
 }
 function door(x,y,z,angle,w=.6,h=1.05,lit=true){
   place(x,y,z,angle,()=>{
     box(0,h/2,-.03,w+.14,h+.08,.06,ink)
     box(0,h/2,0,w,h,.04,lit?0x4a4038:coldglass,'lit')
     box(0,h/2,.03,.03,h,.03,ink)
     box(0,h*.62,.03,w,.03,.03,ink)
   })
 }
 const chimney=(x,y,z)=>{box(x,y+.2,z,.22,.4,.22,0x5a4a40);box(x,y+.42,z,.28,.05,.28,ink)}
 const roofGeo=new T.CylinderGeometry(.08,.7071,1,4,1).rotateY(PI/4)
 const hip=(x,y,z,w,h,d,c=slate)=>shape(roofGeo,x,y,z,w,h,d,c)
 // Rows of sash windows on a brick face: cols × rows on the plane z=0 of
 // place(), centred on x, the first row at y=0. special(i,j,cx,cy) may draw
 // a window itself and return true.
 function sashes(cols,rows,w,h,gapX,gapY,frame=0xe2d8c4,special=null){
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
     const cx=(i-(cols-1)/2)*gapX,cy=j*gapY
     if(special?.(i,j,cx,cy))continue
     box(cx,cy,.015,w,h,.03,rnd()<.25?0x56616b:coldglass,'lit')
     box(cx,cy+h*.06,.035,w,.025,.02,frame)
     box(cx,cy-h/2-.02,.03,w+.06,.04,.06,0xb8ab92)
   }
 }

 // ================= Dealey Plaza =================
 // Elm Street bends down from Houston Street to the Triple Underpass, Commerce
 // mirrors it to the south, and Main runs straight between them.
 const elmZ=x=>{const d=4.6-Math.max(x,-9.2);return -1.6+.1069*d+.00512*d*d}
 const comZ=x=>{const d=4.6-Math.max(x,-9.2);return 5.9-.00362*d-.00867*d*d}
 const elmHeading=x=>{const d=4.6-Math.max(x,-9.2);return Math.atan2(-1,x<-9.2?0:.1069+.01024*d)}
 // A curved street from x0 west to x1, as short pieces with kerbs and dashes.
 function street(f,x0,x1,w=1.1){
   const n=Math.ceil((x0-x1)/.5)
   for(let i=0;i<n;i++){
     const a=x0-(x0-x1)*i/n,b=x0-(x0-x1)*(i+1)/n,za=f(a),zb=f(b)
     const len=Math.hypot(b-a,zb-za),ang=-Math.atan2(zb-za,b-a),cx=(a+b)/2,cz=(za+zb)/2
     const px=-(zb-za)/len,pz=(b-a)/len
     box(cx,-.015,cz,len+.05,.09,w,0xffffff,'asphalt',ang)
     for(const s of [-1,1])box(cx+s*px*(w/2+.03),.035,cz+s*pz*(w/2+.03),len+.04,.07,.06,kerbC,'',ang)
     if(i%3===1)box(cx,.033,cz,.75,.006,.035,0xece7d6,'',ang)
   }
 }
 // A walk alongside a curved street, `off` north of its centre line.
 function walk(f,x0,x1,off,w){
   const n=Math.ceil((x0-x1)/.5)
   for(let i=0;i<n;i++){
     const a=x0-(x0-x1)*i/n,b=x0-(x0-x1)*(i+1)/n,za=f(a)-off,zb=f(b)-off
     box((a+b)/2,.025,(za+zb)/2,Math.hypot(b-a,zb-za)+.05,.09,w,0xffffff,'snow',-Math.atan2(zb-za,b-a))
   }
 }
 const onElm=(x,off=0)=>[x,elmZ(x)+off]

 // ---------- Ground: lawns, streets, kerbs, walks ----------
 slab(-12,12,-7,7,.02,'grass')
 slab(4.6,5.9,-7,7,.03,'roadz')                 // Houston Street
 for(const [z0,z1] of [[-2.15,-1.05],[1.95,3.05],[5.35,6.45]])slab(5.9,12,z0,z1,.03,'roadx')  // Elm, Main, Commerce east of Houston
 slab(-12,4.6,1.95,3.05,.03,'roadx')            // Main Street
 for(const z of [1.92,3.08])box(-3.7,.035,z,16.6,.07,.06,kerbC)
 street(elmZ,4.6,-12);street(comZ,4.6,-12)
 for(const [z0,z1] of [[-7,-2.15],[-1.05,1.95],[3.05,5.35],[6.45,7]]){
   slab(4.2,4.6,z0,z1,.07,'snow');slab(5.9,6.3,z0,z1,.07,'snow')
   for(const x of [4.57,5.93])box(x,.035,(z0+z1)/2,.06,.07,z1-z0,kerbC)
 }
 for(const [z0,z1] of [[-2.65,-2.15],[-1.05,-.65],[1.55,1.95],[3.05,3.45],[4.95,5.35],[6.45,7]])slab(6.3,12,z0,z1,.07,'snow')
 for(const z of [-2.18,-1.02,1.92,3.08,5.32,6.48])box(9.1,.035,z,5.8,.07,.06,kerbC)
 slab(.9,4.6,-2.65,-2.2,.07,'snow')             // in front of the Depository
 walk(elmZ,4.6,.9,.86,.5)
 walk(elmZ,4.6,2.0,-.86,.5)                      // where the crowd stood, south side
 slab(.9,12,-7,-6.3,.03,'gravel',0xd8cdb8)       // behind the Depository and the Dal-Tex
 // Crossings at Houston.
 for(const [x,z0,z1] of [[4.4,-2.15,-1.05],[6.1,-2.15,-1.05],[4.4,1.95,3.05],[6.1,1.95,3.05]])
   for(let z=z0+.08;z<z1;z+=.18)box(x,.034,z,.32,.006,.09,0xece7d6)

 // ---------- The grassy knoll, the stockade fence and the railroad yard ----------
 // The knoll rises from Elm's north kerb to the fence, level with the yard.
 const fenceZ=x=>x>-8.4?-3.2:-3.2+(-8.4-x)/.8*2.6
 const elmNorth=x=>elmZ(x)-.58
 const knollY=(x,z)=>{const b=elmNorth(x),t=fenceZ(x);return .03+(TOP-.03)*Math.min(1,Math.max(0,(b-z)/(b-t)))}
 sheet(60,8,(u,v)=>{const x=-9.2+u*10.1,b=elmNorth(x)+.03,t=fenceZ(x),z=b+(t-b)*v;return [x,knollY(x,z),z]})
 box(-5.55,TOP/2,-5.1,12.9,TOP,3.8,0xc7bba5,'gravel')        // the yard and the parking lot
 box(-10.6,TOP/2,-1.9,2.8,TOP,2.6,0xc7bba5,'gravel')         // up to the bridge
 box(-9.37,TOP/2,-2.08,1.2,TOP,2.74,0xc7bba5,'gravel',-.2985) // under the fence's last leg
 box(-11.3,TOP/2,-.18,1.4,TOP,.84,0xb3ab9b)                  // the bridge's north wing wall
 box(-10.6,TOP/2,5.9,2.8,TOP,2.2,0xb3ab9b)                    // south embankment
 slab(-12,-9.2,4.8,7,TOP+.005,'grass')
 // A retaining wall where the Depository meets the slope.
 box(.95,.17,-2.42,.1,.34,.5,concrete)
 // The stockade fence along the top of the knoll and down to the bridge.
 fence(-2.95,-3.2,-8.4,-3.2,TOP)
 fence(-8.4,-3.2,-9.2,-.6,TOP)

 // ---------- 1 · The north pergola, Zapruder's pedestal, the live oaks ----------
 box(-1.65,TOP/2,-2.8,2.7,TOP,1.1,concrete)
 for(let k=1;k<=3;k++)box(-1.65,(TOP-k*.11)/2,-2.25+k*.1,.8,TOP-k*.11,.2,concrete)
 for(let x=-2.85;x<=-.4;x+=.3)for(const z of [-3.2,-2.5]){box(x,TOP+.27,z,.07,.54,.07,0xe6e0d2)}
 for(const z of [-3.2,-2.5])box(-1.65,TOP+.58,z,2.6,.07,.12,0xe6e0d2)
 for(let x=-2.85;x<=-.4;x+=.3)box(x,TOP+.64,-2.85,.06,.05,.95,0xe6e0d2)
 for(const x of [-2.75,-.55]){
   box(x,TOP+.31,-2.85,.5,.62,.8,concrete)
   box(x,TOP+.66,-2.85,.62,.07,.92,0xe6e0d2)
   box(x,TOP+.24,-2.44,.26,.42,.02,0x47423a)
 }
 // Zapruder on his concrete pedestal, Marilyn Sitzman steadying him.
 box(-.15,.26,-2.0,.32,.52,.3,concrete)
 figure(-.17,-1.98,{y:.52,a:-.95,coat:0x2a2a2e,pose:'camera',s:.5})
 figure(-.02,-2.1,{y:.52,a:-.95,coat:0x8a7a62,dress:true,hat:false,s:.5})
 // The Newman family flat on the grass, the father over his son.
 for(const [x,z,c,s,dress] of [[-2.9,-1.45,0x2d3e52,.5,0],[-2.45,-1.5,0x9a8c76,.5,1],[-2.1,-1.42,0x3e5a6e,.33,0],[-2.72,-1.43,0x6e4e3a,.32,0]])
   figure(x,z,{y:knollY(x,z)+.005,a:PI,coat:c,s,dress:!!dress,hat:false,pose:'lie'})
 for(const [x,z,s] of [[-3.75,-2.35,.9],[-8.0,-3.75,.95],[-8.9,-3.0,.75],[-6.9,-3.85,.7]])oak(x,z,x<-6.5||z<-3.4?TOP:knollY(x,z),s)
 oak(-3.3,-1.45,knollY(-3.3,-1.45),.6)
 // Footprints and cigarette butts in the mud behind the fence corner.
 box(-7.6,TOP+.003,-3.55,1.4,.006,.5,0x6a5c48)
 for(let k=0;k<9;k++)box(-8.1+k*.13,TOP+.008,-3.45-(k%2)*.12,.07,.006,.12,0x3e342a)
 for(let k=0;k<6;k++)box(-7.4+rnd()*.5,TOP+.01,-3.5+rnd()*.2,.05,.012,.016,0xf2eee2,'',rnd()*3)

 // ---------- 4 · Elm Street: the freeway sign, the storm drain, the witnesses ----------
 place(-4.45,knollY(-4.45,-1.05),-1.05,PI/2,()=>{
   for(const u of [-.35,.35])box(u,.5,-.03,.05,1.0,.05,0x6a6f74)
   box(0,.8,0,1.0,.42,.04,0x2f5a3a)
   box(0,.8,-.025,1.04,.46,.02,0xe8e4d8)
   sign('STEMMONS FWY',0,.86,.025,0,.016,0xf2efe4,'')
   sign('KEEP RIGHT',0,.66,.025,0,.016,0xf2efe4,'')
 })
 figure(-4.0,-.98,{y:knollY(-4.0,-.98),coat:0x2a2b30,pose:'umbrella',s:.5})
 figure(-3.72,-.95,{y:knollY(-3.72,-.95),coat:0x6a5d4c,hat:false,s:.5,a:-.4,skin:0x8a6248})
 place(-6.6,0,elmZ(-6.6),elmHeading(-6.6)+PI/2,()=>{
   box(0,.045,-.555,.42,.04,.02,0x060607)
   box(0,.072,-.64,.5,.01,.16,0x9b968c)
 })
 cyl(-6.6,knollY(-6.6,-.62)+.01,-.62,.1,.02,0x3d3c3a,1,'',12)
 // Jean Hill in her red raincoat and Mary Moorman with her Polaroid.
 figure(-1.55,.38,{coat:0xa8322c,dress:true,hat:false,a:PI-.5,s:.5,pose:'point'})
 figure(-1.18,.32,{coat:0x3b3a40,dress:true,hat:false,a:PI-.4,s:.5,pose:'camera'})
 // Howard Brennan on the retaining wall at Elm and Houston, looking up.
 box(3.95,.15,-.72,.9,.3,.14,concrete)
 figure(3.8,-.8,{y:.1,a:PI,coat:0x8b8070,pose:'sitpoint',s:.5})
 // The motorcade, at six tenths of the close-ups' scale: the President's car
 // speeding for the underpass, motorcycles, the follow-up car with agents on
 // the running boards, the tail still on Houston.
 {
   const at=(x,off,fn)=>place(x,0,elmZ(x)+off,elmHeading(x),fn,.6)
   at(-8.1,0,()=>limousine(0,0,0))
   for(const [x,off] of [[-6.75,-.3],[-6.6,.3],[-6.0,-.32],[-5.85,.32]])at(x,off,()=>motorcycle(0,0,0))
   at(-4.3,0,()=>limousine(0,0,0,{c:0x1a1b1f,flags:false,boards:true}))
   for(const [z,c] of [[.6,0x6b6f73],[2.75,0x2d3a46]])place(5.55,0,z,PI,()=>car(0,0,0,c),.6)
   place(5.2,0,4.6,PI,()=>motorcycle(0,0,0),.6)
   place(4.95,0,-4.6,0,()=>police(0,0,0),.6)
 }

 // ---------- 2 · The Texas School Book Depository ----------
 {
   const x0=.9,x1=4.2,z0=-6.3,z1=-2.65,g=.62,f=.43,H=g+6*f,cx=(x0+x1)/2,cz=(z0+z1)/2
   box(cx,H/2,cz,x1-x0,H,z1-z0,brick)
   box(cx,g/2,cz,x1-x0+.04,g,z1-z0+.04,0x9b5a40)
   for(const y of [g,g+f*5])box(cx,y,cz,x1-x0+.05,.045,z1-z0+.05,0xc9b394)
   box(cx,H+.08,cz,x1-x0+.06,.16,z1-z0+.06,0x7e3d29)
   box(cx,H+.17,cz,x1-x0+.12,.04,z1-z0+.12,0xc9b394)
   box(cx,H+.17,cz,x1-x0-.1,.05,z1-z0-.1,0x58534d)
   // Brick piers between the window bays.
   for(let k=0;k<=4;k++){
     box(x0+.05+k*(x1-x0-.1)/4,H/2,z1+.02,.12,H,.04,0x7e3d29)
     box(x1+.02,H/2,z1-.05-k*(z1-z0-.1)/4,.04,H,.12,0x7e3d29)
   }
   // The sniper's nest: the second window from the east on the sixth floor,
   // its lower sash pushed up, book cartons stacked inside.
   const nest=(i,j,cx,cy)=>{
     if(i!==6||j!==4)return false
     box(cx,cy+.065,.015,.24,.13,.03,coldglass,'lit')
     box(cx,cy-.06,.015,.24,.13,.03,0x08080a,'lit')
     box(cx,cy,.035,.24,.025,.02,0xe2d8c4)
     for(const [u,v,w] of [[-.07,-.1,.09],[.05,-.1,.1],[-.02,-.035,.08]])box(cx+u,cy+v,.03,w,.06,.01,0xb08a58,'lit')
     box(cx,cy-.15,.03,.3,.04,.06,0xb8ab92)
     return true
   }
   place(cx,g+f*.5,z1,0,()=>sashes(8,6,.24,.26,.4,f,0xe2d8c4,nest))
   place(cx,g*.5,z1,0,()=>sashes(8,1,.24,.34,.4,f,0xe2d8c4,i=>i===3||i===4))
   place(x1,g+f*.5,cz,PI/2,()=>sashes(9,6,.24,.26,.4,f))
   place(x1,g*.5,cz,PI/2,()=>sashes(9,1,.24,.34,.4,f))
   // Round heads over the seventh-floor windows.
   for(let i=0;i<8;i++)orb(cx+(i-3.5)*.4,g+f*5.5+.13,z1+.012,.12,0x7e3d29,'',.06,.02)
   // The Elm Street entrance under its little canopy.
   place(cx+.2,0,z1,0,()=>{
     door(0,.07,.02,0,.5,.5,true)
     box(0,.56,.16,.8,.05,.34,0xc9b394)
     for(let k=0;k<3;k++)box(0,.025+k*.025,.12+k*.09,.8-k*.1,.05,.18,concrete)
   })
   sign('TEXAS SCHOOL BOOK DEPOSITORY',cx,H-.3,z1+.03,0,.021,0xe8dcc4,'')
   // The Hertz sign on its steel frame, with the time and temperature.
   const R=H+.19
   for(const x of [1.5,3.6]){
     for(const z of [-4.75,-4.25])box(x,R+.5,z,.05,1.0,.05,0x2c2e31)
     for(const y of [.3,.7])box(x,R+y,-4.5,.04,.04,.55,0x2c2e31)
     box(x,R+.5,-4.5,.03,1.0,.03,0x2c2e31,'',0,0,.55)
   }
   box(2.55,R+.92,-4.48,2.6,.5,.06,0xe8d590)
   box(2.55,R+.92,-4.52,2.7,.58,.04,0x2c2e31)
   sign('HERTZ',2.25,R+.75,-4.43,0,.085,0x1d1d1f,'')
   box(3.45,R+.92,-4.44,.56,.36,.03,0x1d1d1f)
   sign('12:30',3.45,R+.85,-4.42,0,.026,0xf1c36a)
   orb(1.55,R+1.42,-4.47,.22,0xf2eee2,'',.22,.03)
   box(1.55,R+1.47,-4.43,.02,.12,.01,ink);box(1.6,R+1.42,-4.43,.1,.02,.01,ink)
   // The loading dock along the back.
   box(cx,.12,-6.38,2.6,.24,.16,0x9a9288)
 }

 // ---------- 5 · The Dal-Tex Building across Houston ----------
 {
   const x0=6.3,x1=9.8,z0=-6.3,z1=-2.65,H=3.05,cx=(x0+x1)/2,cz=(z0+z1)/2,tan=0xa2774f
   box(cx,H/2,cz,x1-x0,H,z1-z0,tan)
   box(cx,H+.06,cz,x1-x0+.08,.12,z1-z0+.08,0x7a5a3c)
   box(cx,H+.125,cz,x1-x0-.12,.02,z1-z0-.12,0x55524c)
   box(cx,.36,cz,x1-x0+.04,.72,z1-z0+.04,0x6f5a48)
   for(let k=0;k<=6;k++)box(x0+.08+k*(x1-x0-.16)/6,H/2+.3,z1+.025,.1,H-.6,.05,0xb48a62)
   // The open second-floor window by the corner, and the rest of the rows.
   const open=(i,j,cx,cy)=>{
     if(i!==0||j!==0)return false
     box(cx,cy+.07,.015,.34,.14,.03,coldglass,'lit');box(cx,cy-.06,.015,.34,.14,.03,0x08080a,'lit')
     return true
   }
   place(cx,.98,z1,0,()=>sashes(6,6,.34,.24,.54,.36,0xd8cfbc,open))
   place(x1,.98,cz,PI/2,()=>sashes(6,6,.34,.24,.54,.36,0xd8cfbc))
   // Shop fronts, the corner entrance and the name over it.
   for(let k=0;k<4;k++)box(x0+.6+k*.82,.36,z1+.025,.6,.5,.03,[0x56616b,0x4a4038][k%2],'lit')
   door(x0+.22,.02,z1+.03,0,.32,.6,true)
   box(cx,.79,z1+.05,x1-x0,.1,.06,0x2a2522)
   sign('DAL-TEX',cx,.75,z1+.085,0,.032,0xe8dcc4,'')
   // The fire escape down the Elm Street face.
   for(let j=0;j<6;j++){
     const y=1.18+j*.36
     box(8.9,y,z1+.12,.9,.025,.2,iron)
     box(8.9,y+.15,z1+.22,.9,.02,.02,iron)
     for(const x of [8.47,9.33])box(x,y+.08,z1+.22,.02,.16,.02,iron)
     if(j<5)box(8.9,y+.18,z1+.13,.03,.025,.5,iron,'',PI/2,.62)
   }
   // The next building to the east.
   facadeBlock(9.8,12,-6.3,-2.65,2.3,0x7d6f62)
   windowGrid(10.9,.7,-2.63,0,3,4,.34,.28,.65,.46,.3)
   windowGrid(12,.7,-4.5,PI/2,5,4,.34,.28,.65,.46,.3)
 }
 // Low county blocks south of Elm, cut down so the plaza stays in view.
 facadeBlock(6.3,12,-.65,1.55,.95,0xbfb39b)
 windowGrid(9.1,.5,-.63,0,8,1,.36,.3,.68,.4,.3)
 windowGrid(12,.5,.45,PI/2,3,1,.36,.3,.68,.4,.3)
 facadeBlock(6.3,12,3.45,4.95,1.15,0xa8957a)
 windowGrid(9.1,.55,4.97,0,8,2,.36,.24,.68,.36,.3)
 windowGrid(12,.55,4.2,PI/2,2,2,.36,.24,.68,.36,.3)

 // ---------- The reflecting pools and peristyles by Houston, the south pergola ----------
 for(const [z,d] of [[.52,1.5],[4.15,1.0]]){
   box(2.5,.07,z,1.9,.1,d,0x3e4a54)
   for(const s of [-1,1]){box(2.5+s*.97,.07,z,.07,.14,d+.14,concrete);box(2.5,.07,z+s*(d/2+.035),2.0,.14,.07,concrete)}
   for(let k=0;k<7;k++)box(3.98,.34,z-d/2+k*d/6,.08,.6,.08,0xe6e0d2)
   box(3.98,.68,z,.2,.08,d+.2,0xe6e0d2)
   for(const s of [-1,1]){
     box(3.98,.1,z+s*(d/2+.25),.26,.2,.26,concrete)
     cyl(3.98,.62,z+s*(d/2+.25),.14,.85,0xe6e0d2,.35,'',4)
   }
 }
 for(let x=-2.95;x<=-.6;x+=.3)for(const z of [6.4,6.8])box(x,.33,z,.07,.56,.07,0xe6e0d2)
 for(const z of [6.4,6.8])box(-1.78,.64,z,2.5,.07,.1,0xe6e0d2)
 for(const x of [-3.15,-.4])box(x,.32,6.6,.42,.64,.6,concrete)
 for(const [x,z,s] of [[-5.3,3.75,.7],[-.7,4.2,.65],[-4.3,6.45,.6],[.6,6.6,.55]])oak(x,z,0,s)
 for(const [x,z] of [[-.2,1.0],[1.0,-.5]])tree(x,z,.02,.5)

 // ---------- 3 · The Triple Underpass ----------
 {
   const BX=-9.9,W=1.4,D=TOP+.04
   for(const [z0,z1] of [[-.6,.24],[1.47,1.89],[3.11,3.59],[4.8,5.4]])box(BX,D/2,(z0+z1)/2,W-.1,D,z1-z0,0xb3ab9b)
   box(BX,D-.1,2.4,W,.2,6.0,0xbdb5a5)
   for(const x of [BX-W/2+.04,BX+W/2-.04]){
     box(x,D+.08,2.4,.08,.16,6.0,0xc4bcac)
     box(x,D+.24,2.4,.11,.04,6.0,0xc4bcac)
     for(let z=-.5;z<=5.3;z+=.3)box(x,D+.18,z,.05,.1,.05,0xc4bcac)
   }
   // Pilasters on the face toward the plaza, over the piers.
   for(const z of [-.2,1.68,3.35,5.1])box(BX+W/2+.03,D/2+.12,z,.08,D+.24,.36,0xc8c0b0)
   box(BX+W/2+.035,D-.15,2.4,.02,.06,6.0,0x9b9384)
   for(const x of [BX-.4,BX,BX+.4])track([[x,-.6],[x,5.4]],D)
   // Railroad men watching from the parapet, S. M. Holland pointing at the trees.
   figure(BX+.4,3.55,{y:D,a:PI/2+.5,coat:0x3b4a5a,pose:'point',s:.5})
   for(const [z,c] of [[3.95,0x5a5448],[4.3,0x3a3f46],[4.65,0x4f5a66],[5.0,0x2e3a2c]])figure(BX+.45,z,{y:D,a:PI/2,coat:c,s:.5})
   figure(BX+.4,-.3,{y:D,a:PI/2,coat:0x1f2a44,s:.5})
 }
 // Tracks from the bridge into the yard, curving east behind the Depository.
 track([[-10.3,-.6],[-10.3,-7]],TOP)
 track([[-9.9,-.6],[-9.9,-4.2],...bend([-9.9,-4.2],[-9.9,-6.55],[-7.7,-6.55]).slice(1),[4.2,-6.55]],TOP)
 track([[-9.5,-.6],[-9.5,-3.4],...bend([-9.5,-3.4],[-9.5,-5.9],[-7.8,-6.1]).slice(1)],TOP)
 for(const z of [-2.4,-5.4]){
   cyl(-10.85,TOP+.9,z,.04,1.8,0x4a3b2c,1,'',6)
   box(-10.85,TOP+1.65,z,.03,.04,.7,0x4a3b2c)
 }

 // ---------- 0 · Lee Bowers's switching tower and the parking lot ----------
 place(-7.6,TOP,-5.2,PI/2,()=>{
   const wood=0x8c8270
   box(0,.4,0,.9,.8,.9,wood)
   for(let y=.1;y<.8;y+=.1)box(0,y,.455,.9,.015,.01,0x6a614f)
   box(0,.4,.456,.22,.3,.02,coldglass,'lit')
   box(0,.84,0,1.25,.06,1.25,0x5e564a)
   railing(-.6,.6,.6,.6,.86,.86,.2,0x4a4438);railing(.6,.6,.6,-.6,.86,.86,.2,0x4a4438)
   box(0,1.1,0,.9,.5,.9,wood)
   for(const r of [0,PI/2,PI,-PI/2])place(0,1.12,0,r,()=>{
     box(0,0,.452,.82,.34,.02,0x5d6873,'lit')
     for(let u=-.3;u<=.31;u+=.2)box(u,0,.465,.03,.34,.02,0xd9d2c0)
   })
   hip(0,1.52,0,1.25,.32,1.25)
   box(-.5,.42,.2,.3,.02,.9,0x5e564a,'',0,0,.9)
   figure(-.1,.05,{y:.86,coat:0x2e2a26,s:.5,a:-PI/2})
 })
 for(const [x,c] of [[-5.6,0x8a3a30],[-4.5,0xd8d3c4],[-3.4,0x2d4a5a],[-2.3,0x6b6f73],[-1.2,0x3e4a3a]])
   place(x,TOP,-3.98,0,()=>car(0,0,0,c),.6)
 place(-9.0,TOP,-4.6,.5,()=>car(0,0,0,0x1f2226),.6)

 // ---------- Crowds along Houston and Elm, lamps (off) ----------
 const coats=[0x2b2d33,0x4a3b2e,0x1f2a36,0x3a3530,0x8a7a62,0x5b6470,0xa8a090,0x6a4a3a,0x2f3e2e,0xc9b9a0]
 const crowd=(list,a)=>list.forEach(([x,z],k)=>figure(x,z,{a:a+(rnd()-.5)*.5,coat:coats[(k*7+Math.floor(Math.abs(x)*3))%coats.length],
   dress:k%3===1,hat:k%3===0,s:.48}))
 crowd([[4.4,-.7],[4.4,-.2],[4.38,.3],[4.42,.8],[4.4,1.3],[4.4,1.75],[4.4,3.3],[4.42,3.8],[4.4,4.3]],-PI/2)
 crowd([[6.1,-.85],[6.1,-.3],[6.12,.4],[6.1,1.1],[6.1,1.7],[6.1,3.3],[6.1,4.0]],PI/2)
 crowd([[4.4,-3.1],[4.4,-3.6],[4.42,-4.1],[4.4,-5.6]],-PI/2)
 crowd([[10.4,-2.4],[10.9,-2.38],[11.4,-2.42],[7.0,-.85],[7.6,-.88],[8.3,-.85],[9.0,-.86],[9.8,-.85]],PI)
 crowd([[2.2,-.92],[2.6,-.94],[3.0,-.98],[3.4,-1.0],[2.4,-.55],[3.2,-.6]],PI)
 crowd([[-.9,-1.75],[.25,-1.8],[.6,-1.95]],PI*.8)
 for(const [x,z,a] of [[4.35,-2.3,PI],[6.15,-2.3,PI],[4.35,3.2,-PI/2],[-6.0,1.6,PI],[-1.0,1.6,PI],[6.15,5.2,PI/2]])streetLamp(x,z,.07,a,.3)
 kit={slab,bank,windowGrid,facadeBlock,streetLamp,tree,railing,car,sign,door,chimney,
   oak,figure,fence,track,bend,sheet,limousine,motorcycle,riders,beacon,police,sashes}
 finish()
 // Detective miniatures
 const detectives=[]
 for(let i=0;i<6;i++){
   target=new T.Group()
   sculptDetective(T,i,shape)
   finish();scene.add(target);target.visible=i===0;detectives.push(target)
 }
 // The close-up miniatures, each in its own group with its own lamps.
 const sites=world.places.map((p,i)=>{
   if(models[i]!==i)return null
   target=new T.Group()
   const first=lights.length,firstHalo=halos.length
   plinth(16,10)
   buildSite(p.id,{T,PI,sin,cos,rnd,box,cyl,orb,shade,glow,light,place,shape,plinth,...kit,
     colours:{ink,slate,copper,iron,plaster,stone,snow,sodium,warm,coldglass,brass,gold,cream,ruby,wood,trim,brick,concrete,chrome,leaf}})
   const own=lights.slice(first)
   finish(own.length?own:[[new T.Vector3(0,-50,0),new T.Color(0)]])
   const group=target
   group.visible=false;scene.add(group)
   return {group,lights:own,halos:halos.slice(firstHalo),bounds:new T.Box3().setFromObject(group)}
 })
 target=city
 return {roomAt,pickBoxes,halos,roomLight,detectives,lights,city,sites}
}
