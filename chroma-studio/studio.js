'use strict';
const $=id=>document.getElementById(id), all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const paths={
  spark:'M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6M19 16v5m-2.5-2.5h5',
  folder:'M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 9h18',
  sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',down:'m6 9 6 6 6-6',pause:'M9 5v14m6-14v14',play:'M7 5v14l11-7Z',
  close:'M6 6l12 12M6 18 18 6',menu:'M3 7h18M3 16h18',
  heart:'M20.7 5.9C18 3 14.5 4 12 6.7 9.5 4 6 3 3.3 5.9.1 9.5 2 13.3 5 16l7 5.5 7-5.5c3-2.7 4.9-6.5 1.7-10.1Z',
  photo:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l5-5 4 4 3-3 6 6M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  layers:'m2 8 10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  layout:'M3 4h18v16H3ZM3 9h18m-12 0v11',chart:'M4 20v-8m6 8V4m6 16V9m5 11v-5',
  copy:'M8 8h13v13H8zM4 15H3V3h12v1',code:'m7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18',
  mount:'M2 20 12 4l10 16H2ZM8 11l3 2 3-3 2 1',
  refresh:'M20.5 10A8.6 8.6 0 0 0 5 7L3 10m0-6v6h6m-5.5 4A8.6 8.6 0 0 0 19 17l2-3m0 6v-6h-6',
  shuffle:'M4 6h3c6 0 5 12 11 12h3m-3-3 3 3-3 3M4 18h3q2 0 3-2M14 9q2-3 4-3h3m-3-3 3 3-3 3',
  save:'M12 3v12m-4-4 4 4 4-4M3 15v5h18v-5',
  note:'M5 3h14v18H5ZM9 8h6m-6 4h6m-6 4h4',
  expand:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',
  bin:'M3 6h18m-15 0 1 15h10l1-15m-9 0V3h6v3m-5 4v7m4-7v7',
  check:'m4 12 5 5L20 6'
};
function icon(name,size=18){
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="${name==='pause'?3:1.75}" fill="${name==='play'?'currentColor':'none'}"><path d="${paths[name]}"/></svg>`;
}
all('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const stories=[
 ['落日云海','Sunset Reverie',['#70466D','#B77CAC','#F08C9F','#FF825D','#FFD498'],0],
 ['青山入雾','Misty Peaks',['#132F32','#275853','#4C8B8B','#98BEB3','#D8E4DD'],1],
 ['日光构成','Solar Geometry',['#143E7E','#317BC4','#AF3917','#F46B21','#FFA942'],2],
 ['琉璃梦境','Liquid Lilac',['#421F6F','#835CB0','#AD93CB','#C4C8FE','#F9D6EB'],3],
 ['烘焙时光','Slow Roast',['#2F1916','#673824','#9B5B33','#DA9C6A','#F4DBBF'],4],
 ['深蓝潮汐','Ocean Drift',['#03223C','#034C72','#077E95','#52B1C3','#D6E7F0'],5]
];
const spectra=[
 ['流光溢彩','Spectral Flow',['#21D6E9','#365BFF','#9146F7','#FF529D','#FF8A37']],
 ['松间晨雾','Jade Mist',['#10403A','#238B86','#70D4AE','#DDEAC9','#FFAD65']],
 ['极光幻境','Aurora Veil',['#2F1874','#633BE9','#B082FA','#8BC3FF','#42E7FF']]
];
const prompts=[
 ['新中式茶文化海报','清雅 · 东方美学','新中式茶文化海报，清雅克制，以深绿为主，避免艳俗。',1,'poster'],
 ['未来科技网页','理性 · 数字质感','为科技品牌设计一款官网，希望充满未来感，文字清晰。',3,'web'],
 ['独立咖啡包装','温暖 · 复古手作','为独立咖啡店设计包装，温暖、复古、有手作质感。',4,'pack'],
 ['春季通勤穿搭','清新 · 轻盈','春季服装搭配，希望轻盈清新，适合日常通勤。',0,'fashion']
];
const catalog=[...stories,...STYLES,...spectra];
const names={home:'首页',advisor:'AI 配色顾问',lab:'色彩实验室',preview:'场景预览',trad:'中国传统色',styles:'风格图鉴',projects:'我的项目',process:'创作过程档案'};
let active='home',current=[...spectra[0][2]],title=spectra[0][0],selected=0,scheme='',medium='kinetic',artMode=0;
const inks=h=>lum(h)>.185?'#13131a':'#fff';
const same=(a,b)=>a.join()===b.join();
const read=(k,init)=>{try{return JSON.parse(localStorage.getItem(k))??init}catch{return init}};
const persist=(k,o)=>{try{localStorage.setItem(k,JSON.stringify(o));return true}catch{toast('浏览器未能保存数据，请在离开前导出备份');return false}};
const validPalette=x=>x&&Array.isArray(x.colors)&&x.colors.length===5&&x.colors.every(c=>typeof c==='string'&&validHex(c));
const clean=x=>({title:String(x.title||'未命名色板'),colors:x.colors.map(c=>norm(c.trim())),created:String(x.created||''),note:String(x.note||'')});
const list=v=>Array.isArray(v)?v:[];
let projects=list(read('chromaV4Projects',[])).filter(validPalette).map(clean), logs=list(read('chromaV5Logs',[])), historyItems=list(read('chromaV5Chats',[]));
function toast(s){
  const root=$('screening').open?$('screening'):$('modal').open?$('modal'):document.body;
  if($('toast').parentNode!==root)root.append($('toast'));
  $('toast').textContent=s;$('toast').classList.add('visible');
  clearTimeout(toast.id);toast.id=setTimeout(()=>$('toast').classList.remove('visible'),2300)
}
async function copy(s){
  try{await navigator.clipboard.writeText(s)}
  catch{
    const a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;left:0;opacity:0';
    ($('screening').open?$('screening'):$('modal').open?$('detail'):document.body).append(a);a.select();
    let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();
    if(!ok){window.prompt('请手动复制',s);return}
  }
  toast(s.startsWith('#')?'已复制 '+s:'已复制 CSS 变量');
}
function strip(colors,plain=false){
  return '<div class="strip">'+colors.map(c=>plain?`<i style="background:${c}"></i>`:`<button style="background:${c}" data-copy="${c}" title="复制 ${c}" aria-label="复制 ${c}"></button>`).join('')+'</div>';
}
function show(html){
  if($('modal').contains($('toast')))document.body.append($('toast'));
  $('detail').innerHTML=html;
  if(!$('modal').open)$('modal').showModal();
  $('modal').scrollTop=0;document.body.classList.add('locked');
}
$('modal').onclose=()=>{document.body.classList.remove('locked');document.body.append($('toast'))};
$('modal').onclick=e=>{if(e.target===$('modal'))$('modal').close()};
$('close').onclick=()=>$('modal').close();
function toggleMenu(open){
  $('nav').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',open);
  $('menu').setAttribute('aria-label',open?'关闭导航':'展开导航');$('menu').innerHTML=icon(open?'close':'menu');
}
function explore(on){
  $('libraryNav').hidden=!on;$('explore').setAttribute('aria-expanded',on);
}
$('menu').onclick=()=>toggleMenu(!$('nav').classList.contains('open'));
$('explore').onclick=()=>explore($('libraryNav').hidden);
function go(to){
  if(location.hash!==('#'+to)){
    try{history.pushState(null,'','#'+to)}
    catch{location.hash=to;return}
  }
  route();
}
function route(){
  const hash=location.hash.slice(1), section=['stage','gallery','heritage','briefs'].includes(hash)?hash:null;
  const to=Object.hasOwn(names,hash)?hash:'home',gallery=section==='gallery';
  atlas.prepare(to);
  const changed=!!document.body.dataset.page&&active!==to;
  const commit=()=>{
    active=to;toggleMenu(false);explore(false);$('modal').close();if($('screening').open)$('screening').close();
    all('.page').forEach(p=>p.hidden=p.id!==to);
    all('header a').forEach(a=>{
      const match=a.hash==='#'+to&&!gallery;
      a.classList.toggle('selected',match);
      if(match)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    $('explore').classList.toggle('selected',['trad','styles'].includes(active)||gallery);
    document.title='CHROMA STUDIO · '+(active==='home'?'光谱之森 · 色彩设计工作室':names[active]);
    if(active==='projects')drawProjects();
    document.body.dataset.page=active;
    if(active==='lab')syncLab();
    if(active==='preview')preview();
    if(active==='process')drawLogs();
    const smooth=!changed&&active==='home'&&document.body.classList.contains('mounted')&&direction.enabled();
    direction.travel(section,smooth);
    document.body.classList.add('mounted');
    window.dispatchEvent(new Event('studio:route'));
  };
  if(changed){
    toggleMenu(false);explore(false);
    if($('modal').open)$('modal').close();
    if($('screening').open)$('screening').close();
  }
  direction.turn(changed,to,names[to],commit);
}
window.addEventListener('hashchange',route);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){explore(false);toggleMenu(false);if(!e.repeat&&$('preview').classList.contains('immersive'))framePreview(false)}
});
let detailPalette;
function loadPalette(entry,to='lab'){
  title=entry[0];current=[...entry[2]];selected=0;scheme='';go(to);
}
function palette(entry){
  detailPalette=entry;
  const [n,d,c,img]=entry;
  show(`<div class="detailCover">${visual(entry)}${stories.some(v=>same(v[2],c))?`<button class="enlarge" data-screen="${stories.findIndex(v=>same(v[2],c))}">${icon('expand',16)}放大欣赏</button>`:''}</div><div class="detailBody">
    <h2>${esc(n)}</h2><p>${esc(d)}</p>
    <div class="detailSwatches">${c.map(x=>`<button data-copy="${x}" title="复制 ${x}"><i style="background:${x}"></i>${x}</button>`).join('')}</div>
    <div class="row"><button class="btn" data-apply="lab">${icon('sliders')}进入实验室</button><button class="btn outline" data-apply="preview">场景预览</button><button class="btn outline" data-keep>${icon('heart')}收藏</button></div></div>`);
}
function colorView(c,n='光谱取色',d='',group=null){
  const {r,g,b}=rgb(c),h=hsl(c);
  detailPalette=[n,d,schemeSet(c,'analogous')];
  show(`<div class="colorCover" style="background:${c};color:${inks(c)}">${group===null?'':atlas.seal(group)}<span>${esc(n)}</span><button data-copy="${c}">${c} ${icon('copy',23)}</button></div><div class="detailBody">
  <div class="row between"><b>RGB　${r}, ${g}, ${b}</b><b>HSL　${Math.round(h.h)}°, ${Math.round(h.s)}%, ${Math.round(h.l)}%</b></div>
  <h3>${esc(d)}${d?' · ':''}邻近色搭配</h3>${strip(detailPalette[2])}<div class="row"><button class="btn" data-apply="lab" data-base="true">用作主色</button><button class="btn outline" data-copy="${c}">复制色号</button></div></div>`);
}
function card(entry,i){
  const [n,d,c,img]=entry,idx=catalog.indexOf(entry);
  return `<article class="card" style="animation-delay:${(i%4)*65}ms">
    <button class="artCard" data-card="${idx}" aria-label="查看${n}色板">
      <span class="cover">${img!=null?photo(img,n):printArt(c)}</span>
      ${strip(c,true)}
    </button>
    <button class="heart" data-heart="${idx}" aria-label="收藏${n}">${icon('heart')}</button>
    <button class="meta" data-card="${idx}"><strong>${n}</strong><small>${d}</small></button>
  </article>`;
}
function refreshLikes(){
  all('[data-heart]').forEach(b=>{
    let p=catalog[b.dataset.heart],liked=projects.some(x=>same(x.colors,p[2]));
    b.classList.toggle('liked',liked);b.setAttribute('aria-pressed',liked);b.title=(liked?'取消收藏':'收藏')+p[0];b.setAttribute('aria-label',b.title)
  })
}
// Each triptych is arranged around a lead picture. The reel follows the lead.
let offset=0,sequence=0;
const ensembles=[[1,0,3],[4,5,2]];
function mirror(i,k){
 const [n,en,c]=stories[i],idx=catalog.indexOf(stories[i]);
 const gems=c.map(color=>`<i style="--stone:${color}"></i>`).join('');
 return `<article class="portal ${k===1?'centerPane':k===0?'westPane':'eastPane'}" style="--wait:${[160,0,290][k]}ms;--lantern:${c[3]}" data-world="${i}">
    <div class="glass">
      <button class="lens" data-card="${idx}" aria-label="查看${n}色板">
        ${photo(i,n,true)}
        <span class="paneText">
          <b>${n}</b><i lang="en">${en}</i>
          <span class="littleGems" aria-hidden="true">${gems}</span>
        </span>
      </button>
      <svg aria-hidden="true" class="tracery" viewBox="0 0 400 500" preserveAspectRatio="none"><use href="#lightGate"/></svg>
      <div class="glassTools">
        <button class="lakeHeart" data-heart="${idx}" aria-label="收藏${n}">${icon('heart',19)}</button>
        <button class="enlargePane" data-screen="${i}" aria-label="放大欣赏${n}" title="放大欣赏${n}">${icon('expand',18)}</button>
      </div>
    </div>
    <canvas class="pool" aria-hidden="true" width="306" height="73"></canvas>
   </article>`;
}
function prepareStories(group){
 const holder=document.createElement('div');
 holder.innerHTML=ensembles[group].map(mirror).join('');
 return holder
}
function drawStories(holder=prepareStories(sequence)){
 const panes=$('mirrors');offset=ensembles[sequence][1];
 panes.replaceChildren(...holder.children);
 refreshLikes();
 window.dispatchEvent(new Event('studio:gallery'))
}
let outgoing=null,nextStories=null,fetching=false;
function primeStories(){
 if(!nextStories&&!fetching)nextStories=prepareStories(1-sequence)
}
const preloadArt=new IntersectionObserver(entries=>{
 if(entries.some(e=>e.isIntersecting)){primeStories();preloadArt.disconnect()}
},{rootMargin:'400px'});
preloadArt.observe($('gallery'));
$('shuffle').onclick=async()=>{
 if(outgoing||fetching)return;
 primeStories();
 const ready=nextStories;
 fetching=true;
 $('shuffle').setAttribute('aria-busy','true');
 await Promise.allSettled(all('img',ready).map(img=>img.decode?.()));
 $('shuffle').removeAttribute('aria-busy');
 fetching=false;
 const panes=$('mirrors');
 const replace=()=>{
   sequence=1-sequence;
   nextStories=null;
   panes.classList.add('regrouped');
   drawStories(ready);
   outgoing?.cancel();outgoing=null;
   primeStories();
   document.querySelector('.lakeNotice').textContent=ensembles[sequence].map(k=>stories[k][0]).join('、')
 };
 if(!direction.enabled()||!panes.animate){replace();return}
 outgoing=panes.animate([
   {opacity:1,transform:'none'},
   {opacity:0,transform:'translateY(-4%) scale(1.025)'}
 ],{duration:240,easing:'cubic-bezier(.55,.05,.85,.55)',fill:'forwards'});
 outgoing.onfinish=replace
};

$('mountainColors').innerHTML=[0,1,2,4,7].map(i=>`<button data-trad="0-${i}" style="background:${TRAD[0].items[i][1]};color:${inks(TRAD[0].items[i][1])}">${TRAD[0].items[i][0]}</button>`).join('');
function preset([name,d,t,img],i){return `<button data-example="${i}" class="example">${photo(img)}<span><b>${name}</b><small>${d}</small></span></button>`}
$('quick').innerHTML=prompts.slice(0,3).map(([name,d,t,img],i)=>`<button data-example="${i}" class="brief">${photo(img)}<span><b>${name}</b><small>${d}</small></span><i>${icon('spark',24)}</i></button>`).join('');
$('examples').innerHTML=prompts.map(preset).join('');
function tabs(id,labels,callback){
  const el=$(id);el.innerHTML=labels.map((s,i)=>`<button data-tab="${i}" aria-pressed="${!i}">${s}</button>`).join('');
  el.onclick=e=>{const btn=e.target.closest('[data-tab]');if(btn){pick(id,+btn.dataset.tab);callback(+btn.dataset.tab)}};
}
function pick(id,i){all('button',$(id)).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
function drawStyles(i){
  $('styleGrid').innerHTML=[catalog,stories,STYLES.slice(0,6),STYLES.slice(6),spectra][i].map(card).join('');
  refreshLikes();
}
function drawTrad(i){
  atlas.setSeason(i);
  $('traditional').innerHTML=TRAD[i].items.map(([n,c,d],j)=>`<button data-trad="${i}-${j}" style="background:${c};color:${inks(c)};animation-delay:${(j%6)*.055}s">${atlas.seal(i)}<strong>${n}</strong><span>${d}<small>${c}</small></span></button>`).join('');
}
tabs('groups',TRAD.map(x=>x.name),drawTrad);tabs('styleTabs',['全部','影像灵感','经典风格','当代美学','动态光谱'],drawStyles);
drawTrad(0);drawStyles(0);drawStories();
document.addEventListener('click',e=>{
  const target=e.target;
  if(!target.closest('.explore')&&!$('libraryNav').hidden)explore(false);
  if($('nav').classList.contains('open')&&!e.composedPath().includes(document.querySelector('header')))toggleMenu(false);
  const a=target.closest('a');
  if(a&&a.getAttribute('href')?.startsWith('#')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&!e.defaultPrevented){
    e.preventDefault();go(a.hash.slice(1));return
  }
  const b=target.closest('button');if(!b)return;
  const d=b.dataset;
  if('copy' in d)copy(d.copy);
  if('card' in d)palette(catalog[d.card]);
  if('trad' in d){let [i,j]=d.trad.split('-'),[n,c,t]=TRAD[i].items[j];colorView(c,n,t,i)}
  if('apply' in d){loadPalette(detailPalette,d.apply);if(d.base){selected=2;scheme='analogous';syncLab()}}
  if('keep' in d)save(...detailPalette.slice(0,3));
  if('save' in d)save(title,active==='preview'?sceneNames[medium]+'配色':'色彩实验室',current);
  if('heart' in d){let p=catalog[d.heart],idx=projects.findIndex(x=>same(x.colors,p[2]));if(idx===-1)save(...p.slice(0,3));else removeProject(idx,true)}
  if('example' in d){
    const [, ,text, ,scene]=prompts[d.example];$('medium').value=scene;
    if(active!=='advisor')go('advisor');
    $('prompt').value=text;sendPrompt();
  }
});


// The selected swatch is editable by itself until a relationship is chosen.
const schemes=['','analogous','complement','triad','mono'],relationNames=['自定','邻近','互补','三角','单色'];
const baseIndex={analogous:2,complement:0,triad:0,mono:1};
$('ranges').innerHTML=['色相','饱和度','明度'].map((s,i)=>`<label>${s}<input aria-label="${s}" type="range" id="range${i}" min="0" max="${i?100:359}"><span id="out${i}"></span></label>`).join('');
const sliders=all('#ranges input');
sliders.forEach(el=>el.oninput=()=>adjust(toHex(...sliders.map(e=>+e.value)),true));
$('quickColors').innerHTML=['#263649','#336D63','#3271E9','#874DF3','#EE6496','#F2835D','#F1CD6E','#EAE7E2'].map(c=>`<button aria-label="使用 ${c}" style="background:${c}"></button>`).join('');
all('#quickColors button').forEach(b=>b.onclick=()=>adjust(b.getAttribute('aria-label').split(' ')[1]));
tabs('schemes',relationNames,i=>{
  scheme=schemes[i];
  if(i)adjust(current[selected]);else syncLab();
});
function syncLab(keep=false){
  const c=current[selected],h=hsl(c);
  if(!keep)[h.h,h.s,h.l].forEach((v,i)=>sliders[i].value=Math.round(v));
  $('lab').style.setProperty('--sample',c);
  $('picker').value=c;$('hex').value=c;
  const [hue,sat,light]=sliders.map((e,i)=>{
    $('out'+i).textContent=e.value+(i?'%':'°');
    return +e.value
  });
  const a=hue*Math.PI/180;
  $('wheelDot').style.cssText=`left:${50+sat*.5*Math.cos(a)}%;top:${50+sat*.5*Math.sin(a)}%;background:${c}`;
  sliders[1].style.background=`linear-gradient(90deg,hsl(${hue} 0% 50%),hsl(${hue} 100% 50%))`;
  sliders[2].style.background=`linear-gradient(90deg,black,hsl(${hue} ${sat}% 50%),white)`;
  pick('schemes',schemes.indexOf(scheme));
  $('schemeName').textContent=title;
  $('chosen').innerHTML=current.map((v,i)=>`<div><button class="swatch" style="background:${v};color:${inks(v)}" aria-pressed="${selected===i}" aria-label="编辑 ${v}" data-swatch="${i}">${i===selected?icon('check',25):''}</button><button class="value" title="复制 ${v}" data-copy="${v}">${v}</button></div>`).join('');
  $('compareA').innerHTML=strip(current);$('compareB').innerHTML=projects.length?strip(projects[0].colors):'<small>尚无收藏方案</small>';
  if(!$('analysis').hidden)analysis();
  if(document.body.classList.contains('motionOff'))window.dispatchEvent(new Event('studio:ink'))
}
function adjust(c,keep=false){
  if(!scheme){current[selected]=norm(c);title='自定义色板'}
  else{
    selected=baseIndex[scheme];current=schemeSet(c,scheme);
    title=({analogous:'邻近色',complement:'互补色',triad:'三角色',mono:'单色层次'})[scheme]+'方案';
  }
  syncLab(keep)
}
$('chosen').onclick=e=>{
  const b=e.target.closest('[data-swatch]');if(!b)return;
  const i=+b.dataset.swatch;
  if(i!==selected)scheme='';
  selected=i;syncLab();$('chosen').querySelector('[aria-pressed=true]').focus({preventScroll:true})
};
$('picker').oninput=e=>adjust(e.target.value);
$('hex').onchange=e=>{
  const v=e.target.value.trim();
  if(validHex(v))adjust(norm(v));else{syncLab();toast('请输入六位十六进制色号')}
};
$('hex').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
$('copyHex').onclick=()=>copy(current[selected]);
$('copyCSS').onclick=()=>copy(':root {\n'+current.map((v,i)=>'  --color-'+(i+1)+': '+v+';').join('\n')+'\n}');
function wheel(e){
  const r=$('wheel').getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  sliders[0].value=(Math.atan2(y,x)/Math.PI*180+360)%360;sliders[1].value=Math.min(100,Math.hypot(x,y)*200);sliders[1].oninput();
}
$('wheel').onpointerdown=e=>{$('wheel').setPointerCapture(e.pointerId);wheel(e)};
$('wheel').onpointermove=e=>{if($('wheel').hasPointerCapture(e.pointerId))wheel(e)};
$('random').onclick=()=>{scheme=scheme||schemes[1+Math.floor(Math.random()*4)];adjust(toHex(Math.random()*360,38+Math.random()*49,30+Math.random()*39))};
function analysis(){
  const q=score(current);
  $('analysis').innerHTML=`<div class="row between"><b>和谐度参考分</b><b>${q.total} / 100</b></div>${q.parts.map(([n,s])=>`<div class="metric">${n}<i><b style="width:${s}%"></b></i>${s}</div>`).join('')}<small>最低两色对比度 ${q.minC.toFixed(2)}∶1 · 评分由本地经验规则估算，仅供参考。</small>`
}
$('score').onclick=()=>{$('analysis').hidden=!$('analysis').hidden;analysis()};
syncLab();

// Local, rule-based colour suggestions
function sendPrompt(){
  const text=$('prompt').value.trim();
  if(!text){toast('请先描述想要的设计');$('prompt').focus();return}
  const avoid=$('avoid').value.trim(),scene=$('medium').value;
  const topic=text.replace(/(?:不要|避免|不想要|排除)([^，。；,]*)/g,'');
  const omit=avoid+' '+[...text.matchAll(/(?:不要|避免|不想要|排除)([^，。；,]*)/g)].map(m=>m[1]).join(' ');
  const hues={红:355,橙:25,黄:47,绿:145,青:181,蓝:217,紫:267,粉:331};
  let colors=themeForPrompt(topic);
  const preferred=topic.match(/(深|浅|淡|亮)?([红橙黄绿青蓝紫粉])/);
  if(/日落|黄昏|晚霞/.test(topic))colors=stories[0][2];
  if(/海浪|大海|海洋/.test(topic))colors=stories[5][2];
  if(/梦幻|琉璃/.test(topic))colors=stories[3][2];
  if(preferred){
    const hue=hues[preferred[2]],l=preferred[1]==='深'?24:/浅|淡/.test(preferred[1])?80:48;
    colors=[toHex(hue,52,l),toHex(hue+26,32,l>56?42:70),toHex(hue,20,96),toHex(hue+158,57,67),toHex(hue-15,34,18)];
  }
  const ban=Object.entries(hues).filter(([n])=>omit.includes(n)).map(([,h])=>h);
  colors=colors.map(c=>{
    let {h,s,l}=hsl(c);
    if(/高饱和|艳俗|荧光|鲜艳/.test(omit)||/柔和|清雅|低饱和|莫兰迪/.test(topic))s=Math.min(37,s);
    if(/沉闷|灰暗/.test(omit))l=Math.min(l+9,95);
    for(let i=0;i<12&&ban.some(v=>Math.min(Math.abs(h-v),360-Math.abs(h-v))<23);i++)h=(h+30)%360;
    return toHex(h,s,l)
  });
  const purpose=$('medium').selectedOptions[0].textContent;
  const style=/茶|中式|东方/.test(topic)?'新中式雅韵':/科技|未来/.test(topic)?'未来科技':/咖啡|复古/.test(topic)?'复古自然':/春|自然/.test(topic)?'自然疗愈':'灵感配色';
  const ordered=[...colors].sort((a,b)=>lum(a)-lum(b));
  const reply=`这套${purpose}配色以 ${colors[0]} 定下基调。用 ${ordered[4]} 铺底，搭配 ${ordered[0]} 的文字，${ordered[2]} 留给小面积的视觉重点。`;
  const item={title:style,prompt:text,reply,colors,scene,avoid,at:new Date().toISOString()};
  historyItems.push(item);persist('chromaV5Chats',historyItems);
  current=[...colors];title=style;scheme='';selected=0;medium=scene==='fashion'?'brand':scene;
  showChat(item);
  $('prompt').value='';
}
function showChat(item){
  const {prompt,reply,colors,scene,title:n}=item;
  const messages=$('messages');messages.querySelector('.welcome')?.remove();
  const el=document.createElement('div');el.className='response';
  el.innerHTML=`<div class="question">${esc(prompt)}</div><h3>${icon('spark')}${esc(n)}</h3><p>${esc(reply)}</p><div class="answerArt">${printArt(colors)}</div>${strip(colors)}<div class="row"><button class="btn labBtn">进入实验室</button><button class="btn outline previewBtn">场景预览</button><button class="txt saveBtn">${icon('heart')}收藏</button></div>`;
  el.querySelector('.labBtn').onclick=()=>loadPalette([n,prompt,colors]);
  el.querySelector('.previewBtn').onclick=()=>{medium=scene==='fashion'?'brand':scene;loadPalette([n,prompt,colors],'preview')};
  el.querySelector('.saveBtn').onclick=()=>save(n,prompt,colors);
  messages.append(el);messages.scrollTop=messages.scrollHeight;
}
historyItems.slice(-5).filter(validPalette).forEach(showChat);
$('talk').onsubmit=e=>{e.preventDefault();sendPrompt()};
$('prompt').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();sendPrompt()}};

// Art-directed layouts and a real-time, exportable motion canvas. Each reads the active palette.
const sceneNames={kinetic:'动态画布',poster:'海报',web:'网页 UI',brand:'品牌视觉',slide:'演示文稿',pack:'产品包装'};
const sceneTips={kinetic:'粒子沿着色带流动。移动光标改变波形，点击画面暂停或继续。',poster:'将明亮的色彩留给日轮，用深色勾勒山脊和题字。',web:'从背景到标题，再到交互按钮，检查每一级信息的明暗对比。',brand:'对照深浅两种底色，观察标志在不同尺寸下的辨识度。',slide:'用最大反差突出标题，用相邻色区分三组图形。',pack:'观察相同品牌在不同底色上的表现，用色彩区分口味。'};
tabs('media',Object.values(sceneNames),i=>{
  const selected=Object.keys(sceneNames)[i];
  if(medium!==selected)direction.focusOn($('scene'),()=>{medium=selected;preview()})
});
function preview(){
  const [ink,mid,accent,soft,paper]=[...current].sort((a,b)=>lum(a)-lum(b));
  // Keep typography visible when the full palette occupies a narrow range of values.
  const dark=contrast(ink,paper)<3.4 ? blendHue(ink,[9,10,20],.52):ink;
  const light=contrast(ink,paper)<3.4 ? blendHue(paper,[255,255,255],.48):paper;
  const c=$('scene');
  pick('media',Object.keys(sceneNames).indexOf(medium));$('activeStrip').innerHTML=strip(current);
  $('caption').textContent=sceneTips[medium];c.className='canvas '+medium;
  c.style.cssText=`--dark:${dark};--mid:${mid};--accent:${accent};--soft:${soft};--light:${light};--main:${current[0]};--txt:${inks(current[0])}`;
  const flower=`<svg viewBox="-90 -90 180 180" fill="none" stroke="currentColor" aria-hidden="true">${Array.from({length:44},(_,i)=>`<ellipse rx="82" ry="32" transform="rotate(${i*180/44})" stroke-width="1.3"/>`).join('')}</svg>`;
  const brand=`<span class="logoType">Forma<sup>®</sup></span>`;
  const sphere=`<div class="sphere">${Array.from({length:23},(_,i)=>`<i style="--n:${i};transform:rotate(${i*5}deg) scale(${1-i*.018});background:${[dark,mid,accent,soft,light][Math.min(4,i>>2)]}"></i>`).join('')}</div>`;
  const template={
    kinetic:'<canvas id="tide" width="1440" height="646" tabindex="0" role="button" aria-label="暂停或播放色彩潮汐"></canvas>',
    poster:`<div class="paperPhoto">${photo(1)}</div><i class="sun"></i><div class="tea"><span>山野茶事　／　春季特辑</span><h2>一盏清茶<br>半日山色</h2><small>THE ART OF TEA　•　SPRING COLLECTION</small></div><i class="stamp">山<br>色</i>`,
    web:`<div class="webBar">${brand}<span>Studio　　 Work　　 About　　 Contact</span></div><div class="slogan">Made<br>of color<span>.</span><b>Explore studio</b></div>${sphere}`,
    brand:`<div class="identity">${flower}${brand}</div><div class="stationery"><div class="business">${brand}<small>ART &amp; DESIGN STUDIO</small></div><div class="business">${flower}</div></div>`,
    slide:`<div class="slideTitle"><span>CREATIVE DIRECTION　 /　 2026</span><h2>色彩与秩序</h2><b>Color in Motion</b></div><div class="pillars">${[accent,mid,dark].map((v,i)=>`<i style="--n:${i};background:${v};height:${42+i*23}%"></i>`).join('')}</div><span class="slideBottom">CHROMA STUDIO　　 DESIGN REPORT</span>`,
    pack:`<div class="product">${[mid,light,accent].map((v,i)=>`<div class="can" style="background-color:${v};color:${inks(v)}"><b>Sōma</b>${flower}<span>${['CACAO','VANILLA','CITRUS'][i]}</span><small>Specialty Coffee　250 g</small></div>`).join('')}</div>`
  };
  stopTide();
  c.innerHTML=template[medium];
  $('freeze').hidden=false;$('saveFrame').hidden=medium!=='kinetic';
  if(medium!=='kinetic'){
    const setScene=stopped=>{
      c.classList.toggle('held',stopped);
      $('freeze').innerHTML=stopped?icon('play')+'播放':icon('pause')+'暂停';
      c.querySelectorAll('.exposure').forEach(el=>el.classList.toggle('held',stopped))
    };
    const freeze=$('freeze');
    freeze.onclick=()=>{
      if(document.body.classList.contains('motionOff'))$('pause').click();
      else setScene(!c.classList.contains('held'))
    };
    freeze.sync=setScene;
    const startPaused=document.body.classList.contains('motionOff')||(!document.body.dataset.motion&&matchMedia('(prefers-reduced-motion:reduce)').matches);
    c.classList.toggle('still',startPaused);
    setScene(startPaused);
  }
  if(medium==='kinetic')startTide();
}
function zoom(enabled){
  $('preview').classList.toggle('immersive',enabled);document.body.classList.toggle('full',enabled);
  $('full').innerHTML=enabled?icon('close')+'退出预览':icon('expand')+'沉浸预览';
}
let previewScroll=0;
function framePreview(enabled){
  if(enabled)previewScroll=scrollY;
  direction.focusOn($('scene'),()=>{
    if(active!=='preview')return;
    zoom(enabled);
    if(!enabled)window.scrollTo({top:previewScroll,behavior:'instant'})
  })
}
$('full').onclick=()=>framePreview(!$('preview').classList.contains('immersive'));
window.addEventListener('studio:route',()=>{if(active!=='preview'){zoom(false);stopTide()}});


function updateProjects(){
  const ok=persist('chromaV4Projects',projects);refreshLikes();drawProjects();
  if(active==='lab')syncLab();return ok;
}
function save(n,d,c){
  const idx=projects.findIndex(p=>same(p.colors,c));
  if(idx>=0){toast('这套色板已在我的项目中');return}
  projects.unshift({title:n,colors:[...c],note:d,created:new Date().toLocaleString('zh-CN')});
  if(updateProjects())toast('已收藏到我的项目')
}
function removeProject(i,cancel=false){
  const remove=()=>{projects.splice(i,1);if(updateProjects())toast(cancel?'已取消收藏':'已删除方案');$('modal').close()};
  if(cancel){remove();return}
  show(`<div class="detailBody"><h2>删除这套色板？</h2><p>${esc(projects[i].title)}</p>${strip(projects[i].colors,true)}<div class="row"><button class="btn" id="sure">确认删除</button><button class="btn outline" id="cancel">取消</button></div></div>`);
  $('sure').onclick=remove;$('cancel').onclick=()=>$('modal').close()
}
function drawProjects(){
  $('total').textContent='已收藏 '+projects.length+' 套色板';
  $('logCount').textContent=logs.length?'· '+logs.length:'';
  const el=$('collection');el.classList.toggle('savedGrid',!!projects.length);
  el.innerHTML=projects.length?projects.map((p,i)=>`<article class="panel card"><button class="artCard" data-view="${i}" aria-label="查看色板"><span class="cover">${visual([p.title,p.note,p.colors])}</span>${strip(p.colors,true)}</button><h3>${esc(p.title)}</h3><small>${esc(p.created)}</small><div class="row between"><button class="txt" data-load="${i}">${icon('sliders')}继续调整</button><button class="round" aria-label="删除色板" data-delete="${i}">${icon('bin')}</button></div></article>`).join(''):`<div class="empty"><div class="beginArt"><video muted playsinline loop preload="none" poster="${media('prism2.webp')}" data-film="2"></video><canvas class="brush" data-brush="island" aria-hidden="true"></canvas></div><h2>第一套色板，从这里开始</h2><p>把喜欢的颜色收藏在一起，随时回来调整。</p><a class="btn" href="#gallery">浏览灵感画廊</a></div>`;
}
$('collection').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  let d=b.dataset,i=d.load??d.view??d.delete,p=projects[i];
  if(!p)return;
  const entry=[p.title,p.note,p.colors];
  if(d.load!=null)loadPalette(entry);
  if(d.view!=null)palette(entry);
  if(d.delete!=null)removeProject(i)
};
const fields=all('#records .field');
function getDocs(){return Object.fromEntries(fields.map(el=>[el.id,el.value]))}
function setDocs(obj){fields.forEach(el=>{if(typeof obj?.[el.id]==='string')el.value=obj[el.id]})}
setDocs(read('chromaV5Docs',{}));
function storeDocs(){
  const ok=persist('chromaV5Docs',getDocs());
  $('draftState').textContent=ok?'草稿已保存在当前浏览器。':'本地保存失败，请导出过程记录备份。'
}
$('records').oninput=storeDocs;
function drawLogs(){
  $('logs').innerHTML=logs.length?logs.map((l,i)=>`<details><summary>第 ${i+1} 轮 · ${esc(l.change.slice(0,45))} <small>${esc(l.at)}</small></summary><h3>提示词</h3><p>${esc(l.prompt)}</p><h3>调整原因</h3><p>${esc(l.change)}</p><h3>验收结果</h3><p>${esc(l.result||'暂未记录')}</p></details>`).join(''):'<p>尚无记录。填写本轮提示词和调整原因后即可保存。</p>';
}
$('addLog').onclick=()=>{
  const d=getDocs();
  if(!d.docPrompt.trim()||!d.docChange.trim())return toast('请填写本轮提示词和调整原因');
  logs.push({prompt:d.docPrompt,change:d.docChange,result:d.docResult,at:new Date().toLocaleString('zh-CN')});
  if(persist('chromaV5Logs',logs)){
    $('docPrompt').value=$('docChange').value=$('docResult').value='';
    storeDocs();toast('已保存本轮迭代记录')
  }
  drawLogs()
};
function download(data,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download=name+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('export').onclick=()=>download({app:'CHROMA STUDIO V7',projects,logs,project:getDocs(),chatHistory:historyItems},'CHROMA_STUDIO_项目档案');
$('exportDocs').onclick=()=>download({project:getDocs(),iterationLogs:logs,chatHistory:historyItems},'CHROMA_STUDIO_创作过程记录');
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  if(!e.target.files.length)return;
  try{
    const obj=JSON.parse(await e.target.files[0].text()),arr=Array.isArray(obj)?obj:obj.projects;
    if(!Array.isArray(arr)&&!Array.isArray(obj.iterationLogs))throw Error();
    const additions=list(arr).filter(validPalette).map(clean);
    if(arr?.length&&!additions.length)throw Error();
    const merge=()=>{
      let n=0;
      for(const p of additions.reverse())if(!projects.some(x=>same(p.colors,x.colors))){projects.unshift(p);n++}
      list(obj.logs||obj.iterationLogs).filter(l=>l&&['prompt','change','at'].every(k=>typeof l[k]==='string')).forEach(l=>{
        if(!logs.some(x=>x.at===l.at&&x.prompt===l.prompt))logs.push({prompt:l.prompt,change:l.change,at:l.at,result:String(l.result||'')})
      });
      if($('importDraft')?.checked){setDocs(obj.project);storeDocs()}
      list(obj.chatHistory).filter(validPalette).forEach(item=>{
        if(!historyItems.some(x=>x.at===item.at&&x.prompt===item.prompt)){
          const m={...clean(item),prompt:String(item.prompt||''),reply:String(item.reply||''),title:String(item.title||'灵感配色'),scene:Object.hasOwn(sceneNames,item.scene)?item.scene:'poster',at:String(item.at||'')};
          historyItems.push(m);showChat(m)
        }
      });
      $('modal').close();
      const ok=persist('chromaV5Logs',logs)&&persist('chromaV5Chats',historyItems);
      if(updateProjects()&&ok)toast('导入完成，新增 '+n+' 套色板');
    };
    show(`<div class="detailBody"><h2>导入项目</h2><p>共找到 ${additions.length} 套有效色板。将合并色板、迭代记录和顾问对话，重复内容会自动跳过。</p>${obj.project?'<label><input id="importDraft" type="checkbox"> 用导入文件中的草稿覆盖当前创作草稿</label>':''}<button class="btn" id="merge">合并导入</button></div>`);
    $('merge').onclick=merge;
  }catch{toast('无法导入，请选择有效的项目 JSON 文件')}
  e.target.value='';
};

// Sparse, opt-in ambient chords with a soft attack; no network audio.
let audio,master,audible=false,chimeTimer,chord=0;
function chordPlay(){
  if(!audible)return;
  const notes=[[146.83,220,329.63,369.99,554.37],[123.47,185,277.18,369.99,440],[98,146.83,220,293.66,493.88],[110,164.81,246.94,329.63,440]][chord++%4];
  notes.forEach((freq,i)=>{
    const t=audio.currentTime+.35*i,osc=audio.createOscillator(),gain=audio.createGain();
    osc.frequency.value=freq;osc.detune.value=(i-2)*1.3;
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.043/(1+i*.25),t+1.8);gain.gain.exponentialRampToValueAtTime(.0001,t+10);
    osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+10.3);
  });
  chimeTimer=setTimeout(chordPlay,5600);
}
$('sound').onclick=async()=>{
  try{
    if(!audio){audio=new AudioContext();master=audio.createGain();master.gain.value=0;master.connect(audio.destination)}
    await audio.resume();audible=!audible;
    master.gain.setTargetAtTime(audible ? .85 : 0,audio.currentTime,.16);
    if(audible)chordPlay();else clearTimeout(chimeTimer);
    $('sound').setAttribute('aria-pressed',audible);$('sound').title=audible?'关闭环境音乐':'开启环境音乐';$('sound').setAttribute('aria-label',$('sound').title)
  }catch{toast('当前浏览器无法播放环境音乐')}
};
document.addEventListener('visibilitychange',()=>{if(audio&&audible){if(document.hidden)audio.suspend();else audio.resume()}});
route();

const entrance=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.add('enter');entrance.unobserve(target)}
}),{threshold:.08});
all('.heritage,.quick').forEach(el=>entrance.observe(el));
