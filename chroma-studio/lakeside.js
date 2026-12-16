/* Light reflected in the lake. Reuse the current frame from the existing
   WebGL ribbon or its video fallback. Keep the water surface low resolution. */
(()=>{
'use strict';
const {cos,sin,PI,round,min,max,abs}=Math,TAU=PI*2;
const stage=$('stage'),gallery=$('gallery'),body=document.body,pool=$('ribbonPool'),film=$('film'),still=$('still');
const scenes=[stage,gallery].map((node,i)=>{
 const canvas=node.querySelector('.lakeDust');
 return {node,canvas,ctx:canvas.getContext('2d'),index:i,near:false,w:0,h:0,t:i*9}
});
let seed=52191;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const stars=Array.from({length:295},(_,i)=>[rand(),rand(),rand(),rand()*TAU,i%6]);
const light=['#f8c369','#90f7d5','#f7d78c','#fff2ae','#f5b648','#fc6a1d'].map(color=>{
 const sprite=document.createElement('canvas');sprite.width=sprite.height=60;
 const p=sprite.getContext('2d'),grad=p.createRadialGradient(30,30,0,30,30,30);
 grad.addColorStop(0,'#fffbd3');grad.addColorStop(.09,color);grad.addColorStop(.23,color+'75');grad.addColorStop(.62,color+'13');grad.addColorStop(1,color+'00');
 p.fillStyle=grad;p.fillRect(0,0,60,60);return sprite
});
const maple=new Path2D('M0 .27L-.63 .4-.35 .22-.98-.09-.62-.1-.81-.4-.28-.08-.45-.68-.14-.31 0-1.1 .16-.39 .48-.75 .34-.16 .77-.44 .72-.19 .98-.2 .36 .24 .67 .41 .08 .28 .11 .96 .035 .94Z');
const clamp=x=>max(0,min(1,x));
const glow=(p,x,y,r,k,a,wide=1)=>{
 p.globalAlpha=clamp(a);
 p.drawImage(light[k],x-r*wide,y-r,r*wide*2,2*r)
};
function ring(p,x,y,r,depth,c,a,t){
 p.beginPath();p.strokeStyle=c;p.globalAlpha=clamp(a);p.lineWidth=1.1;
 const at=t*.31;
 p.ellipse(x,y,r,r*depth,0,at,at+PI*.96);p.stroke();
 p.beginPath();p.ellipse(x,y,r,r*depth,0,at+PI,at+PI*1.89);p.stroke()
}
const hovered={on:false,x:0,y:0};
let artX=.69,artY=.765,nodes=[],samples=[];
function surface(el,ribbon=false){
 const can=ribbon?el:el.querySelector('.pool'),ctx=can.getContext('2d');
 const temp=document.createElement('canvas');temp.width=can.width;temp.height=can.height;
 return {el,can,ctx,temp,g:temp.getContext('2d'),ribbon,last:-1e5,filled:false}
}
const ribbon=surface(pool,true),track=$('mirrors');
let narrow=false;
function soften(s,frame){
 if(!frame||!s.g)return;
 const {g,temp:{width:w,height:h}}=s;
 const W=frame.videoWidth||frame.naturalWidth||frame.width,H=frame.videoHeight||frame.naturalHeight||frame.height;
 if(!W||!H)return;
 g.clearRect(0,0,w,h);
 g.save();g.translate(0,h);g.scale(1,-1);
 if(s.ribbon)g.drawImage(frame,0,0,w,h);
 else{
  const aspect=s.el.clientWidth/max(1,s.el.clientHeight),cw=min(W,H*aspect),ch=min(H,W/aspect),pos=getComputedStyle(frame).objectPosition.split(' ').map(parseFloat);
  g.drawImage(frame,(W-cw)*pos[0]/100,(H-ch)*pos[1]/100,cw,ch,w*.075,0,w*.85,h);
  // A shadow around the reflection follows the narrow gilded rim.
  g.globalCompositeOperation='destination-in';
  const shade=g.createLinearGradient(0,0,w,0);
  [[0,'#0000'],[.09,'#0000'],[.23,'#000'],[.77,'#000'],[.91,'#0000'],[1,'#0000']].forEach(a=>shade.addColorStop(...a));
  g.fillStyle=shade;g.fillRect(0,0,w,h)
 }
 g.restore();s.filled=true
}
function ripple(s,t){
 if(!s.filled||!s.ctx)return;
 const {ctx:p,temp:im,can:{width:w,height:h}}=s;
 p.clearRect(0,0,w,h);
 for(let i=0;i<h;i+=2){
   const d=i/h,x=(sin(t*3+i*.49)+1.7*cos(t*1.92+i*.78)+cos(t*2.55+i*i*.013))*(1.5+4*d);
   const y=clamp((d*.83+.055)+.055*sin(3.8*t+i*.57));
   p.globalAlpha=.68+.29*sin(i*37+t*4.2);
   p.drawImage(im,0,round(y*(h-3)),w,3,x-3,i,w+6,2);
 }
}
sculpture.reflect=frame=>{
 const stamp=performance.now();
 if(!scenes[0].near||stamp-ribbon.last<74)return;
 ribbon.last=stamp;soften(ribbon,frame)
};
function inspectPanes(){
 narrow=false;
 nodes=all('.portal',track);
 samples=nodes.map(node=>surface(node));
 for(const [i,card] of nodes.entries()){
   const photo=card.querySelector('img');
   const capture=()=>{if(card.isConnected&&card.clientWidth&&photo.naturalWidth){soften(samples[i],photo);wake()}};
   if(photo.complete)capture();else photo.addEventListener('load',capture,{once:true});
   card.addEventListener('pointermove',e=>{
    if(!sculpture.running||e.pointerType==='touch')return;
    const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    card.style.setProperty('--turnX',(x*9).toFixed(1)+'deg');
    card.style.setProperty('--turnY',(-y*7).toFixed(1)+'deg')
   });
   card.addEventListener('pointerleave',()=>{card.style.removeProperty('--turnX');card.style.removeProperty('--turnY')})
 }
 measure()
}
function measure(){
 for(const s of scenes){
  const {node,ctx,canvas,index}=s;
  if(!ctx||!node.clientWidth)continue;
  const r=node.getBoundingClientRect(),w=s.w=node.clientWidth,h=s.h=node.clientHeight;
  const dpr=min(devicePixelRatio||1,1.5,1680/max(w,h));
  if(canvas.width!==round(w*dpr)||canvas.height!==round(h*dpr)){
    canvas.width=round(w*dpr);canvas.height=round(h*dpr)
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(index===0){
    const rect=$('art').getBoundingClientRect();
    artX=(rect.x-r.x+rect.width*.5)/w;artY=(rect.y-r.y+rect.height*.96)/h;
    s.basins=[[artX,artY,min(rect.width*.48,w*.26),'#fee099']];
  }else{
    const scrollable=track.scrollWidth>track.clientWidth+3;
    if(!narrow&&scrollable)track.scrollLeft=(track.scrollWidth-track.clientWidth)*.5;
    narrow=scrollable;
    const center=track.scrollLeft+track.clientWidth/2;
    let focus=nodes[1],distance=Infinity;
    s.basins=nodes.map((el,i)=>{
     // Use the final pane geometry even while the glass animates into place.
     const x=el.offsetLeft+el.offsetWidth/2,dist=abs(x-center);
     if(narrow&&dist<distance){focus=el;distance=dist}
     const img=el.querySelector('img');
     if(!samples[i].filled&&img.naturalWidth)soften(samples[i],img);
     return [(track.offsetLeft+x-track.scrollLeft)/w,(track.offsetTop+el.offsetTop+el.offsetHeight*.962)/h,el.offsetWidth*.62,el.style.getPropertyValue('--lantern')||'#ffcb70']
    });
    if(focus){
      offset=Number(focus.dataset.world);
      for(const el of nodes)el.classList.toggle('inFocus',el===focus)
    }
  }
 }
 wake()
}
function render({ctx:p,w,h,index,t,basins,node}){
 if(!w||!h||!p)return;
 const factor=min(1.65,max(.7,h/825)),count=w<800?120:265;
 p.clearRect(0,0,w,h);p.globalCompositeOperation='lighter';
 const mouse=hovered.on&&hovered.node===node;
 for(let i=0;i<count;i++){
   const [a,b,z,k,col]=stars[i],speed=.012+.043*z;
   const x=a*w+31*cos(k+t*.5),y=((b+500-t*speed)%1)*h;
   const wink=.53+.47*sin(k+t*(.9+z*2));
   const pull=mouse ? .6*clamp(1-Math.hypot(hovered.x-x,hovered.y-y)/150):0;
   glow(p,x+pull*(hovered.x-x),y+pull*(hovered.y-y),factor*(2+z*z*14)*(1+pull),col,(.45+z*.42)*wink+pull*.3);
   if(i%3===0){
    const q=.72+b*.21;
    glow(p,w*a,h*q,2+z*6,col,.44*wink,4)
   }
 }
 for(const [n,[ax,ay,r,c]] of (basins||[]).entries()){
    if(ax<-.3||ax>1.3)continue;
    const x=ax*w,y=ay*h;
    glow(p,x,y,h*.043,index?0:1,.44,5.1);
    for(let j=0;j<4;j++){
      let f=(t*.168+n*.13+j*.25)%1;
      ring(p,x,y+f*r*.032,(.09+.91*f)*r,.085,c,.57*sin(f*PI),t+j*5)
    }
    for(let i=0;i<40;i++){
      const [a,b,z,q]=stars[i+n*40];
      glow(p,x+(a-.5)*1.6*r+7*sin(q+t*.88),y+(.7*b-.12)*r*.27,z*8+2,i%7===0?1:2,(.46+.4*cos(i+t*3.2))*(1-b*.62),2.7)
    }
 }
 for(let i=0;i<4;i++){
   const [a,b,z,f]=stars[80+i];
   glow(p,w*((a+.014*t)%1),h*(.62+b*.093),36+z*42,1,.068+sin(t*.4+f)*.022,6)
 }
 p.globalCompositeOperation='source-over';
 for(let i=0;i<(w<800?13:29);i++){
    const [a,b,z,q,k]=stars[201+i],f=(t*(.045+.044*z)+b)%1;
    const x=w*a+cos(t*.85+q)*48+f*89-43,y=f*h*.94-18;
    const r=factor*(3+z**3*9);
    p.save();p.translate(x,y);p.rotate(t*.84+sin(t*.94+q)+q);p.scale(r,r*cos(t*1.39+q));
    p.globalAlpha=(.52+.37*z)*clamp(f*9)*clamp((1-f)*5);
    p.fillStyle=['#ee6332','#d68631','#db3921','#ee551c','#fdb648','#a7371a'][k];p.fill(maple);
    p.strokeStyle='#ffbe4f';p.lineWidth=.057;p.beginPath();p.moveTo(.03,.24);p.lineTo(0,-.91);p.stroke();p.restore()
 }
}
let raf=0,previous=0;
function allowed(){return !document.hidden&&body.dataset.page==='home'&&!$('screening').open&&!$('modal').open&&!$('prologue').open&&scenes.some(s=>s.near)}
function wake(){if(!raf&&allowed())raf=requestAnimationFrame(draw)}
function draw(now){
 raf=0;
 if(!allowed()){previous=0;return}
 const dt=previous?now-previous:50,play=sculpture.running;
 if(dt<32&&play){wake();return}
 previous=now;
 for(const s of scenes){
  if(!s.near||s.index&&body.classList.contains('cinema'))continue;
  if(play)s.t+=min(.1,dt*.001);
  render(s);
  if(s.index)samples.forEach(a=>ripple(a,s.t));
  else{
   if(!sculpture.gl&&(!ribbon.filled||now-ribbon.last>85)){soften(ribbon,!film.hidden&&film.readyState>1?film:still);ribbon.last=now}
   ripple(ribbon,s.t)
  }
 }
 if(play)wake()
}
let resizeRequest=0;
function queueMeasure(){if(!resizeRequest)resizeRequest=requestAnimationFrame(()=>{resizeRequest=0;measure()})}
const observer=new IntersectionObserver(entries=>{
 for(const e of entries){
   const s=scenes.find(q=>q.node===e.target);s.near=e.isIntersecting;
   s.node.classList.toggle('offLake',!s.near)
 }
 previous=0;queueMeasure()
});
const size=new ResizeObserver(queueMeasure);
for(const s of scenes){
 observer.observe(s.node);size.observe(s.node);
 s.node.addEventListener('pointermove',e=>{
    const r=s.node.getBoundingClientRect();
    hovered.on=true;hovered.node=s.node;hovered.x=e.clientX-r.x;hovered.y=e.clientY-r.y
 },{passive:true});
 s.node.addEventListener('pointerleave',()=>hovered.on=false)
}
for(const name of ['studio:route','studio:play','studio:dawn','resize'])window.addEventListener(name,queueMeasure);
document.addEventListener('visibilitychange',queueMeasure);
const restore=new MutationObserver(queueMeasure);
for(const el of [$('prologue'),$('modal'),$('screening')])restore.observe(el,{attributes:true,attributeFilter:['open']});
track.addEventListener('scroll',queueMeasure,{passive:true});
still.addEventListener('load',()=>{if(!sculpture.gl){ribbon.last=-1e5;wake()}});
window.addEventListener('studio:gallery',inspectPanes);
inspectPanes()
})();
