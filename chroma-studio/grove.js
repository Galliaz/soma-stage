/* Stream, leaf fall and guiding lights. The pool is positioned using the
   painted coordinates of the deer's feet and the opening in the trunk. */
(()=>{
'use strict';
const grove=$('grove'),tree=$('tree'),c=$('embers'),p=c.getContext('2d');
const {PI,sin,cos,max,min,abs,floor,exp}=Math,T=PI*2;
const root=document.body,segment=grove.querySelector('#riverPath'),mobile=matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
const pigments=Array.from($('forestPalette').querySelectorAll('b'),b=>b.style.getPropertyValue('--tone'));
$('forestPalette').onclick=()=>palette(['光谱之森','白鹿与红叶，映在湖面深处。',pigments]);
let scrollQueued=false,onPage=true;
function scroll(){
 scrollQueued=false;onPage=root.dataset.page==='home';
 root.classList.toggle('atGrove',onPage&&scrollY<innerHeight*.16);
 if(onPage&&p)request()
}
window.addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(scroll)}},{passive:true});
if(!p){window.addEventListener('studio:route',scroll);scroll();return}
let seed=93711;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const sprites=['#f7b345','#9df9cb','#ff6237','#fff4b5'].map(color=>{
 const a=document.createElement('canvas');a.width=a.height=80;
 const q=a.getContext('2d'),g=q.createRadialGradient(40,40,0,40,40,40);
 for(const [k,col] of [[0,'#fff'],[.058,'#fff7d9'],[.114,color],[.27,color+'66'],[.6,color+'19'],[1,color+'00']])g.addColorStop(k,col);
 q.fillStyle=g;q.fillRect(0,0,80,80);return a
});
const motes=Array.from({length:430},(_,i)=>[random(),random(),random(),i%7?0:1,random()*T]);
const leaves=Array.from({length:37},(_,i)=>[random(),random(),random(),random()*T,i%5]);
const sparks=[],ripples=[],cursor={on:false,x:0,y:0,v:0};
let width,height,dpr,imHeight,sw,sh,offX,offY,dew,raf=0,time=0,prev=0,inView=true,dirty=true;
let mouseX=0,mouseY=0,px=0,py=0,zoom=1,panX=0,panY=0,grade=1,frame=0,sample=0;
function measure(){
 width=grove.clientWidth;height=grove.clientHeight;
 if(!width||!height)return;
 dpr=min(2,devicePixelRatio||1,1900/max(width,height));
 c.width=Math.round(width*dpr);c.height=Math.round(height*dpr);
 p.setTransform(dpr,0,0,dpr,0,0);
 imHeight=tree.clientHeight;
 sw=max(width,imHeight*2);sh=sw/2;
 const pos=getComputedStyle(tree).objectPosition.split(' ').map(parseFloat);
 offX=(width-sw)*pos[0]*.01;offY=(imHeight-sh)*pos[1]*.01;
 dew=min(1.8,max(.7,sh/840));dirty=false
}
function fire(x,y,r,k=0,a=1,n=1){
 if(r<=0||a<=0)return;
 p.globalAlpha=min(1,a);p.drawImage(sprites[k],x-r*n,y-r,2*r*n,r*2)
}
function diamond(x,y,r,a){
 p.globalAlpha=min(1,max(0,a));p.fillStyle='#ffedab';
 p.beginPath();p.moveTo(x,y-r*1.6);p.quadraticCurveTo(x+.13*r,y-r*.12,x+r,y);
 p.quadraticCurveTo(x+.08*r,y+.16*r,x,y+r*1.6);p.quadraticCurveTo(x-.11*r,y+.13*r,x-r,y);
 p.quadraticCurveTo(x-.16*r,y-.1*r,x,y-r*1.6);p.fill()
}
const X=x=>(offX+sw*x-width*.65)*zoom+width*.65+panX,Y=y=>(offY+sh*y-imHeight*.54)*zoom+imHeight*.54+panY;
function circle(x,y,r,stretch,a,color,phase){
 p.globalAlpha=max(0,min(1,a));p.strokeStyle=color;p.lineWidth=1.07*dew;
 for(let i=0;i<3;i++){
   p.beginPath();p.ellipse(x,y,r,r*stretch,0,phase+2.12*i,phase+1.75+2.12*i);p.stroke()
 }
}
function stream(t){
 const x=X(.382),y=Y(.743),trunk=X(.648),spring=Y(.583),end=Y(.691);
 // Drift through the hanging lights. Soft pool rays are added before the surface glints.
 fire(trunk,spring,sh*.27,0,.22+sin(t*1.32)*.053,.72);
 fire(trunk,spring,sh*.145,3,.18+sin(t*.68)*.08,.46);
 fire(x,y-64*dew,sh*.25,3,.115);
 for(let i=0;i<3;i++){
   const u=(t*.165+i/3)%1;
   circle(x,y+3*u,(.013+.145*u)*sw,.081,.41*sin(PI*u),'#ffe299',i+t*.19);
   circle(trunk,end+dew*8,(.013+.105*u)*sw,.068,.32*sin(PI*u),'#ffe2af',i-t*.17);
 }
 for(let i=0;i<rounds(171);i++){
   const [a,b,z,,q]=motes[i],y0=.7+b*b*.24,gloss=sin(t*(2.4+z)+q*6);
   const x0=a*.82+.14+.012*sin(q+t),D=abs(x0-.65);
   if(gloss>.2)fire(X(x0),Y(y0),3+z*dew*9,D<.095?0:i%2?1:3,(gloss-.2)*(1.08-b*.65),3.4)
 }
 // Thin vapour passing over the shoreline
 for(let i=0;i<6;i++){
   const [a,b,z,,q]=motes[75+i];
   fire(X(.15+((a+t*.013)%.8)),Y(.639+b*.057),dew*(60+z*52),1,.071+.028*sin(q+t*.49),5)
 }
}
function rounds(num){return floor(num*grade*(mobile.matches ? .54 : 1))}
const drawLength=segment.getTotalLength();
const knots=Array.from({length:641},(_,i)=>segment.getPointAtLength(drawLength*i/640));
function walk(t){
 if(mobile.matches)return;
 for(let j=0;j<3;j++){
   const f=(t*.063+j/3)%1,pt=knots[Math.round(f*640)];
   fire(pt.x*width/1000,pt.y*height/1000,dew*20,0,.95*sin(f*PI));
   diamond(pt.x*width/1000,pt.y*height/1000,dew*6,sin(f*PI))
 }
}
const maple=new Path2D('M-.02 .32 Q-.26 .49 -.65 .38 L-.41 .25 Q-.75 .2 -1 -.13 L-.76 -.09 -.86 -.28 -.36 -.12 -.57 -.67 -.35 -.55 -.22 -.78 -.12 -.48 0 -1.12 .11 -.52 .28 -.76 .34 -.48 .56 -.58 .35 -.03 .85 -.36 .71 -.14 1 -.19 Q.62 .26 .39 .24 L.62 .44 Q.23 .46 .05 .3 L.1 .97 .03 1 Z');
function foliage(t){
 p.globalCompositeOperation='source-over';
 for(let j=0;j<rounds(leaves.length);j++){
   const [a,b,z,q,k]=leaves[j],f=(t*(.026+z*.079)+b)%1;
   const x=width*(.01+a*.96)+dew*(sin(q+t*.79)*48-f*111),y=imHeight*(f*.94-.11)+dew*sin(q+t*2.5)*5;
   const r=dew*(2.3+z**3*11);
   p.save();p.translate(x,y);p.rotate(t*(.46+z*.4)+sin(q+t*.82)+q);p.scale(r,r*cos(q+t*1.5));
   p.globalAlpha=min(1,max(0,(1-f)*6))*(.47+z*.46);
   p.fillStyle=['#cf3214','#f7962c','#ff672a','#ae230b','#ec5121'][k];p.fill(maple);
   p.strokeStyle='#f89d40';p.lineWidth=.07;p.beginPath();p.moveTo(0,.31);p.lineTo(0,-.79);p.stroke();p.restore();
 }
}
function mists(t){
 for(let i=0;i<rounds(motes.length);i++){
   const [a,b,z,k,q]=motes[i],x=a*width+dew*sin(q+t*.45)*41+px*15*z,y=height*((2+b-t*(.01+.026*z))%1)+py*12*z;
   const wink=.5+.47*sin(q+t*(.75+z*2)),n=cursor.v*max(0,1-Math.hypot(cursor.x-x,cursor.y-y)/163);
   const sx=x+(cursor.x-x)*n*.46,sy=y+(cursor.y-y)*n*.46;
   fire(sx,sy,(2+z**3*15)*dew*(.83+n),k,wink*(.39+.58*z)+.4*n);
   if(i%9===0&&wink>.53)diamond(sx,sy,(1+3.5*z)*dew,wink-.33)
 }
 for(let i=0;i<rounds(70);i++){
   const [a,b,z,,q]=motes[i],l=(b+t*.1)%1,x=X(.325+.533*a),y=Y(.255+l*.34+sin(q)*.055);
   if(l>.08)fire(x,y,dew*(4+z*5),i%5?0:3,sin(PI*l)*.94,.56)
 }
}
function scatter(t){
 for(let j=ripples.length-1;j>=0;j--){
  const [x,y,when]=ripples[j],s=(t-when)/1.65;
  if(s>1){ripples.splice(j,1);continue}
  circle(x,y,dew*(2+160*(1-(1-s)**2)),y>Y(.68) ? .18 : .95,.57*(1-s)**2,'#ffdf99',t);
 }
 for(let i=sparks.length-1;i>=0;i--){
  const [x,y,dx,dy,k,when]=sparks[i],a=t-when;
  if(a>1.5){sparks.splice(i,1);continue}
  fire(x+dx*a,y+dy*a-10*a*a,dew*(8+a*6),k,(1-a/1.5)**2)
 }
}
function allowed(){
 return inView&&onPage&&!document.hidden&&!root.classList.contains('inBark')&&!root.classList.contains('cinema')&&!$('modal').open&&!$('screening').open
}
function request(){
 if(allowed()&&!raf)raf=requestAnimationFrame(paint)
}
function paint(now){
 raf=0;if(!allowed()){prev=0;return}
 if(dirty)measure();if(!width||!height)return;
 const dt=prev?now-prev:16,moving=sculpture.running;
 if(prev&&dt<21&&moving){request();return}
 prev=now;
 if(moving){
   if(dt<150){frame++;sample+=dt;if(frame===30){grade=sample/frame>46 ? .63 : 1;sample=frame=0}}
   time+=min(.07,dt*.001);
   const inertia=1-exp(-dt*.0037);
   px+=(mouseX-px)*inertia;py+=(mouseY-py)*inertia;cursor.v+=(Number(cursor.on)-cursor.v)*inertia;
   zoom=1.022+.009*sin(time*.28);panX=px*width*.0035;panY=py*imHeight*.0035;
   tree.style.transform='translate3d('+panX+'px,'+panY+'px,0) scale('+zoom+')'
 }
 p.clearRect(0,0,width,height);p.globalCompositeOperation='lighter';
 stream(time);mists(time);walk(time);scatter(time);foliage(time);
 if(moving)request()
}
function refresh(){dirty=true;prev=0;scroll()}
new IntersectionObserver(([e])=>{inView=e.isIntersecting;prev=0;request()}).observe(grove);
const spectrumObserver=new IntersectionObserver(([e])=>{
 if(!e.isIntersecting)return;
 spectrumObserver.disconnect();
 if(!sculpture.running||!Element.prototype.animate)return;
 document.querySelectorAll('.lead .typeCell').forEach((letter,j)=>letter.animate([
   {opacity:0,transform:'translateY(23%)',clipPath:'inset(0 100% 0 0)'},
   {opacity:1,transform:'none',clipPath:'inset(0)'}
 ],{duration:720,delay:j*50,easing:'cubic-bezier(.2,.74,.2,1)',fill:'backwards'}))
},{threshold:.26});
spectrumObserver.observe($('stage'));
new ResizeObserver(refresh).observe(grove);
const state=new MutationObserver(()=>{prev=0;request()});
for(const el of [$('modal'),$('screening'),$('prologue')])state.observe(el,{attributes:true,attributeFilter:['open']});
state.observe(root,{attributes:true,attributeFilter:['class']});
for(const name of ['resize','studio:dawn','studio:play','studio:route'])window.addEventListener(name,refresh);
document.addEventListener('visibilitychange',refresh);
grove.addEventListener('pointermove',e=>{
 if(!sculpture.running)return;
 cursor.x=e.clientX;cursor.y=e.clientY+scrollY;cursor.on=true;
 mouseX=cursor.x/width*2-1;mouseY=cursor.y/height*2-1
},{passive:true});
grove.addEventListener('pointerleave',()=>{cursor.on=false;mouseX=mouseY=0});
grove.addEventListener('pointerdown',e=>{
 if(!sculpture.running||e.target.closest('a,button')||e.button!==0)return;
 const x=e.clientX,y=e.clientY+scrollY;
 ripples.push([x,y,time]);if(ripples.length>6)ripples.shift();
 for(let i=0;i<53;i++){
   const a=random()*T,v=10+random()*104;
   sparks.push([x,y,v*cos(a),v*sin(a)*(y>Y(.68) ? .47 : 1),i%4,time])
 }
 if(sparks.length>318)sparks.splice(0,53)
},{passive:true});
scroll()
})();
