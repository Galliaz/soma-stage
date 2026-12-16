// One scheduler for visible gallery scenes and the smaller studio illustrations.
(()=>{
'use strict';
const {sin,cos,min,max,PI}=Math;
const mount=document.querySelector('.mountImage');
mount.innerHTML=photo(1,'',true);
const wall=$('screening'),frame=wall.querySelector('.filmFrame'),sheet=$('modal');
const brushInks=['#08e7f4','#7355ff','#cf8aff','#ff72ba','#ffb65a'];
const states=new Map(),visible=new Set();
let stamp=0,request=0,paused=!sculpture.running;
let place=0,elapsed=0,playing=false,token=0,present=null;
const duration=11.5;
const masks='.exposure,.artPrint,.brush,.panorama,video[data-film]';
function brushes({p,w,h,el},t){
  const design=el.dataset.brush,using=design==='lab',art=design==='paper';
  const inks=using?current:brushInks;
  const gradient=p.createLinearGradient(0,0,w,0);
  inks.forEach((c,i)=>gradient.addColorStop(i/4,c));
  p.strokeStyle=p.fillStyle=gradient;
  if(art||using){
    const bands=using?3:2;
    p.lineWidth=max(.8,h*.008);
    for(let band=0;band<bands;band++){
      for(let i=0;i<40;i++){
        const u=i/39,j=i*.055+band*3.9;
        p.beginPath();
        for(let l=0;l<=110;l++){
          const s=l/110,amplitude=art?.29:.23;
          const y=h*(.5+amplitude*sin(s*PI*2.44+t*.86+j)*cos(s*PI*.83+.6*j)+.11*sin(s*14.6-t*.47+j)+.29*(u-.5));
          if(l===0)p.moveTo(0,y);else p.lineTo(s*w,y);
          if(l===(Math.floor(t*(9+i%11)+13*i)%110)){
            p.globalAlpha=.8;
            p.fillRect(s*w,y,h*.018+1,h*.018+1);
          }
        }
        p.globalAlpha=.15+.46*sin(u*PI)**2;p.stroke()
      }
    }
  }else{
    p.save();p.translate(w*.5,h*.5);
    const cloud=design==='island',r=cloud?.43:.39;
    p.globalCompositeOperation='lighter';p.lineWidth=max(.65,w*.001);
    for(let j=0;j<10;j++){
      p.globalAlpha=.07+.012*j;
      p.beginPath();p.ellipse(0,0,w*(r-.018*j),h*(.245+.06*cos(.34*j+t)),.17*sin(t*.46+j*.28)-.1,0,PI*2);p.stroke()
    }
    for(let i=0;i<390;i++){
      const k=i*3.449+t*(.32+(i%13)*.021),z=i*5.743;
      const X=w*(r-.045+.066*cos(z))*cos(k),Y=h*(.335+.099*sin(z))*sin(k)+X*.18*sin(t*.46+z);
      const amp=1+sin(z+t*.95);
      p.globalAlpha=.17+.39*amp;
      p.beginPath();p.arc(X,Y,(.5+amp*.68)*min(1.55,w/400),0,PI*2);p.fill()
    }
    p.restore()
  }
}
function screenAllowed(st){
  if(wall.open)return st.zone===wall;
  if(sheet.open)return st.zone===sheet;
  return !st.zone&&!document.body.classList.contains('cinema')
}
function runFilm(st,yes){
  const el=st.el;
  if(!yes){el.pause();return}
  if(!el.getAttribute('src')&&el.canPlayType('video/webm; codecs="vp9"'))el.src=media('motion2.webm');
  if(el.getAttribute('src'))el.play().catch(()=>{})
}
function mode(st){
  const on=visible.has(st)&&!document.hidden&&screenAllowed(st);
  st.ready=on;
  const moving=on&&(st.zone===wall?playing:!paused)&&!st.el.classList.contains('held');
  st.animate=moving;
  st.el.classList.toggle('sleep',!moving);
  if(st.isFilm)runFilm(st,moving)
}
function param(st){
  const {surface,el}=st;if(!surface)return;
  const width=el.clientWidth,height=el.clientHeight;
  if(!width||!height){st.w=0;return}
  const k=min(devicePixelRatio||1,st.index==null?2:1.6,1792/width,1300/height);
  st.w=Math.round(width*k);st.h=Math.round(height*k);
  if(surface.width!==st.w||surface.height!==st.h){surface.width=st.w;surface.height=st.h}
  if(st.image){
    const pos=getComputedStyle(st.image).objectPosition.split(' ');
    st.fx=(parseFloat(pos[0])||0)/100;
    st.fy=(parseFloat(pos[1])||0)/100
  }
  st.small=width<147;st.dirty=true
}
const sizeWatch=new ResizeObserver(entries=>{
  for(const event of entries){const st=states.get(event.target);if(st&&visible.has(st))param(st)}
  wake()
});
const watch=new IntersectionObserver(items=>{
  for(const {target,isIntersecting} of items){
    const st=states.get(target);if(!st)continue;
    if(isIntersecting){visible.add(st);param(st)}
    else visible.delete(st);
    mode(st)
  }
  wake()
});
function mountOne(el){
  if(states.has(el))return;
  const image=el.querySelector('img'),surface=el.matches('canvas')?el:el.querySelector('canvas');
  const st={el,image,surface,index:image?Number(el.dataset.frame):null,p:surface?.getContext('2d'),zone:el.closest('dialog'),t:0,last:0,dirty:true,isFilm:el.matches('video')};
  states.set(el,st);watch.observe(el);
  if(surface)sizeWatch.observe(el);
  if(image&&!image.complete)image.addEventListener('load',()=>{st.dirty=true;wake()},{once:true})
}
function removeOne(el){
  const st=states.get(el);if(!st||el.isConnected)return;
  if(st.isFilm)runFilm(st,false);
  visible.delete(st);states.delete(el);
  sizeWatch.unobserve(el);watch.unobserve(el)
}
function visit(el,fn){
  if(el.nodeType!==1)return;
  if(el.matches(masks))fn(el);
  el.querySelectorAll(masks).forEach(fn)
}
function refresh(){
  for(const st of visible){mode(st);st.dirty=true}
  wake()
}
const mutations=new MutationObserver(changes=>{
  let change=false;
  for(const rec of changes){
    if(rec.type==='attributes'){change=true;continue}
    rec.removedNodes.forEach(el=>visit(el,removeOne));rec.addedNodes.forEach(el=>visit(el,mountOne))
  }
  if(change)refresh()
});
mutations.observe(document.body,{childList:true,subtree:true});
const attrWatch=new MutationObserver(refresh);
for(const el of [sheet,wall])attrWatch.observe(el,{attributes:true,attributeFilter:['open']});
for(const el of [document.body,$('scene')])attrWatch.observe(el,{attributes:true,attributeFilter:['class']});
all(masks).forEach(mountOne);
const focusOn=el=>el?.focus({preventScroll:true});
function wake(){if(!request&&!document.hidden)request=requestAnimationFrame(tick)}
function tick(now){
  request=0;if(document.hidden)return;
  const dt=stamp?Math.min(.25,(now-stamp)*.001):0;stamp=now;
  let more=false;
  if(wall.open&&playing&&present){
    elapsed+=dt;
    present.style.setProperty('--elapsed',min(1,elapsed/duration));
    if(elapsed>=duration)next(1);
    more=true
  }
  for(const st of visible){
    if(!st.surface||!st.ready||!st.w)continue;
    if(st.animate){
      more=true;st.t+=dt;
      if(!st.dirty&&now-st.last<(st.small?69:32))continue;
    }else if(!st.dirty)continue;
    st.last=now;st.dirty=false;
    const p=st.p;p.clearRect(0,0,st.w,st.h);
    if(st.image)optics(st,st.t);else brushes(st,st.t);
  }
  if(more)wake();else stamp=0
}
function sync(){
  paused=!sculpture.running;
  document.body.dataset.motion=paused?'off':'on';
  $('flowState').innerHTML=icon(paused?'play':'pause',15);
  const label=paused?'播放动效':'暂停动效';
  $('flowState').setAttribute('aria-label',label);$('flowState').title=label;
  if(active==='preview'){
    if(medium==='kinetic')tideState?.play?.(!paused);else $('freeze').sync?.(paused)
  }
  refresh()
}
$('flowState').onclick=()=>$('pause').click();
window.addEventListener('studio:play',sync);
window.addEventListener('studio:ink',refresh);
window.addEventListener('studio:route',refresh);
document.addEventListener('visibilitychange',()=>{stamp=0;refresh()});
sync();
const filmText=wall.querySelector('.filmText'),filmInks=wall.querySelector('.filmInks');
const reel=$('reel');
reel.innerHTML=stories.map(([title],i)=>`<button aria-label="播放${title}" title="${title}" data-frame-index="${i}"><i></i></button>`).join('');
function setPlay(value){
  playing=value;
  wall.classList.toggle('frozen',!value);
  const label=value?'暂停放映':'继续放映';
  $('screenPlay').title=label;$('screenPlay').setAttribute('aria-label',label);
  $('screenPlay').innerHTML=icon(value?'pause':'play',21);
  refresh()
}
function setFit(on){
  wall.classList.toggle('original',on);
  const label=on?'铺满画面':'查看完整画幅';
  $('fitFrame').title=label;$('fitFrame').setAttribute('aria-label',label);
  $('fitFrame').setAttribute('aria-pressed',on);
  $('fitFrame').innerHTML=icon(on?'layout':'expand',19);
  for(const st of visible)if(st.zone===wall)param(st)
}
function project(i){
  const shot=++token;
  place=i;elapsed=0;present=null;
  const [title,en,colors]=stories[i];
  const wrap=document.createElement('div');
  wrap.className='filmShot';wrap.innerHTML=photo(i,title,true);
  const im=wrap.querySelector('img');
  function showSlide(){
    if(shot!==token||!wall.open)return;
    const old=frame.lastElementChild;
    if(old)while(frame.firstElementChild!==old)frame.firstElementChild.remove();
    frame.append(wrap);
    if(old){
      old.classList.add('out');
      setTimeout(()=>old.remove(),1180)
    }
    filmText.innerHTML=`<div class="filmEn">${en}</div><h2>${title}</h2>`;
    filmInks.innerHTML=strip(colors);
    direction.project(filmText,filmInks);
    for(const b of filmInks.querySelectorAll('button')){b.removeAttribute('data-copy');const hex=b.title.slice(-7);b.onclick=()=>copy(hex)}
    const buttons=all('button',reel);
    buttons.forEach((b,j)=>{
      b.classList.toggle('before',j<i);
      b.setAttribute('aria-pressed',j===i);
      b.style.setProperty('--elapsed','0')
    });
    present=buttons[i];elapsed=0;
    wake()
  }
  if(im.decode)im.decode().then(showSlide,showSlide);else showSlide()
}
function next(dir){project((place+dir+stories.length)%stories.length)}
let before=null;
function openGallery(index){
  before=document.activeElement;
  if(sheet.open)sheet.close();
  document.body.classList.add('viewing');
  wall.showModal();setFit(false);setPlay(!paused);project(index);focusOn($('screenPlay'))
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-screen]');
  if(b)openGallery(b.dataset.screen==='start'?offset%stories.length:+b.dataset.screen)
});
reel.onclick=e=>{const b=e.target.closest('button');if(b)project(+b.dataset.frameIndex)};
$('screenBack').onclick=()=>next(-1);$('screenNext').onclick=()=>next(1);
$('screenPlay').onclick=()=>setPlay(!playing);
$('screenExit').onclick=()=>wall.close();
$('fitFrame').onclick=()=>setFit(!wall.classList.contains('original'));
const restore=$('restoreFilm');
function cleanView(on){
  wall.classList.toggle('clean',on);
  restore.hidden=!on;
  for(const bar of wall.querySelectorAll('.filmBar,.filmBase,#reel'))bar.inert=on;
  if(wall.open)focusOn(on?restore:$('cleanView'))
}
$('cleanView').onclick=()=>cleanView(true);
restore.onclick=e=>{if(!swiped||e.detail===0)cleanView(false)};
wall.onclose=()=>{
  cleanView(false);
  ++token;playing=false;present=null;frame.replaceChildren();document.body.classList.remove('viewing');
  if(wall.contains($('toast')))document.body.append($('toast'));
  if(before&&!before.closest('dialog'))focusOn(before);
  refresh()
};
wall.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();next(e.key==='ArrowLeft'?-1:1)
  }else if(e.code==='Space'){e.preventDefault();if(!e.repeat)setPlay(!playing)}
  else if(e.code==='KeyH'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat){e.preventDefault();cleanView(restore.hidden)}
};
let down=null,swiped=false;
wall.addEventListener('pointerdown',e=>{swiped=false;down=(!e.target.closest('button')||restore.contains(e.target))?[e.clientX,e.clientY]:null});
wall.addEventListener('pointerup',e=>{
  if(!down)return;
  const [x,y]=down;down=null;
  if(Math.abs(x-e.clientX)>48&&Math.abs(e.clientY-y)<85){swiped=true;next(x<e.clientX?-1:1)}
});
wall.addEventListener('pointercancel',()=>{down=null});
wall.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||!playing)return;
  frame.style.setProperty('--panX',(e.clientX/innerWidth-.5)*-1.8+'%');
  frame.style.setProperty('--panY',(e.clientY/innerHeight-.5)*-1.7+'%')
},{passive:true});
document.addEventListener('pointermove',e=>{
  const scene=e.target.closest('#scene:not(.kinetic):not(.held)');
  if(!scene||paused||e.pointerType==='touch')return;
  const r=scene.getBoundingClientRect();
  scene.style.setProperty('--lookX',((e.clientX-r.left)/r.width-.5)*18+'deg');
  scene.style.setProperty('--lookY',((e.clientY-r.top)/r.height-.5)*9+'deg')
},{passive:true});
$('scene').onpointerleave=()=>{const s=$('scene').style;s.removeProperty('--lookX');s.removeProperty('--lookY')};
})();
