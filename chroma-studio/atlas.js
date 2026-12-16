/* The landscape is behind the whole page, including its unoccupied margins.
   Each page has an independent backdrop. Pigments and exported art never inherit filters. */
const atlas=(()=>{
 'use strict';
 const byId=id=>document.getElementById(id);
 const room=byId('scenery'),horizon=room.querySelector('.scenicPlate'),body=document.body;
 const seasons=['pine','blossom','porcelain','frost'];
 const art={trad:seasons[0],preview:'veil',advisor:'hart',lab:'alchemy',styles:'iris',projects:'folio',process:'folio'};
 const source=id=>media(id+'.webp');
 const geometry={
  trad:'M-19 10 -5-11 6 4 12-3 19 10 M-13 10 0-5 10 11 M-21 13 Q-8 10 0 13 T21 13 M8-11a4 4 0 1 0 .1 0',
  advisor:'M0 18 Q-10 11-7-3 M0 18 Q10 11 7-3 M-4 3 Q-13 4-16-4 M4 3 Q13 4 16-4 M-4 0 Q-19-6-15-17 M4 0 Q19-6 15-17 M-8-2 Q-5-9-8-14 M8-2 Q5-9 8-14 M-12-7 Q-19-8-20-12 M12-7 Q19-8 20-12 M0-15 -3-8 0-4 3-8Z',
  lab:'M-20 2C-20-8 18-15 19-3C20 7-16 14-20 2Z M-8-15C5-22 20 10 8 16S-22-9-8-15Z M0-8 -5 0 0 8 5 0Z M-19-11 18 12',
  preview:'M-20 0 Q0-24 20 0 Q0 24-20 0Z M0-10C-12-10-12 10 0 10S12-10 0-10Z M0-7 -3 0 0 7 3 0Z',
  styles:'M0 16C-3-5-23-3-19-17Q-6-15 0-4 Q6-15 19-17 C23-3 3-5 0 16 M-1 13C-15 20-17 3-9-1 M1 13C15 20 17 3 9-1 M0-9V12',
  projects:'M-17-10 0-17 17-10 0-2Z M-17-10V10L0 17 17 10V-10 M0-2V17 M-17-2 0 6 17-2 M-10-13 8-6V1',
  process:'M-15 17 12-12 M-9 11 Q-11-12 18-18 L14-4 6 0 13-1 Q9 9-9 11Z M-7 15H13'
 };
 const badge=id=>`<svg class="miniature" aria-hidden="true" viewBox="-36 -36 72 72" fill="none" stroke="url(#leafGold)" stroke-linecap="round" stroke-linejoin="round">
 <circle r="27" stroke-width="1.2"/><path stroke-width="1.2" d="M0-34 34 0 0 34-34 0Z M-28-12 Q-25-24-13-27M13 27Q25 24 28 12"/>
 <path stroke-width="1.95" d="${geometry[id]}"/><path d="M0-35 4-28 0-24-4-28Z M0 35 4 28 0 24-4 28Z" fill="url(#leafGold)"/></svg>`;
 const sprig=`<svg aria-hidden="true" viewBox="-203 -32 206 70" class="flourish"><use href="#wreath"/></svg>`;
 const hem=`<svg aria-hidden="true" class="filigree" viewBox="-116 -20 232 40" stroke="url(#leafGold)" fill="none"><path d="M-114 0H-47Q-28 0-16-7L0 7 16-7Q28 0 47 0H114 M-76 0Q-34-4-24 5T0 5Q14 14 24 5T76 0 M-5 0 0-9 5 0 0 9Z"/><path fill="url(#leafGold)" d="M-114 0l5-2 5 2-5 2zM114 0l-5 2-5-2 5-2zM-4 0 0-7 4 0 0 7Z"/><use href="#petal" transform="translate(-9 -3) scale(.48) rotate(-44)"/><use href="#petal" transform="translate(9 -3) scale(-.48 .48) rotate(-44)"/></svg>`;
 for(const [id] of Object.entries(geometry)){
  const node=byId(id).querySelector('.intro'),label=node.querySelector('.eyebrow');
  label.setAttribute('lang','en');label.insertAdjacentHTML('afterbegin',badge(id));
  label.insertAdjacentHTML('beforeend',sprig);node.insertAdjacentHTML('beforeend',hem);
 }
 byId('heritage').querySelector('.kicker').insertAdjacentHTML('afterbegin',badge('trad'));
 byId('briefs').querySelector('.sectionHead>div').insertAdjacentHTML('afterbegin',sprig);
 const last=byId('briefs').querySelector('img[data-folio-image]');
 if(last)last.src=source('hart');
 const footerTop=byId('toTop');
 footerTop.onclick=()=>{if(body.dataset.page==='home')go('home');else direction.travel(null,true)};
 const ornaments=[
  '<path d="M-28 9-11-11-2 0 5-9 24 10 M-19 8-6-5 1 5 10-1 24 10 M-28 13Q-13 9 0 13T28 13"/><circle cx="14" cy="-10" r="4"/>',
  Array.from({length:5},(_,i)=>'<path d="M0 0C-22-17 0-24 0-17C0-24 22-17 0 0Z" transform="rotate('+i*72+')"/>').join('')+'<circle r="4"/>',
  '<path d="M-8-18H8 M-5-18C-3-4 16-7 14 8L10 17H-10L-14 8C-16-7 3-4-5-18 M-13 2Q0 10 13 2M-13 7Q0 15 13 7M-7-11H7"/>',
  '<path d="M-16 0A16 16 0 1 1 16 0 M-22 0H22 M-19 5Q-10 0 0 5T19 5 M-15 10 Q-8 6 0 10T15 10M-8 15H8"/><circle cx="0" cy="-6" r="4"/>'
 ];
 const seal=group=>`<svg class="seal" viewBox="-32 -25 64 50" stroke="currentColor" fill="none" stroke-width="1.45" aria-hidden="true">${ornaments[group]}</svg>`;
 const cache=new Map();
 let token=0,present='',chosen='',loadedPage='',offset=0;
 function request(key){
   if(!key)return;
   if(!cache.has(key)){
     const im=new Image();im.decoding='async';im.alt='';im.src=source(key);
     const ready=im.decode?im.decode():new Promise((res,rej)=>{im.onload=res;im.onerror=rej});
     cache.set(key,ready.then(()=>im).catch(()=>{cache.delete(key);return null}));
     // Only keep the most recently decoded views on low-memory devices.
     if(cache.size>3)cache.delete(cache.keys().next().value)
   }
   return cache.get(key)
 }
 const prepare=id=>request(art[id]);
 async function compose(){
   const id=body.dataset.page,key=art[id],stamp=++token;
   room.hidden=!key;
   if(!key){loadedPage='';return}
   if(key===chosen&&id===loadedPage&&present===key){room.classList.remove('veiled');return}
   chosen=key;
   const inline=id==='trad'&&loadedPage===id;
   loadedPage=id;
   if(!inline&&key!==present)room.classList.add('veiled');
   const im=await request(key);
   if(stamp!==token)return;
   if(!im){room.classList.remove('veiled');return}
   const prev=horizon.lastElementChild;
   room.dataset.scene=key;
   if(prev!==im){
     while(horizon.firstElementChild&&horizon.firstElementChild!==prev)horizon.firstElementChild.remove();
     im.dataset.scene=key;
     im.className=inline?'inkWash':'unfold';
     horizon.appendChild(im);
     const retire=()=>{if(prev&&prev!==horizon.lastElementChild)prev.remove()};
     if(prev){if(!direction.enabled())retire();else setTimeout(retire,1070)}
   }
   present=key;room.classList.remove('veiled')
 }
 function setSeason(i){
  art.trad=seasons[i];
  byId('trad').dataset.season=i;
  if(body.dataset.page==='trad')compose()
 }
 function anticipate(e){
   const link=e.target.closest('a[href^="#"]'),btn=e.target.closest('#groups [data-tab]');
   if(link)prepare(link.hash.slice(1));else if(btn)request(seasons[btn.dataset.tab])
 }
 document.addEventListener('pointerover',anticipate,{passive:true});
 document.addEventListener('focusin',anticipate);
 window.addEventListener('studio:route',compose);
 const {sin,cos,PI,max,min}=Math;
 const sparks=['#f8c27c','#86f9d3','#ffe3b2','#ff9f64','#e2eaff','#f8a2b1'].map(hue=>{
  const spr=document.createElement('canvas');spr.width=spr.height=52;
  const c=spr.getContext('2d'),g=c.createRadialGradient(26,26,0,26,26,26);
  g.addColorStop(0,'#fffeeb');g.addColorStop(.09,hue);g.addColorStop(.23,hue+'7c');g.addColorStop(.54,hue+'27');g.addColorStop(1,hue+'00');
  c.fillStyle=g;c.fillRect(0,0,52,52);return spr
 });
 const petal=new Path2D('M0 9C-4 4-9-8-1-7L0-5Q6-11 5-2Q5 4 0 9Z');
 let seed=97913;
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const motes=Array.from({length:291},()=>[roll(),roll(),roll(),roll()*PI*2,roll()]);
 let lastShift='';
 function paint(c,t,w,h,p,y){
   if(!present)return;
   const snow=present==='frost',flowers=present==='blossom'||present==='iris',violet=present==='iris',colour=present==='veil'||present==='alchemy';
   const shift='translate3d('+(-p.fx*6).toFixed(1)+'px,'+(-p.fy*4-min(h*.022,y*.049)).toFixed(1)+'px,0)';
   if(shift!==lastShift){horizon.style.transform=shift;lastShift=shift}
   const small=w<760,limit=small?92:motes.length;
   c.save();c.globalCompositeOperation='lighter';
   const damp=min(1,y/330);
   if(damp!==offset){room.style.setProperty('--depth',damp.toFixed(2));offset=damp}
   for(let i=0;i<limit;i++){
     const [a,b,z,k,q]=motes[i],turn=sin(k+t*(.64+z*.92)),sway=cos(k+t*.42);
     const x=a*w+30*sway+p.fx*z*16,dy=t*(.008+z*.017)*(snow?-2.4:1);
     const y0=(((b-dy-y*.000096)%1+1)%1)*h+9*turn+p.fy*z*14;
     const r=(small?.77:1)*(2.4+q**4*14);
     c.globalAlpha=(.54+.44*turn)*(.46+q*.46);
     const sprite=snow?4:flowers&&i%3===1?5:colour&&i%5===1?1:i%2?0:2;
     c.drawImage(sparks[sprite],x-r,y0-r,r*2,r*2);
     if(snow||i%4===0){c.fillStyle=snow?'#dbeefa':'#f9e7be';c.beginPath();c.arc(x,y0,.55+q*(snow?1.5:.65),0,PI*2);c.fill()}
     if(i%33===0&&turn>.44){
       c.save();c.translate(x,y0);c.rotate(.4*sway);
       const l=13*(turn-.44);c.fillStyle='#ffe7b2';c.beginPath();
       c.moveTo(0,-l*1.4);c.lineTo(1,0);c.lineTo(0,l*1.4);c.lineTo(-1,0);c.fill();c.fillRect(-l,-.42,l*2,.84);c.restore()
     }
   }
   if(flowers||present==='hart'||present==='folio'||present==='pine'){
     c.globalCompositeOperation='source-over';
     for(let i=0;i<(small?12:27);i++){
       const [a,b,z,k,q]=motes[i+20],f=(b+t*(.038+.043*q))%1;
       c.save();c.translate(w*a+65*cos(t*.76+k),h*f);
       c.rotate(k+t*.81+sin(t+k));c.scale((.34+q*.63)*cos(t*1.45+k),.35+q*.69);
       c.globalAlpha=(.32+.53*z)*min(1,(1-f)*6,f*7);
       c.fillStyle=flowers?(violet?'#e0aeff':i%2?'#ffd3c9':'#ff7b96'):(i%2?'#e77236':'#fbc464');
       c.fill(petal);c.restore()
     }
   }
   c.restore()
 }
 return {prepare,setSeason,paint,seal};
})();
