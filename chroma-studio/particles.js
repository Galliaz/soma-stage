// Chroma · particles. Back and front passes share one orbit and a common clock.
// All drawing is local. Static sprites are rasterised once, including their glow.
(()=>{
'use strict';
const TAU=Math.PI*2,{sin,cos,min,max,abs,round,sqrt}=Math;
let seed=34891;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const normal=()=>random()+random()+random()-1.5;
const clamp=(v,l=0,h=1)=>max(l,min(h,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const page=document.body,stage=$('stage'),art=$('art'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const band=['#4bfaff','#478dff','#7c6afc','#b663ff','#f869d9','#ff7e8c','#ffbf5d'];
const swarms=[band,['#48bbba','#3ca998','#50ebce','#91f9dc','#f0ffc7','#f7c170','#ff9452'],['#9378ff','#a364ff','#cb86ff','#e1b0ff','#898bff','#7dcdff','#40edff']];
function sprite(c,type=0){
  const b=document.createElement('canvas');b.height=b.width=64;
  const p=b.getContext('2d'),g=p.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#fff');g.addColorStop(.072,blendHue(c,[255,255,255],.7));g.addColorStop(.15,c);
  g.addColorStop(.25,c+'88');g.addColorStop(.52,c+'24');g.addColorStop(1,c+'00');
  p.fillStyle=g;p.fillRect(0,0,64,64);
  if(type){
    p.translate(32,32);p.fillStyle='#ffffffe6';
    p.beginPath();p.moveTo(-32,0);
    p.bezierCurveTo(-3,1,-2,2,0,32);p.bezierCurveTo(2,2,3,1,32,0);
    p.bezierCurveTo(3,-1,2,-2,0,-32);p.bezierCurveTo(-2,-2,-3,-1,-32,0);p.fill()
  }
  return b;
}
const colors=swarms.map(list=>Array.from({length:24},(_,i)=>{
  const k=min(5.9999,i/23*6),v=blendHue(list[k|0],list[(k|0)+1],k%1);
  return {v,bright:blendHue(v,[255,255,255],.62),orb:sprite(v),star:sprite(v,true)}
}));
let pal=colors[artMode];
function paint(p,b,x,y,r){p.drawImage(b,x-r,y-r,2*r,2*r)}
const layer=id=>$(id).getContext('2d',{alpha:true});
const far=layer('dust'),back=layer('cosmos'),front=layer('cloud'),points=layer('matter'),tail=layer('stardust'),flies=layer('fireflies');
const env={w:0,h:0,aw:0,ah:0,ax:0,ay:0,top:0,m:1},cursor={x:-600,y:-600,nx:0,ny:0,fx:0,fy:0};
let narrow=false,cinema=false,cycle=false,atom=false,mix=0,goal=0,burst=0,clock=0,elapsed=0,prev=0,raf=0,frame=0;
let onStage=false,onGarden=false,resizeNeeded=true,low=0,quality=1,frameTimes=0,frames=0,scrollYNow=scrollY;
let vw=0,vh=0,gw=0,gh=0,scrollKick=0;
function fit(ctx,w,h,k){
  const b=ctx.canvas,n=max(1,round(w*k)),m=max(1,round(h*k));
  if(b.width!==n||b.height!==m){b.width=n;b.height=m}
  ctx.setTransform(k,0,0,k,0,0);
  ctx.globalCompositeOperation='lighter';
}
function measure(){
  vw=innerWidth;vh=innerHeight;narrow=vw<=760;
  const k=min(1.48,devicePixelRatio||1,1650/max(1,vw));
  fit(far,vw,vh,k);fit(tail,vw,vh,k);
  if(active!=='home')return;
  const rect=stage.getBoundingClientRect(),shape=art.getBoundingClientRect();
  const aw=art.clientWidth,ah=art.clientHeight;
  Object.assign(env,{w:rect.width,h:rect.height,aw,ah,ax:shape.left-rect.left+(shape.width-aw)*.5,ay:shape.top-rect.top+(shape.height-ah)*.5,top:rect.top,m:clamp(aw/750,.62,1.45)});
  if(env.w&&env.aw){
    fit(back,env.w,env.h,k);fit(front,env.w,env.h,k);
    fit(points,env.aw*1.4,env.ah*1.5,min(1.4,max(1,k),1536/(env.aw*1.4)));
  }
  const rect2=$('fireflies').getBoundingClientRect();gw=rect2.width;gh=rect2.height;fit(flies,gw,gh,k);
}
function clear(p){
  p.save();p.resetTransform();p.clearRect(0,0,p.canvas.width,p.canvas.height);p.restore()
}
const sky=Array.from({length:1024},()=>[random(),random(),random(),random()*TAU,random()**3]);
function night(t){
  clear(far);
  if(active!=='home'){atlas.paint(far,t,vw,vh,cursor,scrollYNow);return}
  const amount=(narrow?310:920)*(active==='home'?1:.44);
  const scale=active==='home'?1:.46;
  far.fillStyle='#c7c9ff';
  for(let i=0;i<amount;i++){
    const [a,b,z,f,s]=sky[i],x=a*vw+12*sin(t*.17+f)+cursor.fx*z*15,y=((b*vh+vh*4+8*cos(t*.25+f)-scrollYNow*(.025+.11*z)+t*(.7+1.4*z))%vh)+cursor.fy*z*10;
    const sparkle=.55+sin(f+t*(.62+s))*.45;
    far.globalAlpha=(.18+.62*sparkle)*(.3+s*.67)*scale;
    if(i%39===0)paint(far,pal[i%24].star,x,y,6+s*9);
    else if(i%13===0)paint(far,pal[i%24].orb,x,y,4+s*6);
    else far.fillRect(x,y,.65+s,.65+s);
  }
  far.globalAlpha=1;
}
const orbit=Array.from({length:7600},(_,i)=>{
  const q=random(),grain=random();
  return {a:random()*TAU,spread:normal()*(.043+.32*q**4),depth:normal()*(.032+.3*q**4),v:.14+random()*.12,tw:random()*TAU,r:.64+2.1*grain**4,glint:random(),line:i%9}
});
const eddies=[],traces=[];
function ripple(sx,sy,power=1){
  if(!sculpture.running||!onStage||active!=='home')return;
  eddies.push({x:sx,y:sy-env.top,start:clock,power});
  if(eddies.length>4)eddies.shift()
}
function flow(t){
  const {w,h,aw,ah,ax,ay,top,m}=env;
  clear(back);clear(front);
  const cx=ax+aw*.499+cursor.fx*aw*.026,cy=ay+ah*.51+cursor.fy*ah*.028;
  const inclination=-.34+.08*sin(.51*t)+cursor.fy*.073,ct=cos(inclination),st=sin(inclination);
  const rx=aw*(.703+.047*sin(t*.31)),ry=ah*(.18+.033*cos(t*.47)),phase=t*.81;
  const boost=1+scrollKick*.25;
  const impulse=burst*burst;
  const pcx=cursor.x-cx,pcy=cursor.y-top-cy;
  const pm=132*m;
  for(let j=eddies.length-1;j>=0;j--){
    const e=eddies[j],dt=t-e.start;
    if(dt>1.32){eddies.splice(j,1);continue}
    e.size=dt*400*m;e.force=63*m*e.power*(1-dt/1.32);
  }
  // Thin streamlines bend with the same inclination as their particle bands.
  back.save();back.translate(cx,cy);back.rotate(inclination);
  for(let j=0;j<6;j++){
    back.beginPath();
    const d=(j-2.5)*.024;
    for(let i=0;i<=132;i++){
      let a=i/132*TAU;
      const f=sin(3*a+phase+j*.17);
      const x=(rx+aw*d)*cos(a),y=(ry+d*aw)*sin(a)+f*ah*.061+ah*.032*sin(a*2-t*.45);
      if(!i)back.moveTo(x,y);else back.lineTo(x,y)
    }
    back.strokeStyle=pal[4+j*3].bright;back.globalAlpha=.13;back.lineWidth=.72;back.stroke()
  }
  back.restore();
  const n=round((narrow?3420:7300)*quality);
  for(let i=0;i<n;i++){
    const p=orbit[i],a=p.a+t*p.v+scrollKick*.05,ca=cos(a),sa=sin(a);
    const wave=sin(a*3+phase+p.line*.14);
    const ribbon=sin(a*2-t*.45);
    const d=(p.line-4)*.014;
    let xx=(rx+aw*(d+p.depth+impulse*.13))*ca;
    let yy=(ry+ah*(d+p.spread+impulse*.14))*sa+ah*(.061*wave+.032*ribbon+p.depth*.3);
    let u=xx*ct-yy*st,v=xx*st+yy*ct;
    let x=u+cx,y=v+cy;
    if(x< -12||y< -14||x>w+12||y>h+12)continue;
    const xd=u-pcx,yd=v-pcy,l2=xd*xd+yd*yd;
    let lift=0;
    if(l2<pm*pm){
      lift=(1-sqrt(l2)/pm)**2;
      x+=(xd*1.8+yd*.72)*lift;y+=(yd*1.8-xd*.72)*lift
    }
    for(let j=0;j<eddies.length;j++){
      const e=eddies[j],dx=x-e.x,dy=y-e.y,dist=sqrt(dx*dx+dy*dy)+.1;
      const f=max(0,1-abs(dist-e.size)/(78*m))**2;
      x+=e.force*dx/dist*f;y+=e.force*dy/dist*f;lift+=f
    }
    const k=clamp((.48+.5*ca+.065*wave)*23,0,23)|0;
    const color=pal[k],inFront=sa>.29;
    const pctx=inFront?front:back;
    // Dampen the foreground veil over the sculpture and keep headings legible.
    const margin=cinema?1:narrow?clamp((y-ay+48)/110):clamp((x-.236*w)/(.225*w));
    const overlap=inFront&&abs(u)<aw*.43&&abs(v)<ah*.37 ? .43 : 1;
    const shimmer=.63+.37*cos(p.tw+t*(1+p.r*.86));
    const alpha=(.34+.46*shimmer+lift)*(.07+.93*margin)*overlap*(.86+impulse*.42)*(mix>.8?.78:1);
    const r=p.r*m*(1+.46*lift)*boost*(1.26-quality*.26);
    pctx.globalAlpha=clamp(alpha);
    if(p.glint>.995)paint(pctx,color.star,x,y,6.6*r+4*shimmer*m);
    else if(p.glint>.92)paint(pctx,color.orb,x,y,(3.1+1.55*shimmer)*r);
    else{
      pctx.fillStyle=p.glint<.15?color.bright:color.v;
      const d=r*.86;pctx.fillRect(x,y,d,d)
    }
  }
  // Fast twinkling comets over the slower broad current.
  for(let j=0;j<4;j++){
    const start=t*(.42+.054*j)+j*1.64;
    for(let k=0;k<48;k++){
      const a=start-k*.0032;
      const xx=(rx+.018*aw*j)*cos(a),yy=(ry+.015*ah*j)*sin(a)+ah*.061*sin(3*a+phase)+ah*.032*sin(2*a-t*.45);
      const x=cx+xx*ct-yy*st,y=cy+xx*st+yy*ct;
      const parent=sin(a)>.29?front:back,shade=pal[clamp((.5+.5*cos(a))*23,0,23)|0];
      parent.globalAlpha=(1-k/48)*.88*(cinema?1:narrow?clamp((y-ay+30)/100):clamp((x-.28*w)/(.22*w)));
      paint(parent,k===0?shade.star:shade.orb,x,y,(k===0?19:(1-k/48)*5.4)*m);
    }
  }
  front.globalAlpha=back.globalAlpha=1;
}
// Dissolve each of the 96 elliptic cross-sections of the real optical surface.
// Vertices slide along the surface, maintaining the twist across its seam.
const cells=Array.from({length:22600},(_,i)=>{
  const v=(i*.61803398875)%1;
  const a=random(),size=random();
  return [a,v,normal(),normal(),normal(),random()*TAU,size,random()**8]
});
function cloud(t,blend){
  clear(points);
  if(blend<.002)return;
  const {aw,ah,m}=env;
  const geometry=sculpture.frame,{cx,cy,f}=geometry,list=geometry.points;
  const count=round((narrow?10500:22400)*quality);
  const shake=sin(blend*Math.PI),scale=m*(1.18-.27*quality);
  const force=counter=>counter*counter;
  const mx=cursor.x-env.ax+aw*.2,my=cursor.y-env.top-env.ay+ah*.25,near=114*m;
  const lift=sin(t*.65)*.044;
  for(let i=0;i<count;i++){
    const [a,b,dx,dy,dz,phase,size,s]=cells[i];
    const at=a+t*.021+lift*.32,turn=Math.floor(at),u=(at-turn)*96,j=u|0,du=u-j;
    const A=list[j],B=list[(j+1)%96];
    const v=b*TAU+t*.26+a*2.65;
    const side=artMode===0&&turn%2?-1:1;
    const ca=cos(v)*side,sa=sin(v)*side,sign=j===95&&artMode===0?-1:1;
    const ux=lerp(A[0],B[0],du)+lerp(A[3],B[3]*sign,du)*ca+lerp(A[5],B[5]*sign,du)*sa;
    const uy=lerp(A[1],B[1],du)+lerp(A[4],B[4]*sign,du)*ca+lerp(A[6],B[6]*sign,du)*sa;
    const halo=(.0035+.038*s+.135*shake+.05*burst);
    const px=(ux-cx)*.5*f,py=-(uy-cy)*.512*f;
    let x=aw*(.7+px+dx*halo+.014*cursor.fx*dz),y=ah*(.75+py+dy*halo+.014*cursor.fy*dz);
    const d2=(x-mx)**2+(y-my)**2;
    let glow=0;
    if(d2<near*near){glow=force(1-sqrt(d2)/near);x+=(x-mx)*glow*2;y+=(y-my)*glow*2}
    for(let j=0;j<eddies.length;j++){
      const wave=eddies[j];
      const dx=x+env.ax-aw*.2-wave.x,dy=y+env.ay-ah*.25-wave.y;
      const d=sqrt(dx*dx+dy*dy)+.1,q=force(max(0,1-abs(d-wave.size)/(87*m)));
      x+=q*wave.force*dx/d;y+=q*wave.force*dy/d;glow+=q
    }
    const c=pal[clamp((.47+.296*ux+.187*uy+.07*sa+.025*dz)*23,0,23)|0];
    const r=(.56+size**2*1.65)*scale*(1+.42*glow);
    const sp=.65+.35*sin(phase+t*(size+1.6));
    points.globalAlpha=clamp(blend*(.60+sp*.33+.14*A[2]+glow));
    if(i%387===0)paint(points,c.star,x,y,r*6+3);
    else if(i%17===0)paint(points,c.orb,x,y,r*3.4);
    else{points.fillStyle=i%5===1?c.bright:c.v;points.fillRect(x,y,r,r)}
  }
  points.globalAlpha=1;
}


// Pointer sparks and page accents are independent of the heavy home geometry.
function spray(x,y,n,power=1){
  if(!sculpture.running||$('screening').open||$('modal').open)return;
  const s=performance.now(),base=clamp((x/vw)*23,0,23);
  for(let i=0;i<n;i++){
    const a=random()*TAU,v=(.2+random()**2)*power;
    traces.push({x,y,vx:cos(a)*v,vy:sin(a)*v,at:s,life:350+random()*500,r:(2+random()*6)*min(1.4,power**.24),c:pal[clamp(base+normal()*10,0,23)|0],star:random()>.965});
  }
  if(traces.length>280)traces.splice(0,traces.length-280);
  wake()
}
function cursorTrail(now){
  clear(tail);
  for(let i=traces.length-1;i>=0;i--){
    const a=traces[i],x=(now-a.at)/a.life;
    if(x>=1){traces.splice(i,1);continue}
    const progress=1-(1-x)**2;
    tail.globalAlpha=.9*(1-x)**1.5;
    paint(tail,a.star?a.c.star:a.c.orb,a.x+a.vx*progress,a.y+a.vy*progress+22*x*x,a.r*(1-x*.6)*(a.star?2.1:1))
  }
  tail.globalAlpha=1;
}
const amber=sprite('#ffde79'),silk=sprite('#e5ffbc',1);
function forest(t){
  clear(flies);
  for(let i=0;i<(narrow?65:165);i++){
    const [a,b,z,f,s]=sky[i];
    const x=a*gw+14*sin(f+t*.49)+cursor.fx*z*13,y=(b*gh+gh-(t*6*z)%gh+9*cos(f+t*.57)+gh)%gh;
    flies.globalAlpha=.07+.76*(.5+.5*sin(t*(1+z)+f))**2;
    paint(flies,i%9===0?silk:amber,x,y,3+s*8)
  }
  flies.globalAlpha=1
}
function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
function resize(){resizeNeeded=true;wake()}
function dissolve(on){
  goal=on?1:0;atom=on;
  art.classList.toggle('atomized',on);$('pins').inert=on;
  $('dissolve').setAttribute('aria-pressed',on);$('dissolve').querySelector('span').textContent=on?'重组丝带':'粒子化';
  $('dragHint').textContent=on?'移动光标拨动粒子 · 点击释放波纹':(sculpture.gl?'拖动旋转 · 点击取色':'左右滑动切换 · 点击取色');
  $('prism').setAttribute('aria-label',$('dragHint').textContent+'，按回车查看色板');
  burst=1;
  if(!sculpture.running){mix=goal;burst=0}
  wake()
}
function theatre(on){
  if(!on&&cycle&&atom)dissolve(false);
  cycle=on&&!atom;
  cinema=on;page.classList.toggle('cinema',on);
  stage.scrollTop=0;
  stage.style.setProperty('--progress','0');
  const name=on?'退出演示':'沉浸演示';
  $('theatre').innerHTML=icon(on?'close':'expand',18)+'<span>'+name+'</span>';
  $('theatre').title=name;$('theatre').setAttribute('aria-pressed',on);
  all('header,footer,#home>section,.lead').forEach(el=>el.inert=on);
  $('theatre').focus({preventScroll:true});
  elapsed=0;burst=!sculpture.running?0:1;resize();
}
$('dissolve').onclick=()=>{cycle=false;dissolve(!atom)};
const setCinema=on=>direction.focusOn(art,()=>theatre(on));
$('theatre').onclick=()=>setCinema(!cinema);
window.addEventListener('keydown',e=>{
  if(!cinema||$('screening').open||$('modal').open||e.defaultPrevented)return;
  if(e.key==='Escape'&&!e.repeat)setCinema(false);
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();$(e.key==='ArrowLeft'?'prev':'next').click()
  }
  if(e.code==='KeyP'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)$('dissolve').click();
});
window.addEventListener('studio:route',()=>{
  if(cinema)theatre(false);
  if(active!=='home'){onStage=false;onGarden=false}
  traces.length=0;clear(tail);resize();
});
window.addEventListener('studio:prism',()=>{
  pal=colors[artMode];elapsed=0;burst=sculpture.running?1:0;
  if(atom)dissolve(!cycle);
  resize();
});
window.addEventListener('studio:play',()=>{
  prev=0;
  if(!sculpture.running){traces.length=0;clear(tail);burst=scrollKick=0;mix=goal}
  wake()
});
window.addEventListener('studio:wave',e=>{
  ripple(e.detail.x,e.detail.y,1.3);spray(e.detail.x,e.detail.y,84,132)
});
let lastMove=0;
document.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'&&e.buttons===0)return;
  const x=e.clientX,y=e.clientY,dist=Math.hypot(x-cursor.x,y-cursor.y),now=performance.now();
  if(dist>2&&dist<320&&now-lastMove>12){
    const count=min(6,Math.ceil(dist/9));
    for(let i=0;i<count;i++)spray(lerp(cursor.x,x,i/count),lerp(cursor.y,y,i/count),2,9+random()*20);
    lastMove=now
  }
  cursor.x=x;cursor.y=y;cursor.nx=x/vw*2-1;cursor.ny=y/vh*2-1
},{passive:true});
function leave(){cursor.x=cursor.y=-500;cursor.nx=cursor.ny=0}
document.addEventListener('pointerleave',leave);
document.addEventListener('pointerup',e=>{if(e.pointerType==='touch')leave()});
document.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  if(e.target.closest('#stage'))ripple(e.clientX,e.clientY,.82);
  spray(e.clientX,e.clientY,48,76)
},{passive:true});
document.addEventListener('visibilitychange',()=>{prev=0;wake()});
window.addEventListener('studio:dawn',resize);
let waiting=false;
window.addEventListener('scroll',()=>{
  if(waiting)return;
  waiting=true;
  requestAnimationFrame(()=>{
    waiting=false;
    scrollKick=clamp(scrollKick+abs(scrollY-scrollYNow)*.003);
    scrollYNow=scrollY;
    if(active==='home'&&!cinema){
      const portion=clamp(-stage.getBoundingClientRect().top/(env.h||innerHeight));
      if(!reduce.matches&&sculpture.running)stage.style.setProperty('--scroll',portion.toFixed(3));
      const rect=stage.getBoundingClientRect();env.top=rect.top;
      env.ay=art.getBoundingClientRect().top-rect.top;
    }
    wake()
  })
},{passive:true});
new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.target===stage)onStage=entry.isIntersecting;else onGarden=entry.isIntersecting
  }
  resize()
}).observe(stage);
new IntersectionObserver(([e])=>{onGarden=e.isIntersecting;wake()}).observe($('fireflies'));
const sizes=new ResizeObserver(resize);
[stage,art,$('fireflies')].forEach(e=>sizes.observe(e));
window.addEventListener('resize',resize);
new MutationObserver(()=>{prev=0;wake()}).observe($('screening'),{attributes:true,attributeFilter:['open']});
new MutationObserver(()=>{prev=0;wake()}).observe($('modal'),{attributes:true,attributeFilter:['open']});
function tick(now){
  raf=0;
  if(document.hidden||$('screening').open||$('modal').open||$('prologue').open)return;
  if(active==='home'&&page.classList.contains('atGrove')&&!onStage&&!cinema){
    if(traces.length){traces.length=0;clear(tail)}
    prev=0;return
  }
  const activeArt=onStage&&active==='home';
  const moving=sculpture.running;
  const dt=prev?now-prev:17,step=min(110,dt)*.001,wall=min(280,dt)*.001;
  if(!resizeNeeded&&moving&&dt<(activeArt||traces.length?(low?32:23):47)){wake();return}
  const resizeThisFrame=resizeNeeded;
  if(resizeNeeded){measure();resizeNeeded=false}
  prev=now;frame++;
  if(moving){
    clock+=step;scrollKick*=Math.exp(-step*4);burst=max(0,burst-wall*1.3);
    const follow=1-Math.exp(-step*3.6);
    cursor.fx+=(cursor.nx-cursor.fx)*follow;cursor.fy+=(cursor.ny-cursor.fy)*follow;
    if(activeArt&&dt>0){
      frameTimes+=min(180,dt);frames++;
      if(frames>=24||frameTimes>920){
        const ms=frameTimes/frames;
        if(ms>52&&quality>.50){quality=max(.46,quality-.2);low=1}
        if(ms<36&&quality<1){quality=min(1,quality+.06);if(quality>.86)low=0}
        frames=frameTimes=0;
      }
    }
    if(cinema&&activeArt){
      elapsed+=wall;
      if(cycle){
        const phase=elapsed>=4&&elapsed<10.5;
        if(atom!==phase)dissolve(phase)
      }
      stage.style.setProperty('--progress',clamp(elapsed/14));
      if(elapsed>=14){elapsed=0;$('next').click()}
    }
  }
  if(!moving||frame%2===1||!activeArt||resizeThisFrame)night(clock);
  if(onGarden&&active==='home'&&gh>0&&!cinema)forest(clock);
  if(traces.length)cursorTrail(now);
  if(activeArt&&env.aw>0){
    const lastMix=mix;
    if(mix!==goal)mix=clamp(mix+(goal?1:-1)*wall*1.14);
    const smooth=mix*mix*(3-2*mix);
    flow(clock);
    if(smooth>0||lastMix>0||!moving)cloud(clock,smooth*(1-.4*burst));
  }
  if(moving)wake()
}
wake();
})();
