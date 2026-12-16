/* One seed, a gilded tree and the opening of the forest.
   All geometry is generated locally, in coordinates relative to the waterline. */
(()=>{
'use strict';
const by=id=>document.getElementById(id);
const shell=by('prologue'),canvas=shell.querySelector('canvas'),type=shell.querySelector('.openingWord'),skip=by('skipGrove');
const p=canvas.getContext('2d'),root=document.body,quiet=matchMedia('(prefers-reduced-motion:reduce)');
if(!p||!shell.showModal)return;
const {sin,cos,PI,min,max,abs,sqrt,pow}=Math,TAU=PI*2,unit=x=>min(1,max(0,x)),smooth=x=>(x=unit(x),x*x*(3-2*x));
let seed=93481;
function rand(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
function ink(n){return ['#f5dfaa','#ffeeb4','#ffa659','#e04e22','#eec07b','#92dfc1'][n]}
const motes=Array.from({length:490},(_,k)=>[rand(),rand(),rand(),rand()*6.28,k%6]);
const twigs=[],tips=[];
function bough(x,y,x1,y1,x2,y2,X,Y,size,time,duration,level,color){
 twigs.push({x,y,x1,y1,x2,y2,X,Y,size,time,duration,level,color});
}
function twig(x,y,direction,len,depth,size,time,tone){
 const a=direction,step=.074+rand()*.177,curve=(rand()-.5)*.63;
 const X=x+len*sin(a),Y=y-len*cos(a);
 bough(x,y,x+.4*len*sin(a+curve),y-.4*len*cos(a+curve),X-.33*len*sin(a-curve),Y+.33*len*cos(a-curve),X,Y,size,time,step,depth,tone);
 if(depth>0){
   const offset=(rand()-.5)*.41;
   for(let at of [-1,1]){
     const side=a*.88+at*(.21+rand()*.67)+offset;
     twig(X,Y,side,len*(.56+rand()*.32),depth-1,size*(.56+.22*rand()),time+step*.91,tone)
   }
 }
 if(depth<=1)for(let i=0;i<(depth?1:3);i++){
   const ang=a+(rand()-.5)*2.8,L=i?rand()*20:1;
   tips.push([X+L*sin(ang),Y-L*cos(ang),time+step+rand()*.23,ang,rand(),rand()<.53?tone:(rand()<.72?rand()<.57?2:3:0)])
 }
}
function sketch(){
 // Twin strands and sprays of contrasting leaves.
 for(let k of [-1,1]){
   for(let j=0;j<8;j++){
     const a=j/8,l=(a-.5)*27;
     bough(l,0,k*(142-69*a),-95+28*a,-k*(106+36*a),-133-30*a,k*(35+42*a),-244+j*2,j===3?7:1.07+rand()*1.3,.84+j*.043,.8+rand()*.22,7,j===3?1:4);
     bough(l,0,k*58,-27,k*(70+rand()*92),10,k*(126+rand()*180),-19+rand()*35,j<3?2.1:.92,.85+rand()*.31,.58+rand()*.46,5,4);
   }
   for(let i=0;i<6;i++){
     const x=k*(25+i*12),Y=-176-i*11;
     const X=k*(204-i*40),Z=-214-i*35;
     bough(x,0,k*(107-4*i),-72,-k*(124-i*27),Y+13,X,Z,2+rand()*2.2,.9+i*.031,.87+i*.064,6,0);
     twig(X,Z,k*(1.18-.25*i),78+rand()*34,5,3.4,1.64+.09*i,i===0?5:i%3===1?3:4)
   }
   twig(k*31,-222,k*.31,122,5,3.9,1.63,k===1?3:0);
 }
 twigs.sort((a,b)=>a.time-b.time)
}
let w,h,r,scale,origin,dark,raf=0,t0,limit,after,visible=false,unfolding=false;
function resize(){
 w=innerWidth;h=innerHeight;r=min(devicePixelRatio||1,2,1750/max(w,h));
 canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);
 scale=min(w*.94,h*.69)/1000;origin=h*(w/h<=.8 ? .555 : .585);
 p.setTransform(r,0,0,r,0,0);
 dark=p.createRadialGradient(w*.5,origin-200*scale,0,w*.5,origin-200*scale,max(w*.66,h*.8));
 dark.addColorStop(0,'#1e4338');dark.addColorStop(.32,'#09241f');dark.addColorStop(.78,'#020d0d');dark.addColorStop(1,'#010707')
}
function glow(x,y,radius,tint,intensity){
 if(intensity<.002||radius<=0)return;
 p.globalAlpha=unit(intensity);
 const g=p.createRadialGradient(x,y,0,x,y,radius);
 g.addColorStop(0,'#fff6cf');g.addColorStop(.09,tint);g.addColorStop(.38,tint+'4c');g.addColorStop(1,tint+'00');
 p.fillStyle=g;p.fillRect(x-radius,y-radius,radius*2,radius*2)
}
function star(x,y,z,c,a){
 p.globalAlpha=unit(a);p.fillStyle=c;p.beginPath();
 p.moveTo(x,y-z*1.55);p.quadraticCurveTo(x+.12*z,y-.1*z,x+z,y);
 p.quadraticCurveTo(x+.12*z,y+.12*z,x,y+z*1.55);p.quadraticCurveTo(x-.12*z,y+.1*z,x-z,y);
 p.quadraticCurveTo(x-.12*z,y-.14*z,x,y-z*1.55);p.fill()
}
function ring(x,y,radius,from,to,width,color,a,ratio=1){
 p.globalAlpha=unit(a);p.lineWidth=width;p.strokeStyle=color;p.beginPath();
 p.ellipse(x,y,radius,radius*ratio,0,from,to);p.stroke()
}
function glade(t){
 const u=smooth((t-.38)/2.5),l=smooth((t-.04)/1.26);
 p.save();p.translate(0,-204);p.rotate(.06*t);
 for(let s of [1,-1]){
  const a=s*PI/2;
  ring(0,0,383,a,a+PI*l,1.3,'#f4cf83',.58);
  ring(0,0,395,a-.35+2*u,a-.35+u*4.73,1.1,'#fff7bc',.37);
  ring(0,0,359,a-.45,a-.45+u*PI*.94,.88,'#73c1a2',.59);
  ring(s*161,0,223,a+PI*.38,a+PI*.38+TAU*u,.7,'#f8d394',.3);
 }
 for(let j=0;j<120;j++){
  let a=j*TAU/120-t*.12,c=cos(a),s=sin(a),b=j%5===0?407:399;
  p.globalAlpha=(j%5?.35:.78)*l;p.strokeStyle='#edce92';p.lineWidth=1.3;
  p.beginPath();p.moveTo(388*c,388*s);p.lineTo(b*c,b*s);p.stroke();
  if(j%15===0){star(383*c,383*s,10,'#fff9cc',l);ring(383*c,383*s,12,0,TAU,1.05,'#e6b570',l)}
 }
 p.restore()
}
function drawTree(t,mirror=false){
 for(const {x,y,x1,y1,x2,y2,X,Y,size,time,duration,level,color} of twigs){
   if(time>t)break;
   const k=unit((t-time)/duration),f=1-k;
   const cx=f*x+k*x1,cy=f*y+k*y1,dx=f*x1+k*x2,dy=f*y1+k*y2;
   const ex=f*cx+k*dx,ey=f*cy+k*dy;
   const tx=f*ex+k*(f*dx+k*(f*x2+k*X)),ty=f*ey+k*(f*dy+k*(f*y2+k*Y));
   p.globalAlpha=mirror ? .24 : level>4 ? .88 : .7;
   p.strokeStyle=ink(level>=4?color:level>1?4:0);
   p.lineWidth=max(1,size);
   p.beginPath();p.moveTo(x,y);p.bezierCurveTo(cx,cy,ex,ey,tx,ty);p.stroke();
   if(k<1&&!mirror&&level>2)star(tx,ty,4+level,'#ffe59b',1-k*.48)
 }
 if(mirror)return;
 const wind=smooth((t-3.2)/1.36);
 for(let i=0;i<tips.length;i++){
   const [x,y,start,a,z,color]=tips[i];
   if(t<start)continue;
   const k=smooth((t-start)/.18),L=(4+z*15)*k;
   const X=x+wind*(x*(.4+z)+190*sin(41*z))+1.8*sin(2*t+z*67),Y=y+wind*(y+176-220*z);
   const u=L*sin(a+t*.2+z*51*wind),v=-L*cos(a+t*.2+z*51*wind);
   p.fillStyle=ink(color);p.globalAlpha=unit((z*.58+.44)*(.84+.2*sin(4*t+z*90)));
   p.beginPath();p.moveTo(X,Y);
   p.quadraticCurveTo(X+u*.75-v*.41,Y+v*.75+u*.41,X+u,Y+v);
   p.quadraticCurveTo(X+u*.38+v*.21,Y+v*.38-u*.21,X,Y);p.fill();
   if(i%9===0&&sin(t*4+z*70)>.25)star(X,Y,k*(5+z*6),'#fff4b5',.89)
 }
}
function water(t){
 const q=t-.87;
 if(q<=0)return;
 for(let i=0;i<7;i++){
   const k=(q-i*.26)*.42;
   if(k>0&&k<1)ring(0,3,40+780*k,0,TAU,1.9*(1-k)+.52,'#f9db8d',.89*(1-k),.079)
 }
 p.save();p.translate(0,7);p.scale(1,-.22);drawTree(t,true);p.restore();
 for(const [x,y,z,b] of motes){
   const m=(x-.5)*1400,B=120*y*y;
   if(abs(m)>q*1230)continue;
   p.globalAlpha=unit(.6+sin(b+t*3)*.46-abs(m)/1100)*.74;p.fillStyle=z>.5?'#f9c578':'#6ebaac';
   p.fillRect(m+9*cos(b+t),B,4+z*43,z*2+.53)
 }
}
function seedLight(t){
 const tr=unit(t/.895),y=-h*.67/scale*(1-tr*tr);
 if(t<1.51){
   const tail=p.createLinearGradient(0,y-390,0,y);tail.addColorStop(0,'#ffeab200');tail.addColorStop(1,'#fff3bb');
   p.fillStyle=tail;p.globalAlpha=1-smooth((t-.88)/.56);p.fillRect(-1.3,y-391,2.6,392);
   for(let i=0;i<61;i++){
     const n=i/61;
     star(sin(n*9+t*8)*n*26,y-n*360,4*(1-n),'#fff1b0',(1-n)*(1-smooth((t-.88)/.46)))
   }
 }
 const impact=Math.exp(-(((t-.98)*6)**2));
 p.save();p.translate(0,y);p.scale(1+impact*7,.13);glow(0,0,241,'#fac06a',.6);p.restore();
 glow(0,y,144+impact*186,'#eda149',.61+impact);
 glow(0,y,53,'#fff1a8',1);
 star(0,y,22+impact*39,'#fff',1)
}
// Align the live opening with the light in the painted tree. The camera eases
// back to its normal position before the mask reaches the edge of the viewport.
let scenery=null;
function returnCamera(){
 if(scenery)scenery.view.style.removeProperty('transform');
 scenery=null
}
function camera(t,x,y){
 const k=1-smooth((t-3.75)/1.22);
 if(k<=0){returnCamera();return}
 if(!scenery){
   const image=by('tree');
   if(!image||!image.clientWidth)return;
   const rect=image.getBoundingClientRect(),iw=max(rect.width,rect.height*2),ih=iw/2;
   const [a,b]=getComputedStyle(image).objectPosition.split(' ').map(parseFloat);
   const tx=rect.left+(rect.width-iw)*a/100+.65*iw,ty=rect.top+(rect.height-ih)*b/100+.56*ih;
   const origin=image.parentElement.getBoundingClientRect();
   scenery={view:image.parentElement,dx:x-tx,dy:y-ty,sx:tx-origin.x-origin.width*.5,sy:ty-origin.y-origin.height*.5}
 }
 const {view,dx,dy,sx,sy}=scenery;
 const z=.64*k;
 view.style.transform='translate3d('+(dx*k-sx*z)+'px,'+(dy*k-sy*z)+'px,0) scale('+(1+z)+')'
}
function aperture(t){
 const a=unit((t-3.59)/1.63),b=smooth(a);
 if(a<=0)return;
 const x=w*.5,y=origin-194*scale,R=1.08*Math.hypot(w*.5,max(y,h-y));
 camera(t,x,y);
 const radius=max(.01,R*(.055*a+.945*pow(b,2.2)));
 p.globalCompositeOperation='destination-out';
 const g=p.createRadialGradient(x,y,radius*.75,x,y,radius*1.09);
 g.addColorStop(0,'#000');g.addColorStop(1,'#0000');p.globalAlpha=1;p.fillStyle=g;p.fillRect(0,0,w,h);
 p.globalCompositeOperation='lighter';
 for(let i=0;i<4;i++)ring(x,y,radius*(.89+.07*i),0,TAU,(i===1?3:.8),i%2?'#ffe8b2':'#88dfc0',.76*(1-b));
 for(let k=0;k<motes.length;k++){
   const [s,v,z,f,c]=motes[k],ang=s*TAU+v*b*.43;
   const d=radius*(.76+v*.68),l=scale*(4+z*16)*b;
   star(x+cos(ang)*d,y+sin(ang)*d,l,ink(c),sin(PI*a)*.88)
 }
 p.globalCompositeOperation='source-over';
 canvas.style.opacity=1-smooth((a-.71)/.29)
}
function paint(t){
 p.setTransform(r,0,0,r,0,0);p.globalAlpha=1;p.globalCompositeOperation='source-over';
 p.fillStyle=dark;p.fillRect(0,0,w,h);
 p.globalCompositeOperation='lighter';
 const bloom=smooth((t-1.7)/1.54);
 for(let i=0;i<motes.length;i++){
   const [x,y,z,b,c]=motes[i],X=x*w+sin(b+t)*14,Y=((y+2-t*(.007+z*.057))%1)*h;
   if(i%11===0)glow(X,Y,3+z*21,ink(c),.4);
   star(X,Y,.5+z*z*2.45,ink(c),.43+.39*cos(b+t*2))
 }
 p.save();p.translate(w/2,origin);p.scale(scale,scale);
 glade(t);glow(0,-302,524,'#f1a856',.19*bloom);
 water(t);
 p.globalCompositeOperation='source-over';
 drawTree(t);
 p.globalCompositeOperation='lighter';seedLight(t);
 const gate=smooth((t-3.04)/.85);
 glow(0,-194,56+gate*379,'#ffc56b',gate*.63);star(0,-194,gate*92,'#fff8cf',gate);
 p.restore();
 aperture(t);
 type.style.opacity=smooth((t-.59)/1.1)*(1-smooth((t-3.44)/.61));
 type.style.transform='translateY('+(1-smooth((t-.59)/1.5))*16+'px) scale('+(1.13-.13*smooth(t/3))+')';
}
function reveal(){
 if(unfolding)return;
 unfolding=true;root.classList.remove('inBark');root.classList.add('revealed');
 window.dispatchEvent(new Event('studio:dawn'));
 after=setTimeout(()=>root.classList.remove('revealed'),1890)
}
function close(fast=true){
 if(!visible)return;
 visible=false;returnCamera();cancelAnimationFrame(raf);clearTimeout(limit);
 root.classList.remove('inBark');
 if(!fast)reveal();else root.classList.remove('revealed');
 if(shell.open)shell.close();
 canvas.width=canvas.height=1;
 window.dispatchEvent(new Event('studio:dawn'))
}
function animate(now){
 if(!visible)return;
 if(t0==null)t0=now;
 const t=(now-t0)/1000;
 if(t>=5.22)return close(false);
 if(t>4.5)reveal();
 paint(t);
 raf=requestAnimationFrame(animate)
}
function play(){
 if(visible)return;
 clearTimeout(after);root.classList.remove('revealed');
 visible=true;unfolding=false;t0=null;
 canvas.style.opacity=1;
 try{
  resize();
  if(!twigs.length)sketch();
  paint(.01);shell.showModal();root.classList.add('inBark');
  skip.focus({preventScroll:true});
  raf=requestAnimationFrame(animate);limit=setTimeout(()=>close(),7600)
 }catch{close()}
}
window.addEventListener('resize',()=>{if(visible){returnCamera();resize()}});
window.addEventListener('pagehide',()=>close());
window.addEventListener('hashchange',()=>close());
window.addEventListener('keydown',e=>{
 if(visible&&['Escape','Enter',' '].includes(e.key)){e.stopImmediatePropagation();e.preventDefault();close()}
},true);
skip.onclick=()=>close();shell.oncancel=e=>{e.preventDefault();close()};
document.addEventListener('DOMContentLoaded',()=>{by('replayGrove').onclick=play});
quiet.addEventListener?.('change',()=>{if(quiet.matches)close()});
if((!location.hash||location.hash==='#home')&&!quiet.matches)play()
})();
