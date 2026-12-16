// Artworks are rendered with the palette's actual inks. Unique ids keep masks and
// gradient references local when a print is in the atlas, the collection and a dialog.
'use strict';
const media=file=>typeof mediaFiles!=='undefined'?mediaFiles[file]:'assets/'+file;
function photo(id,alt='',eager=false){
  return `<span class="exposure" data-frame="${id}"><span class="negative"><img src="${media('plate'+id+'.webp')}" decoding="async" alt="${esc(alt)}" loading="${eager?'eager':'lazy'}" width="1536" height="1024"><canvas aria-hidden="true"></canvas></span></span>`
}
function visual(entry){
  if(entry[0]==='光谱之森')return `<img class="forestDetail" src="${document.getElementById('tree').src}" alt="湖岸的白鹿与红叶">`;
  const i=stories.findIndex(item=>same(item[2],entry[2]));
  return i!==-1?photo(i,entry[0],true):printArt(entry[2])
}
let matrixNumber=0;
function printArt(colors,kind){
  const [a,b,c,d,e]=colors;
  const id='cut'+(++matrixNumber),N=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const disc=(x,y,r,col,rest='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" ${rest}/>`;
  const path=(s,col,rest='')=>`<path d="${s}" fill="${col}" ${rest}/>`;
  const line=(s,col,k=2,rest='')=>path(s,'none',`stroke="${col}" stroke-width="${k}" ${rest}`);
  const g=(name,s,style='')=>`<g class="${name}" style="${style}">${s}</g>`;
  const rect=(x,y,w,h,col,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${col}"/>`;
  const stratum=(n,l,fn)=>N(n,i=>g(l,fn(i),'--n:'+i));
  const ref=k=>'url(#'+id+k+')';
  const tint=(key,stops,X,Y)=>`<linearGradient id="${id+key}" x2="${X}" y2="${Y}">${stops.map((v,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${v}"/>`).join('')}</linearGradient>`;
  const defs=tint('d',[a,c,e],1,1)+tint('y',[b,a,c],0,1)+tint('h',[a,b,c,d,e],1,0)+tint('m',[d,e,c,b,a],.2,1)+
    `<radialGradient id="${id}r" cx=".32" cy=".2" r=".8"><stop stop-color="${e}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient>`;
  const frames=[...STYLES,...spectra];
  let k=kind??frames.findIndex(v=>same(v[2],colors));
  if(k<0)k=14+parseInt(a.slice(-2),16)%3;
  let bg=e,art='';
  const star='M0 -1C.075 -.14 .18 -.09 1 0C.18 .09 .075 .14 0 1C-.075 .14 -.18 .09 -1 0C-.18 -.09 -.075 -.14 0 -1';
  const ridge=(j,col)=>path('M-110 450 '+N(55,i=>'L'+(i*17-110)+' '+Math.round(138+j*47+Math.sin(i*.18+j)*62+Math.sin(i*.57+j*8)*18+Math.cos(i*1.3)*9))+' L815 480Z',col);
  switch(k){
    case 0: // chalk cliffs
      art=g('rising',disc(360,133,82,c))+g('slowWest',path('M-80 220Q124 17 311 185T800 3V450H-80',a))+g('slowEast',path('M-100 310C148 63 225 264 435 169S790 70 790 70V450H-100',b))+path('M-10 252Q220 171 361 296T690 191V410H-10',d)+N(10,i=>line('M340 '+(210+i*7)+'q103 -69 301 -60',e,1.4,'opacity=".6"'));break;
    case 1: // half-moon and distant mountains
      bg=d;art=g('rising',disc(400,130,97,b))+g('slowWest',ridge(0,c))+g('slowEast',ridge(1,a))+ridge(2,e)+g('slowWest',N(14,i=>line('M-90 '+(246+i*7)+'q200 -85 430 7T780 245',d,1,'opacity=".46"')));break;
    case 2: // Scandinavian cut paper
      bg=a;art=rect(38,0,274,390,c)+rect(62,95,225,412,d,112)+disc(482,267,114,b)+rect(342,73,280,3,d)+g('swing',line('M388 -90V140',d,4)+disc(388,156,71,e)+path('M276 160A112 106 0 0 1 500 160Z',b))+disc(171,235,67,e);break;
    case 3:
      bg=a;art=rect(128,25,384,550,e,192)+g('bloom',N(36,i=>line('M320 326V-140',d,1.5,`transform="rotate(${i*10} 320 326)"`)))+N(10,i=>line(`M${100+i*10} 400v-143a${220-i*10} ${220-i*10} 0 0 1 ${440-i*20} 0v143`,c,2))+g('rising',disc(320,213,76,d)+disc(320,213,60,b));break;
    case 4: // night city
      bg=c;art=g('rising',disc(350,147,97,b))+N(17,i=>{
        const h=66+Math.round((1-Math.sin(.55+i*.145))*370+91*Math.sin(i*19)**2);
        const x=i*40-10;return rect(x,394-h,43,h,[e,a,e,c][i%4])+g('windowLights',N(6,j=>rect(x+6+j%2*14,408-h+Math.floor(j/2)*15,10,6,[b,d][(i+j)%2])),'--n:'+i)
      })+N(4,i=>line('M-40 '+(320+i*15)+'L760 215',d,3,'stroke-dasharray="110 120" class="inkDash"'));break;
    case 5:
      bg=a;art=disc(332,201,154,b)+rect(0,279,660,120,c)+g('slowWest',path('M-40 80L210 -56H350L0 150Z',c,'opacity=".32"'))+path('M175 176Q182 286 274 292H364Q450 280 465 176Z',d)+`<ellipse cx="320" cy="176" rx="145" ry="25" fill="${e}"/><ellipse cx="320" cy="179" rx="129" ry="17" fill="${c}"/>`+stratum(4,'steamLine',j=>line('M'+(261+j*37)+' 168c-24 -45 33 -55 -1 -120',a,4,'opacity=".79"'));break;
    case 6:
      bg=d;art=disc(145,262,180,a)+g('bloom',N(19,i=>`<ellipse cx="320" cy="184" rx="220" ry="97" transform="rotate(${i*9.4737} 320 184)" fill="none" stroke="${ref('h')}" stroke-width="8"/>`))+disc(320,184,74,ref('r'))+g('sparkPrint',path(star,c,'transform="translate(495 120)scale(68)"'));break;
    case 7:
      bg=ref('m');art=rect(0,227,640,180,e)+g('rising',disc(320,147,99,ref('y'))+N(8,i=>rect(214,135+i*13,225,1+i*.9,e)))+N(25,i=>line(`M320 228L${i*93-800} 425`,b,1.7))+stratum(10,'horizon',i=>rect(0,230+i*i*1.65,640,2,d));break;
    case 8:
      bg=d;art=g('rock',disc(320,192,146,ref('r'))+N(6,i=>`<ellipse cx="320" cy="192" rx="${243+i*9}" ry="${65+3*i}" fill="none" stroke="${[a,b,c][i%3]}" stroke-width="4" transform="rotate(-21 320 192)"/>`))+g('sparkPrint',path(star,c,'transform="translate(142 115)scale(66)"')+path(star,a,'transform="translate(464 272)scale(47)"'));break;
    case 9:
      bg=e;art=rect(55,55,530,276,a)+disc(320,194,113,b)+g('rock',N(19,i=>rect(95+i*24,184-75*Math.sin(i*.31),12,153,[c,d][i%2],6)))+g('slowEast',disc(192,137,62,d));break;
    case 10:
      bg=e;art=stratum(15,'bobbing',i=>disc((i%5)*146+28,35+153*Math.floor(i/5),66,[d,b,a,c][i%4])+disc((i%5)*146+46,14+153*Math.floor(i/5),24,e));break;
    case 11:
      bg=d;art=disc(143,161,125,c)+N(3,i=>`<g transform="translate(${[90,312,470][i]} 414)rotate(${[-8,14,40][i]})scale(${[.87,1.07,.76][i]})">${g('sway',line('M0 46Q-12 -255 40 -358',a,4)+N(8,j=>path('M0 0Q-154 22 -153 -86Q-68 -105 0 0',[a,b,e][(j+i)%3],`transform="translate(${j*j*.47-2} ${-36-j*40})scale(${(j%2?-1:1)*(1-j*.06)} ${1-j*.047})"`)))}</g>`);break;
    case 12:
      bg=a;art=N(43,i=>line(`M-60 ${50+i*7}C260 ${-215+i*17} 275 ${525-i*9} 710 ${60+i*5}`,ref('h'),2.55,`class="inkDash" stroke-dasharray="226 60" style="--n:${i}"`))+g('slowEast',disc(275,203,53,c,'opacity=".75"'));break;
    case 13:
      bg=c;art=rect(56,39,528,309,d,11)+disc(344,199,185,a)+N(24,i=>disc(344,199,73+4.4*i,'none',`stroke="${e}" stroke-width="2.6"`))+disc(344,199,69,b)+g('spinPrint',disc(344,156,10,d)+disc(344,198,12,a),'transform-origin:344px 199px')+path('M515 70h15l-63 148 -16 22 -13 -8Z',c);break;
    case 14:case 15:case 16:{
      bg='#0b0b19';const off=k-14;
      art=g('rock',N(49,i=>`<ellipse cx="320" cy="191" rx="${194+55*Math.sin(i*.14+off)}" ry="${89+22*Math.cos(i*.14)}" fill="none" stroke="${ref('h')}" stroke-width="2.7" transform="rotate(${(off+1)*i*1.4-35} 320 191)"/>`));break;
    }
  }
  return `<svg class="artPrint" aria-hidden="true" viewBox="0 0 640 390" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${rect(0,0,640,390,bg)}${art}</svg>`
}

