// A continuously bent, fluted optical surface. The normal is derived from the
// animated parametric mesh so the highlights follow the material as it moves.
const vertex = `#version 300 es
precision highp float;
in vec2 uv;
out vec3 normal;
out vec3 pos;
out vec2 tex;
uniform float time,mode;
uniform vec2 turn;
uniform vec3 framing;
const float tau=6.2831853;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 surface(vec2 st){
 float u=st.x*tau, v=st.y*tau;
 float w=.28*sin(time*.49);
 float a=u*1.5+.57+.23*sin(time*.38)+.13*sin(u*2.+time*.25);
 float tilt=-1.31;
 float lean=.68;
 float depth=.70;
 if(mode==1.){a=u+.71+.32*sin(time*.35);tilt=-1.15;lean=.44;depth=.65;}
 if(mode==2.){a=u*2.+.78+.24*sin(time*.44);tilt=-1.1;lean=.26;depth=.66;}
 vec2 e=vec2(cos(u),sin(u));
 vec2 crossSec=rot(a)*vec2(.67*cos(v),.167*sin(v));
 float r=1.+.117*cos(3.*u+.1+w)+crossSec.x;
 vec3 p=vec3(e*r,depth*sin(2.*u-.54+w)+crossSec.y);
 p.yz=rot(tilt+.097*sin(time*.35)+turn.y)*p.yz;
 p.xz=rot(.10+turn.x+.115*sin(time*.62))*p.xz;
 p.xy=rot(lean+.064*sin(time*.43))*p.xy;
 return p;
}
void main(){
 vec3 p=surface(uv);
 vec2 d=vec2(.00035,0.);
 normal=normalize(cross(surface(uv+d)-surface(uv-d),surface(uv+d.yx)-surface(uv-d.yx)));
 tex=uv;
 pos=p;
 vec3 f=framing.z==0.?vec3(.18,0.,.548):framing;
 gl_Position=vec4((p.xy-f.xy)*f.z*vec2(1.,1.024),-p.z*.28,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 normal;
in vec3 pos;
in vec2 tex;
uniform float time,mode;
out vec4 color;
vec3 spectrum(float t){
 vec3 a=vec3(.10,.88,.96),b=vec3(.055,.264,1.),c=vec3(.4,.08,.97),d=vec3(.99,.15,.59),e=vec3(1.,.285,.046),f=vec3(1.,.81,.18);
 if(mode==1.){a=vec3(.03,.22,.23); b=vec3(.07,.49,.44); c=vec3(.48,.79,.68); d=vec3(.78,.87,.76);e=vec3(.93,.76,.46);f=vec3(.96,.51,.29);}
 if(mode==2.){a=vec3(.14,.06,.45);b=vec3(.36,.15,.86);c=vec3(.73,.42,.96);d=vec3(.91,.78,.99);e=vec3(.38,.73,1.);f=vec3(.18,.97,1.);}
 vec3 col=mix(a,b,smoothstep(.02,.31,t));
 col=mix(col,c,smoothstep(.225,.48,t));
 col=mix(col,d,smoothstep(.405,.68,t));
 col=mix(col,e,smoothstep(.585,.83,t));
 return mix(col,f,smoothstep(.76,1.,t));
}
float g(float x,float p){return exp(-x*x*p);}
float soft(float x,float width){return 1.-smoothstep(width-.04,width+.04,abs(x));}
void main(){
 vec3 n=normalize(normal); if(n.z<0.)n=-n;
 float facing=n.z;
 vec3 r=reflect(vec3(0.,0.,-1.),n);
 float t=.46+.262*pos.x+.151*pos.y+.068*sin(pos.y*3.+pos.x*1.8+time*.4)+.15*n.y-.065*n.x;
 float k=tex.y*112.+.6*sin(tex.x*12.566+time*.17);
 float line=6.283185*k;
 float aa=1.-smoothstep(.28,.95,fwidth(k));
 float fluting=sin(line)*aa;
 float groove=cos(line)*aa;
 vec3 col=spectrum(t+.013*fluting);
 float f=dot(n,normalize(vec3(-.36,.75,1.)));
 float spec=dot(r,normalize(vec3(.68,.4,.57)))+.044*fluting;
 float strip=dot(r,normalize(vec3(-.51,.46,.76)))+.057*fluting;
 float under=dot(r,normalize(vec3(-.14,-.92,.44)))+.062*fluting;
 float edge=1.-facing;
 float shade=.703+.241*f+.21*pos.z-.17*edge;
 shade-=.16*g(1.-length(pos.xy),6.)*(1.-smoothstep(-.55,.22,pos.z));
 col*=max(.18,shade);
 col+=spectrum(t-.23)*.12*edge;
 col+=mix(spectrum(t-.42),vec3(1.),.42)*(.275*g(strip-.78,18.)+.19*g(spec-.21,34.));
 col+=.46*g(spec-.27,520.)+.42*g(strip-.735,430.)+.46*g(under-.74,550.);
 col+=.12*g(under-.6,42.)+.36*g(under-.16,620.)*edge;
 col+=.51*g(facing-.19,290.);
 col+=.064*fluting+.064*groove+.11*g(fluting-.88,40.)*aa;
 col=mix(col,vec3(.92,.94,1.),.62*pow(edge,7.));
 color=vec4(col,1.);
}
`;
// Orthographic bounds of each section ellipse. These keep the piece in
// the picture as the viewer turns it and place the three colour markers.
function getFrame(t,mode,dx,dy) {
  const {sin, cos, hypot}=Math, wave=.28*sin(t*.49);
  const A=[-1.31,-1.15,-1.1][mode]+.097*sin(t*.35)+dy, B=.1+dx+.115*sin(t*.62), C=[.68,.44,.26][mode]+.064*sin(t*.43);
  const ca=cos(A), sa=sin(A), cb=cos(B), sb=sin(B), cc=cos(C), sc=sin(C);
  function rotate(x,y,z) {
    const y1=ca*y-sa*z,z1=sa*y+ca*z, x1=cb*x-sb*z1;
    return [cc*x1-sc*y1,sc*x1+cc*y1,sb*x+cb*z1];
  }
  let x0=10, y0=10, x1=-10, y1=-10;
  const points=[];
  for(let i=0;i<96;i++){
    const u=i*Math.PI/48, a=[u*1.5+.57+.23*sin(t*.38)+.13*sin(u*2+t*.25),u+.71+.32*sin(t*.35),u*2+.78+.24*sin(t*.44)][mode];
    const r=1+.117*cos(3*u+.1+wave);
    const [x,y,z]=rotate(cos(u)*r,sin(u)*r,[.70,.65,.66][mode]*sin(2*u-.54+wave));
    const [ax,ay]=rotate(.67*cos(u)*cos(a),.67*sin(u)*cos(a),.67*sin(a));
    const [bx,by]=rotate(-.167*cos(u)*sin(a),-.167*sin(u)*sin(a),.167*cos(a));
    const w=hypot(ax,bx),h=hypot(ay,by);
    x0=Math.min(x0,x-w);x1=Math.max(x1,x+w);y0=Math.min(y0,y-h);y1=Math.max(y1,y+h);
    points.push([x,y,z,ax,ay,bx,by]);
  }
  const cx=(x0+x1)/2,cy=(y0+y1)/2,f=Math.min(1.82/(x1-x0),1.75/(y1-y0)/1.024);
  const pins=[[.32,.20],[.19,.68],[.81,.48]].map(([tx,ty])=>{
    let sx=0,sy=0,sw=0;
    for(const [x,y,z] of points){
      const X=(x-cx)*f*.5+.5,Y=.5-(y-cy)*f*.512;
      const w=Math.exp(-95*((tx-X)**2+(ty-Y)**2)+z);
      sx+=X*w;sy+=Y*w;sw+=w;
    }
    return [sx/sw,sy/sw]
  });
  return {cx,cy,f,pins,points};
}

