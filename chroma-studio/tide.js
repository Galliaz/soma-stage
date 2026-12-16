// Colour Tide. A family of Bézier curves swept along a moving spine.
// Rendering and PNG export share the same geometry, phase and palette.
function blendHue(from,to,t){
  const a=Object.values(rgb(from)),b=typeof to==='string'?Object.values(rgb(to)):to;
  return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')
}
let tideAnim=0,tideState;
function stopTide(){
  cancelAnimationFrame(tideAnim);tideAnim=0;tideState=null;
}
function cubic(a,b,c,d,z){
  const v=1-z;
  return v*v*v*a+3*v*v*z*b+3*v*z*z*c+z*z*z*d;
}
function drawTide(canvas,state){
  const ctx=canvas.getContext('2d',{alpha:false});
  const {sin,cos,PI}=Math,{t,x,y,palette,points,name}=state;
  const W=1440,H=646;
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=1;
  ctx.fillStyle=blendHue(palette[1],[3,3,12],.94);ctx.fillRect(0,0,W,H);
  function glow(cx,cy,r,c,opacity){
    const g=ctx.createRadialGradient(cx,cy,1,cx,cy,r);
    g.addColorStop(0,c);g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.globalAlpha=opacity;ctx.fillRect(cx-r,cy-r,r*2,r*2)
  }
  ctx.globalCompositeOperation='lighter';
  glow(320+cos(t*.25)*120,310,520,palette[1],.19);
  glow(1040+sin(t*.3)*120,280,510,palette[3],.21);
  glow(1370,240,440,palette[4],.14);
  for(const [a,b,s] of points){
    ctx.fillStyle=palette[Math.floor(a*5)];
    ctx.globalAlpha=(.18+.21*s)*(.81+.19*sin(a*40+t*1.8));
    ctx.beginPath();ctx.arc(a*W+9*sin(t*.5+b*10),b*H+12*cos(t*.26+a*50),.32+1.1*s,0,2*PI);ctx.fill()
  }
  const grad=ctx.createLinearGradient(0,0,W,0);
  palette.forEach((v,i)=>grad.addColorStop(i*.25,v));
  ctx.strokeStyle=ctx.fillStyle=grad;
  for(let layer=0;layer<3;layer++){
    const full=layer===0?115:189;
    const count=Math.round(full*state.quality);
    const p=t*.6+layer*.96,phase=sin(t*.57+layer*.5);
    // Fixed streams share the splines. Their positions survive changes in resolution.
    const streams=49;
    for(let i=0;i<count+streams;i++){
      const stream=i-count;
      const u=stream<0?i/(count-1):stream/(streams-1),v=(u-.5)*2,tau=u*PI*1.25;
      
      const h=320+sin(p+tau)*68+v*62;
      const crest=143+58*sin(tau+1.35+p*.55)+layer*27+78*y;
      const a=360+56*sin(tau+p*.65)+x*65;
      const b=841+168*cos(tau*.7+p*.34)+x*130;
      const tail=268+135*cos(tau*.91+p*.53)+v*48;
      const mid=367+67*cos(p*.94+tau*.6)+78*v-34*y;
      const m1=-105+86*v+20*cos(p+tau),m2=119+96*sin(tau+p)+46*phase;
      const knot=crest+56+117*v;
      if(stream>=0){
        for(let j=0;j<12;j++){
          const k=stream*12+j+layer*733;
          const pos=(k*.61803399*3+t*(.143+.16*(.5+.5*sin(k*4.03))))%3,z=pos%1;
          const X=pos<1?cubic(-35,136,a-92,a+20,z):pos<2?cubic(a+20,a+180,b+17,b+177,z):cubic(b+177,b+305,1278,1480,z);
          const Y=pos<1?cubic(h-80+phase*85,448+108*cos(p+u*1.76),mid-.7*m1,mid,z):pos<2?cubic(mid,mid+m1,knot-m2,knot,z):cubic(knot,knot+.8*m2,tail+150*sin(p*.44+tau),tail,z);
          const py=Y+sin(k*3.59+t*.85)*(7+35*(k%7===0));
          const flash=.5+.5*cos(k*.93+t*2.1),size=.9+flash*1.58;
          ctx.globalAlpha=.36+flash*.64;
          ctx.fillRect(X-size*.5,py-size*.5,size,size);
          if(k%13===0){
            ctx.globalAlpha=.15*flash;
            ctx.fillRect(X-size,py-size,size*2,size*2);
            ctx.globalAlpha=.74*flash;
            ctx.fillRect(X-3*size,py-.48,6*size,.96);
            ctx.fillRect(X-.48,py-3*size,.96,6*size)
          }
        }
        continue
      }
      ctx.beginPath();
      ctx.moveTo(-35,h-80+phase*85);
      ctx.bezierCurveTo(136,448+108*cos(p+u*1.76),a-92,mid-.70*m1,a+20,mid);
      ctx.bezierCurveTo(a+180,mid+m1,b+17,knot-m2,b+177,knot);
      ctx.bezierCurveTo(b+305,knot+.8*m2,1278,tail+150*sin(p*.44+tau),1480,tail);
      const ridge=Math.pow(Math.sin(PI*u),1.2);
      const wire=i%Math.max(7,Math.round(13*state.quality))===0;
      ctx.globalAlpha=(.07+.29*ridge)*(layer===0?.45:1)*(wire?1.45:1)/Math.pow(state.quality,.75);
      ctx.lineWidth=wire?1.05:.76;
      ctx.stroke();
    }
  }
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  const fog=ctx.createLinearGradient(0,0,0,H);
  fog.addColorStop(0,'#06061377');fog.addColorStop(.28,'#06061300');fog.addColorStop(.65,'#06061300');fog.addColorStop(1,'#060613eb');
  ctx.fillStyle=fog;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#ffffff';
  ctx.font='700 19px DM, sans-serif';ctx.fillText('CHROMA STUDIO',54,60);
  ctx.textAlign='right';ctx.font='16px Mono, monospace';ctx.fillText('C O L O R   T I D E',1386,59);
  ctx.textAlign='left';ctx.font='700 44px DM,"PingFang SC","Microsoft YaHei",sans-serif';ctx.fillText(name,52,582,740);
  palette.forEach((c,i)=>{
    const a=886+i*103;ctx.fillStyle=c;ctx.fillRect(a,541,88,21);
    ctx.fillStyle='#ffffffcf';ctx.font='16px Mono,monospace';ctx.fillText(c,a,589);
  });
}
function startTide(){
  const canvas=$('tide');
  let seed=17;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const points=Array.from({length:570},()=>[random(),random(),random()]);
  const compact=canvas.getBoundingClientRect().width<680;
  canvas.width=compact?1000:Math.round(Math.min(2200,Math.max(1440,canvas.clientWidth*(devicePixelRatio||1))));
  canvas.height=Math.round(canvas.width*646/1440);
  const state={t:0,x:0,y:0,name:title,palette:current.slice(),points,quality:compact ? .45 : .83};
  let samples=0,elapsed=0;
  function adapt(dt){
    if(dt<=0||dt>300)return;
    samples++;elapsed+=dt;
    if(samples<20)return;
    if(elapsed/samples>55&&state.quality>.42){
      state.quality=Math.max(.4,state.quality-.16);
      if(canvas.width>1000){canvas.width=1000;canvas.height=449}
    }
    samples=elapsed=0;
  }
  tideState=state;
  let nx=0,ny=0,then=0,playing=document.body.dataset.motion?document.body.dataset.motion==='on':!matchMedia('(prefers-reduced-motion:reduce)').matches;
  function loop(now){
    if(state!==tideState||!playing)return;
    if(now-then>(compact?39:30)){
      adapt(now-then);
      state.t+=Math.min(65,now-then)*.001;
      state.x+=(nx-state.x)*.075;state.y+=(ny-state.y)*.075;
      then=now;drawTide(canvas,state)
    }
    tideAnim=requestAnimationFrame(loop);
  }
  function button(){
    $('freeze').innerHTML=playing?icon('pause')+'暂停':icon('play')+'播放';
    canvas.setAttribute('aria-pressed',playing)
  }
  state.play=on=>{
    playing=on;button();
    cancelAnimationFrame(tideAnim);
    if(playing)tideAnim=requestAnimationFrame(loop)
  }
  function toggle(){if(!playing&&document.body.classList.contains('motionOff'))$('pause').click();else state.play(!playing)}
  canvas.onclick=$('freeze').onclick=toggle;
  canvas.onkeydown=e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle()}
  };
  canvas.onpointermove=e=>{
    const r=canvas.getBoundingClientRect();
    nx=2*(e.clientX-r.left)/r.width-1;ny=2*(e.clientY-r.top)/r.height-1;
  };
  canvas.onpointerleave=()=>{nx=ny=0};
  $('saveFrame').onclick=()=>{
    const out=document.createElement('canvas');out.width=2880;out.height=1292;
    drawTide(out,{...state,quality:1});
    out.toBlob(blob=>{
      if(!blob){toast('此浏览器未能导出画面');return}
      const a=document.createElement('a');a.download='CHROMA_Color_Tide.png';a.href=URL.createObjectURL(blob);
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3500);
    },'image/png')
  };
  drawTide(canvas,state);button();if(playing)tideAnim=requestAnimationFrame(loop)
}

