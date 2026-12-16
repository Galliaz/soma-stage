// All coordinates in the six photographic scenes share a 1500 × 1000 image plane.
// Only the optical pass is drawn into a canvas; photographs keep their native pixels.
'use strict';
const optics=(()=>{
  const {PI,sin,cos,max,min,sqrt,floor,abs,pow}=Math,TAU=2*PI;
  let seed=691;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const seeds=Array.from({length:1296},()=>[random(),random(),random(),random(),random(),random()]);
  const sat=x=>min(1,max(0,x));
  const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};
  const sources=[];
  function bead(color,spokes=false){
    const q=make(96,96),f=q.createRadialGradient(48,48,1,48,48,48);
    f.addColorStop(0,'#ffffff');f.addColorStop(.12,color+'dc');f.addColorStop(.32,color+'3e');f.addColorStop(1,color+'00');
    q.fillStyle=f;q.fillRect(0,0,96,96);
    if(spokes){
      q.fillStyle='#fffffff2';
      q.fill(new Path2D('M48 0Q50 44 52 45L96 48Q54 49 51 52L48 96Q46 54 44 51L0 48Q41 47 45 44Z'))
    }
    return q.canvas
  }
  const light=bead('#fff2ce'),snow=bead('#c6eaff'),spark=bead('#fff7f1',true),prism=bead('#ffc0fe',true);
  function soft(color){
    const p=make(128,128),g=p.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,color);g.addColorStop(.55,color+'65');g.addColorStop(1,color+'00');p.fillStyle=g;p.fillRect(0,0,128,128);return p.canvas
  }
  const milk=soft('#fff9f1'),dawn=soft('#ffbc70'),aqua=soft('#7dffff');
  const fog=(()=>{
    // A small bank of billows drawn once. Each bank travels with its own wind.
    const q=make(480,144);
    for(let i=0;i<112;i++){
      const [a,b,c,d]=seeds[i],w=10+100*c,h=8+29*d;
      q.globalAlpha=.07*(1-abs(a*2-1))**.7;
      q.drawImage(milk,80+a*320-w,72+(b-.5)*48-h,w*2,h*2)
    }
    return q.canvas
  })();
  function stamp(p,tex,x,y,rx,opacity,ry=rx){
    if(rx<=.01||ry<=.01||opacity<.002)return;
    p.globalAlpha=sat(opacity);p.drawImage(tex,x-rx,y-ry,2*rx,2*ry);
  }
  function motes(p,t,n,wind,v,mag=1,texture=light){
    for(let i=0;i<n;i++){
      const [a,b,s,u,f,g]=seeds[i];
      const x=((a*1620+t*wind*(.35+s)+1700)%1620)-60+23*cos(t*.5+u*7);
      const y=((b*1120+t*v*(.6+u)+1120*500)%1120)-60+12*sin(t*.4+s*15);
      const life=.5+.5*cos(t*(.6+u)+f*TAU);
      stamp(p,i%37===0?spark:texture,x,y,mag*(3+g*g*13)*(i%37===0?1.5:1),life*life*(.15+.77*s))
    }
  }
  function birds(p,t,amount,horizon,dark){
    p.save();p.fillStyle=dark;
    for(let j=0;j<amount;j++){
      const [a,b,s,f]=seeds[j],u=((t/19)+.19+.019*j+.021*f)%1;
      const x=1680-u*1860,y=horizon+36*sin(t*.4+a*2)+j*11+65*(b-.5);
      const lift=sin(t*(3.1+s)+j*1.04)*(.18+.83*pow(sin(t*.82+s),4))-.16;
      const size=.52+s*.64;
      p.save();p.translate(x,y);p.rotate(.08+.12*cos(t*.65+f*8));p.scale(size,size);
      p.globalAlpha=.56+.32*a;
      for(let side of [-1,1]){
        p.save();p.scale(side,1);p.beginPath();p.moveTo(0,1);p.quadraticCurveTo(9,-7,19,lift*13);p.quadraticCurveTo(8,-3,1,4);p.closePath();p.fill();p.restore()
      }
      p.restore()
    }
    p.restore()
  }
  function sunset(p,t,n){
    p.globalCompositeOperation='screen';
    const breathe=.5+sin(t*.83)*.5;
    stamp(p,dawn,927,559,190+breathe*126,.33+breathe*.28);
    stamp(p,light,927,559,108+.9*breathe*24,.9);
    stamp(p,dawn,925,560,465,.38+.2*sin(t),6);
    for(let i=0;i<11;i++){
      const f=seeds[i],x=(t*(12+f[2]*23)+f[0]*2900)%2900-700;
      stamp(p,fog,x,485+f[1]*478+25*sin(i+t*.49),410,.22+.24*f[3],52+f[0]*97)
    }
    motes(p,t,n?46:172,17,-20,1.03);
    p.globalCompositeOperation='source-over';
    if(!n)birds(p,t*.89,5,396,'#663844')
  }
  function ridges(p,t,n){
    for(let i=0;i<(n?7:20);i++){
      const [a,b,s,g]=seeds[i];
      const x=((a*3100+t*(35+b*29))%3100)-750;
      stamp(p,fog,x,160+690*s+27*sin(b*9+t*.41),410+240*b,.47+.32*g,50+112*g)
    }
    if(!n)birds(p,t,7,288,'#0b2c36');
    p.globalCompositeOperation='lighter';
    motes(p,t,n?21:81,36,-13,1);
  }
  function arcade(p,t,n){
    // The moving edge of a cast shadow follows the masonry, leaving the sky clear.
    const shift=68*sin(t*.54);
    p.save();
    p.clip(new Path2D('M0 0H85Q372 157 455 377Q158 633 0 1000Z'));
    const umbra=p.createLinearGradient(0,491+shift,36,613+shift);
    umbra.addColorStop(0,'#59120800');umbra.addColorStop(1,'#43130242');
    p.fillStyle=umbra;p.fillRect(0,425,480,590);p.restore();
    const x=802+84*sin(t*.45);
    p.fillStyle='#411212';p.globalAlpha=.16;
    p.beginPath();p.moveTo(x,1000);p.lineTo(1323,611);p.lineTo(1423,1000);p.fill();
    p.globalCompositeOperation='screen';
    const ray=235+sin(t*.61)*140;
    stamp(p,dawn,ray,373,290,.34);
    for(let i=0;i<5;i++){
      p.save();p.translate(ray+31*i,20);p.rotate(.51);
      stamp(p,milk,0,206,6+i*5,.091,620);p.restore()
    }
    motes(p,t,n?28:127,32,13,.92);
    if(!n){
      p.save();p.globalCompositeOperation='source-over';
      p.clip(new Path2D('M486 800C583 539 925 284 1425 238L1320 608Z'));
      birds(p,t*1.45+5,3,425,'#fff8dd');p.restore()
    }
  }
  function mapLights(im,key){
    if(sources[key])return sources[key];
    if(!im.naturalWidth)return [];
    const q=make(360,240),points=[];
    try{
      q.drawImage(im,0,0,360,240);
      const data=q.getImageData(0,0,360,240).data;
      for(let i=0;i<10000&&points.length<600;i++){
        const x=floor(360*random()),y=floor(240*random()),j=(x+y*360)*4;
        if(data[j]+data[j+1]+data[j+2]>(key===3?629:542)&&random()<.7)
          points.push([x/360*1500,y/240*1000])
      }
    }catch{/* Local multi-file previews may restrict reading pixels. */}
    if(points.length<30)for(const [a,b] of seeds.slice(0,80))points.push([1500*a,1000*b]);
    sources[key]=points;return points
  }
  function glass(p,t,n,im){
    const marks=mapLights(im,3);
    p.globalCompositeOperation='lighter';
    const beam=710+cos(.62*t)*850;
    p.save();p.translate(beam,550);p.rotate(.39);
    stamp(p,milk,0,0,213,.16,1050);stamp(p,aqua,38,0,64,.21,950);
    p.restore();
    for(let i=0;i<min(marks.length,n?44:290);i++){
      const [x,y]=marks[i],[a,b,c,d]=seeds[i];
      const beat=pow(.5+.5*sin(a*TAU+t*(.95+c)),11);
      const bright=sat(1-abs(x-beam+(y-550)*.36)/250);
      const k=(.12+.75*bright)*beat;
      if(i%6===0){
        p.save();p.translate(x,y);p.rotate(t*.23+a*15);
        stamp(p,i%12?prism:spark,0,0,11+b*48*(.3+beat*.71),k+.65*beat);p.restore()
      }else stamp(p,d>.6?snow:prism,x,y,4+13*c,k+.34*beat)
    }
    motes(p,t,n?18:68,13,-34,.9,snow)
  }
  function coffee(p,t,n){
    // Steam advects upward from the ellipse of the coffee. Consecutive parcels
    // have the same history, so each plume curls without flickering.
    p.globalCompositeOperation='screen';
    const grain=n?24:67;
    for(let branch=0;branch<4;branch++){
      const start=645+branch*47;
      for(let i=0;i<grain;i++){
        const v=i/grain,age=v*3.6,phi=branch*1.14+(t-age)*1.8;
        const x=start+v*(66*sin(phi-v*3)+36*sin(phi*1.27+branch-v*8)-53*v)+14*sin(phi*1.5)*sin(v*PI);
        const y=456-v*422;
        const span=7+v*(26+sin(phi)*8);
        const alpha=(.032+.048*(sin(phi+.8)+1))*(1-v)**.8*sat(v*16);
        stamp(p,milk,x,y,span,alpha*49/grain,span*1.8)
      }
    }
    p.save();p.translate(1260+60*sin(t*.5),190);p.rotate(.86);
    stamp(p,dawn,0,0,180,.19,1170);p.restore();
    motes(p,t,n?24:126,-31,-22,1.02)
  }
  const foam=[844,784,660,624,545,496,542,541,435,342,273,234,267,244,102,39];
  function water(p,t,n,im){
    p.globalCompositeOperation='screen';
    const count=n?143:1230;
    for(let i=0;i<count;i++){
      const [a,b,c,d,f,z]=seeds[i],at=15*a,h=floor(at);
      const baseY=foam[h]+(at-h)*(foam[h+1]-foam[h]);
      const life=(b+t*(.38+z*.65))%1,wind=sin(a*22+t*1.42)*.5+.5;
      const x=at*100+life*(55*d+55*wind),y=baseY+(f-.5)*58-(.29+.73*wind)*4*life*(1-life)*(22+121*c*c);
      p.globalAlpha=.85*sin(PI*life)**2*(.22+.78*d);p.fillStyle='#e8ffff';
      const size=1+z*z*3;
      p.fillRect(x,y,size,size);
      if(i%21===0)stamp(p,snow,x,y,11+16*z,.33*wind);
      if(i%58===0)stamp(p,fog,at*100,baseY+21-104*life,210,wind*.48*sin(PI*life),60)
    }
    const marks=mapLights(im,5);
    for(let i=0;i<min(marks.length,n?20:275);i++){
      const [x,y]=marks[i],f=pow(.5+.5*sin(t*2+x*.008+y*.023),6);
      stamp(p,i%10===0?spark:snow,x,y,i%10===0?22:8,.74*f)
    }
    stamp(p,aqua,860+410*cos(t*.41),726+145*sin(t*.59),506,.16,302)
  }
  const paint=[sunset,ridges,arcade,glass,coffee,water];
  return function expose({p,w,h,index,fx,fy,image},t){
    const s=max(w/1500,h/1000);
    p.save();p.setTransform(s,0,0,s,(w-1500*s)*fx,(h-1000*s)*fy);
    paint[index](p,t,w<275,image);p.restore()
  }
})();