const sculpture={running:true,frame:getFrame(0,0,0,0),mode:0,time:0,gl:false};
(()=>{
const art=$('art'),canvas=$('prism'),piece=$('piece'),still=$('still'),film=$('film');
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let gl,draw,running=!reduce.matches,inView=false,req=0,old=0,time=0,dirty=true,width=0,height=0,dpr=1.7;
let x=0,y=0,tx=0,ty=0,dx=0,dy=0,drag=null,swapping=false;
function createScene(){
  const g=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:false});
  if(!g)return;
  const program=g.createProgram();
  for(const [type,source] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
    const sh=g.createShader(type);g.shaderSource(sh,source);g.compileShader(sh);
    if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(sh));
    g.attachShader(program,sh);g.deleteShader(sh);
  }
  g.linkProgram(program);
  if(!g.getProgramParameter(program,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(program));
  g.useProgram(program);g.enable(g.DEPTH_TEST);
  const u=240,v=92,points=[],indices=[];
  for(let i=0;i<=u;i++)for(let j=0;j<=v;j++){
    points.push(i/u,j/v);
    if(i&&j){const k=i*(v+1)+j;indices.push(k-v-2,k-1,k,k,k-v-1,k-v-2)}
  }
  const loc=g.getAttribLocation(program,'uv');
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(points),g.STATIC_DRAW);
  g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,2,g.FLOAT,false,0,0);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),g.STATIC_DRAW);
  const [tm,mo,ro,fr]=['time','mode','turn','framing'].map(k=>g.getUniformLocation(program,k));
  gl=g;
  draw=(frame)=>{
    sculpture.frame=frame;sculpture.time=time;
    g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    g.uniform1f(tm,time);g.uniform1f(mo,artMode);g.uniform2f(ro,x,y);
    g.uniform3f(fr,frame.cx,frame.cy,frame.f);
    g.drawElements(g.TRIANGLES,indices.length,g.UNSIGNED_SHORT,0);
    still.hidden=true;
    sculpture.reflect?.(canvas);
  };
}
try{createScene()}catch{gl=null}
const pinNodes=[],edges=[],pos=[];
function labels(){
  sculpture.mode=artMode;sculpture.frame=getFrame(0,artMode,0,0);sculpture.time=0;
  sculpture.gl=!!gl;
  const [name,,colors]=spectra[artMode];
  $('artEnglish').textContent=spectra[artMode][1];
  $('artTitle').textContent=name;$('artSwatch').innerHTML=colors.map(c=>`<i style="background:${c}"></i>`).join('');
  $('index').innerHTML=`<b>0${artMode+1}</b> / 03`;
  const picked=[colors[2],colors[0],colors[4]];
  $('pins').innerHTML='<svg aria-hidden="true"><path/><path/><path/></svg>'+picked.map((c,i)=>`<span class="pin-dot" style="--c:${c}"></span><button class="pin p${i}" style="--c:${c}" aria-label="查看色彩 ${c}">${c}</button>`).join('');
  all('.pin').forEach((el,i)=>{el.onclick=()=>colorView(picked[i]);pinNodes[i]=el.previousElementSibling;edges[i]=all('path',$('pins'))[i]});
  $('dragHint').textContent=gl?'拖动旋转 · 点击取色':'左右滑动切换 · 点击取色';
  canvas.setAttribute('aria-label',$('dragHint').textContent+'，按回车查看色板');
  still.alt=name+' · 三维光谱丝带';still.src='assets/prism'+artMode+'.webp';
  art.closest('.stage').dataset.mode=artMode;
  window.dispatchEvent(new Event('studio:prism'));
  if(!gl)fallback();
  resize();
}
function place(pins){
  for(let i=0;i<3;i++){
    const [X,Y]=pins[i],px=X*width,py=Y*height;
    pinNodes[i].style.left=px+'px';pinNodes[i].style.top=py+'px';
    const [a,b]=pos[i];
    edges[i].setAttribute('d',`M${a} ${b} L${px} ${py}`);
  }
}
function resize(){
  width=art.clientWidth;height=art.clientHeight;
  if(!width||!height)return;
  if(gl){
    const scale=Math.min(dpr,1440/width);
    const w=Math.round(width*scale),h=Math.round(height*scale);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
  }
  all('.pin').forEach((p,i)=>{pos[i]=[p.offsetLeft+p.offsetWidth*(i===2?.18:.82),p.offsetTop+p.offsetHeight*.55]});
  dirty=true;place(getFrame(time,artMode,x,y).pins);wake()
}
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();gl=null;still.hidden=false;time=x=y=dx=dy=0;labels();
});
function fallback(){
  still.hidden=false;film.hidden=true;
  if(film.canPlayType('video/webm; codecs="vp9"')&&(running||!reduce.matches)){
    film.onplaying=()=>{film.hidden=false;still.hidden=true};
    film.onerror=()=>{film.hidden=true;still.hidden=false};
    film.src='assets/motion'+artMode+'.webm';
  }
}
function canRun(){return active==='home'&&inView&&!document.hidden&&!$('modal').open&&!$('screening').open}
function wake(){
  if(!gl){
    if(canRun()&&running&&film.hasAttribute('src'))film.play().catch(()=>{});else film.pause();
    return;
  }
  if(canRun()&&!req)req=requestAnimationFrame(tick)
}
let cost=0,count=0;
function tick(now){
  req=0;
  if(!canRun()||!gl){old=0;return}
  const delta=old?now-old:16;
  if(delta<16&&running){wake();return}
  old=now;
  if(delta<220&&running){
    cost+=delta;count++;
    if(count>=38){if(cost/count>36&&dpr>1.13){dpr=Math.max(1.12,dpr-.25);resize()}cost=count=0}
  }
  if(running)time+=Math.min(delta,60)*.00105;
  x+=(dx+tx-x)*.095;y+=(dy+ty-y)*.095;
  if(dirty||running||drag||Math.abs(dx+tx-x)+Math.abs(dy+ty-y)>.0003){
    const frame=getFrame(time,artMode,x,y);
    draw(frame);place(frame.pins);dirty=false;
    if(running||drag||Math.abs(dx+tx-x)+Math.abs(dy+ty-y)>.0003)wake()
  }
}
function sample(e){
  const rect=canvas.getBoundingClientRect(),u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height;
  let px;
  if(gl){
    draw(getFrame(time,artMode,x,y));px=new Uint8Array(4);
    gl.readPixels(Math.floor(u*canvas.width),Math.floor((1-v)*canvas.height),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
  }else{
    try{
      const buf=document.createElement('canvas');buf.width=buf.height=1;
      const ctx=buf.getContext('2d'),im=film.hidden?still:film;
      ctx.drawImage(im,-u*900,-v*720,900,720);px=ctx.getImageData(0,0,1,1).data;
    }catch{return palette(spectra[artMode])}
  }
  if(px[3]>90)colorView('#'+Array.from(px.slice(0,3),c=>c.toString(16).padStart(2,'0')).join('').toUpperCase());
  else window.dispatchEvent(new CustomEvent('studio:wave',{detail:{x:e.clientX,y:e.clientY}}))
}
canvas.onpointerdown=e=>{
  if(e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,a:dx,b:dy,moved:false};canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove=e=>{
  if(!drag)return;
  const xx=e.clientX-drag.x,yy=e.clientY-drag.y;
  if(Math.abs(xx)+Math.abs(yy)>6)drag.moved=true;
  if(gl&&drag.moved){art.classList.add('dragging');dx=drag.a-xx/width*4.5;dy=drag.b-yy/height*3;wake()}
};
canvas.onpointerup=e=>{
  if(!drag)return;
  if(!drag.moved&&art.classList.contains('atomized')){window.dispatchEvent(new CustomEvent('studio:wave',{detail:{x:e.clientX,y:e.clientY}}))}
  else if(!drag.moved)sample(e);
  else if(!gl&&Math.abs(e.clientX-drag.x)>38)change(e.clientX<drag.x?1:-1);
  canvas.onpointercancel()
};
canvas.onpointercancel=()=>{drag=null;art.classList.remove('dragging');wake()};
canvas.onkeydown=e=>{
  if(e.key==='Enter'){palette(spectra[artMode]);return}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();change(e.key==='ArrowRight'?1:-1)}
};
window.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||!running||drag||!gl||!canRun())return;
  tx=(e.clientX/innerWidth-.5)*.29;ty=(e.clientY/innerHeight-.5)*.21;
},{passive:true});
let requested=0;
function change(n){
  requested=(requested+n+3)%3;
  if(swapping)return;
  const transition=running&&!reduce.matches;
  swapping=true;
  if(transition)art.classList.add('changing');
  setTimeout(()=>{
    artMode=requested;dx=dy=x=y=tx=ty=time=0;
    labels();wake();art.classList.remove('changing');swapping=false
  },transition?390:0)
}
$('prev').onclick=()=>change(-1);$('next').onclick=()=>change(1);
$('artInfo').onclick=()=>palette(spectra[artMode]);
function player(){
  sculpture.running=running;document.body.classList.toggle('motionOff',!running);
  window.dispatchEvent(new Event('studio:play'));
  const name=running?'暂停动画':'播放动画';
  $('pause').title=name;$('pause').setAttribute('aria-label',name);$('pause').innerHTML=icon(running?'pause':'play',15);
  art.classList.toggle('paused',!running);
  document.querySelector('.lead em').style.animationPlayState=running?'running':'paused';
  if(!running){dx=x;dy=y;tx=ty=0}
  old=0;wake();
}
$('pause').onclick=()=>{
  running=!running;
  if(running&&!gl&&!film.hasAttribute('src')){
    film.onplaying=()=>{film.hidden=false;still.hidden=true};film.src='assets/motion'+artMode+'.webm';
  }
  player()
};
// The non-WebGL movie was rendered from the same geometry over a nine-second loop.
if('requestVideoFrameCallback' in film){
  function follow(now,meta){
    if(!gl&&!film.hidden&&width){
      sculpture.time=2.7*Math.sin(meta.mediaTime*2*Math.PI/9);
      sculpture.frame=getFrame(sculpture.time,artMode,0,0);place(sculpture.frame.pins)
    }
    film.requestVideoFrameCallback(follow)
  }
  film.requestVideoFrameCallback(follow)
}
reduce.addEventListener('change',event=>{
  if(event.matches&&running){running=false;player()}
});
labels();player();
new ResizeObserver(resize).observe(art);
document.fonts.ready.then(resize);
new IntersectionObserver(([e])=>{inView=e.isIntersecting;wake()}).observe(art);
new MutationObserver(wake).observe($('screening'),{attributes:true,attributeFilter:['open']});
new MutationObserver(wake).observe($('modal'),{attributes:true,attributeFilter:['open']});
window.addEventListener('studio:route',resize);document.addEventListener('visibilitychange',wake);
})();

