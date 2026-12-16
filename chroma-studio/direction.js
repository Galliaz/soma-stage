// Navigation choreography. Commit a route while the iris covers the old page.
// Anchor travel on the front page keeps the scroll continuous.
const direction=(()=>{
  'use strict';
  const documentRoot=document.documentElement;
  const view=document.getElementById('shutter');
  const shade=view.querySelector('.curtain'), type=view.querySelector('.slip');
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  const enabled=()=>!motion.matches&&!document.body.classList.contains('motionOff');
  const english={home:'Index',advisor:'Advisor',lab:'Color Lab',preview:'Preview',trad:'Heritage',styles:'Atlas',projects:'Collection',process:'Journal'};
  const stack=Array.from(document.querySelectorAll('main > .page'));
  const step=Object.keys(english);
  let jobs=[],pending=null,epoch=0,deadman=0;
  const ease='cubic-bezier(.18,.75,.19,1)';
  const glide='cubic-bezier(.68,.05,.2,1)';
  const transition=(node,frames,opts)=>jobs.push(node.animate(frames,{fill:'both',...opts}));
  function cancel(){
    ++epoch;clearTimeout(deadman);
    jobs.splice(0).forEach(job=>job.cancel());
    view.classList.remove('engaged','covered');pending=null
  }
  function reveal(to){
    const page=document.getElementById(to);
    if(!enabled()||!page.animate)return;
    const head=page.querySelector('.intro');
    if(!head)return;
    head.querySelectorAll('.eyebrow,h1,p,:scope>.row,:scope>button').forEach((node,i)=>{
      node.animate([{opacity:0,transform:'translateY(22px)',clipPath:'inset(0 0 100% 0)'},{opacity:1,transform:'none',clipPath:'inset(0)'}],{duration:475,delay:28+50*i,easing:ease,fill:'backwards'})
    });
    const parts=page.querySelectorAll(':scope>.columns>*, :scope>.sceneHead, :scope>.canvas, :scope>.tabs, :scope>#traditional, :scope>#styleGrid, :scope>#collection, :scope>#records, :scope>.inkRibbon, :scope>.sectionHead');
    parts.forEach((el,i)=>el.animate([{opacity:.04,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:535,delay:Math.min(i,4)*65+90,easing:ease,fill:'backwards'}))
  }
  function expose(){
    if(!pending)return;
    const enter=pending;pending=null;
    view.classList.add('covered');
    enter();
  }
  function finish(){
    try{expose()}finally{cancel()}
  }
  let journey=0;
  let closeup=null;
  function focusOn(node,update){
    if(closeup)closeup.skipTransition();
    if(!enabled()||document.hidden||jobs.length){update();return}
    if(!document.startViewTransition){
      update();
      node.animate?.([{opacity:.28,scale:'.96'},{opacity:1,scale:'1'}],{duration:980,easing:ease});
      return
    }
    documentRoot.dataset.focusArt=node.id;
    const shot=closeup=document.startViewTransition(update);
    shot.ready.catch(()=>{});
    const release=()=>{
      if(closeup===shot){closeup=null;delete documentRoot.dataset.focusArt}
    };
    shot.finished.then(release,release)
  }
  function interrupt(){cancelAnimationFrame(journey);journey=0}
  function travel(section,smooth){
    interrupt();
    const y=scrollY;
    const pad=document.querySelector('header').offsetHeight;
    const wanted=section?document.getElementById(section).getBoundingClientRect().top+y-pad:0;
    const target=Math.max(0,Math.min(documentRoot.scrollHeight-innerHeight,wanted));
    if(!smooth||!enabled()||Math.abs(y-target)<3){window.scrollTo({top:target,behavior:'instant'});return}
    const begin=performance.now();
    function step(now){
      const t=Math.min(1,Math.max(0,(now-begin)/1000));
      const delta=t*t*t*(10+t*(6*t-15));
      window.scrollTo({top:y+(target-y)*delta,behavior:'instant'});
      if(t<1&&enabled())journey=requestAnimationFrame(step);else journey=0
    }
    journey=requestAnimationFrame(step)
  }
  for(const e of ['wheel','touchstart','pointerdown','keydown','resize','pagehide'])window.addEventListener(e,interrupt,{passive:true,capture:true});
  function turn(changed,to,title,commit){
    interrupt();
    closeup?.skipTransition();
    const previous=document.body.dataset.page;
    cancel();
    if(!changed||!enabled()||document.hidden||!view.animate){commit();return}
    const generation=epoch;
    const sign=step.indexOf(previous)>step.indexOf(to)?-1:1;

    type.querySelector('b').textContent=english[to];
    type.querySelector('strong').textContent=title;
    view.classList.add('engaged');
    const duration=1020,mask=view.querySelector('.gateRim');
    const viewRadius=Math.max(1,Math.hypot(innerWidth,innerHeight)*.55);
    mask.style.width=(viewRadius*2)+'px';
    const iris=(r,offset,easing=glide)=>({clipPath:'circle('+r+'px at 50% 50%)',offset,easing});
    pending=()=>{commit();reveal(to)};
    deadman=setTimeout(finish,1380);
    transition(shade,[
      iris(0,0),iris(viewRadius,.36),iris(viewRadius,.584),iris(0,1)
    ],{duration});
    transition(mask,[{transform:'scale(.01)',opacity:0,easing:glide,offset:0},
      {transform:'scale(1)',opacity:.94,offset:.36},
      {transform:'scale(1)',opacity:.94,easing:glide,offset:.584},
      {transform:'scale(.01)',opacity:0,offset:1}],{duration});
    transition(view.querySelector('.votive'),[
      {transform:'rotate('+(-sign*36)+'deg) scale(.72)',opacity:0,easing:ease},
      {transform:'rotate(0deg) scale(1)',opacity:1,offset:.5,easing:glide},
      {transform:'rotate('+(sign*36)+'deg) scale(1.3)',opacity:0}
    ],{duration:890,delay:60});
    transition(type,[
      {transform:'translateY(18px) scale(.95)',filter:'blur(6px)',opacity:0,offset:0,easing:ease},
      {transform:'none',filter:'blur(0px)',opacity:1,offset:.29},
      {transform:'none',filter:'blur(0px)',opacity:1,offset:.67,easing:glide},
      {transform:'translateY(-12px) scale(1.06)',filter:'blur(6px)',opacity:0,offset:1}
    ],{duration:660,delay:158});
    const marker=view.animate([{opacity:1},{opacity:1}],{duration:383});
    jobs.push(marker);
    marker.onfinish=()=>{if(generation===epoch)expose()};
    jobs[0].onfinish=()=>{if(generation===epoch)finish()}
  }
  function project(text,inks){
    if(!enabled()||!text.animate)return;
    const wall=document.getElementById('screening');
    if(wall.classList.contains('frozen'))return;
    text.querySelectorAll('div,h2').forEach((el,i)=>{
      el.animate([{opacity:0,transform:'translateY(12px)',clipPath:'inset(0 100% 0 0)'},{opacity:1,transform:'none',clipPath:'inset(0 0 0 0)'}],{duration:780,delay:150+i*75,easing:ease,fill:'backwards'})
    });
    inks.querySelectorAll('button').forEach((el,i)=>el.animate([{transform:'scaleX(0)',transformOrigin:'left center'},{transform:'scaleX(1)',transformOrigin:'left center'}],{delay:260+i*56,duration:405,easing:ease,fill:'backwards'}))
  }
  const stops=Array.from(document.querySelectorAll('#chapters a'));
  const places=stops.map(a=>document.querySelector(a.hash));
  let tick=0,mark=-1;
  function update(){
    tick=0;
    if(document.body.dataset.page!=='home')return;
    const end=documentRoot.scrollHeight-scrollY-innerHeight<6;
    let selected=0;
    places.forEach((node,i)=>{if(node.getBoundingClientRect().top<innerHeight*.44)selected=i});
    if(end)selected=places.length-1;
    if(selected===mark)return;
    mark=selected;
    stops.forEach((a,i)=>{
      if(i===selected)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current')
    });
    const index=document.querySelector('#nav>a');
    index.classList.toggle('selected',selected<=1);
    if(selected<=1)index.setAttribute('aria-current','page');else index.removeAttribute('aria-current');
    document.getElementById('explore').classList.toggle('selected',selected>1);

  }
  function queue(){if(!tick)tick=requestAnimationFrame(update)}
  const gallery=document.getElementById('gallery');
  const showCards=new IntersectionObserver(([item])=>{
    if(!item.isIntersecting)return;
    gallery.classList.add('developed');showCards.disconnect()
  },{threshold:.12});
  showCards.observe(gallery);
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  window.addEventListener('studio:route',()=>{
    mark=-1;queue();
    for(const section of stack){
      if(section.hidden)continue;
      const intro=section.querySelector('.intro');
      if(intro)intro.dataset.latin=english[section.id];
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&jobs.length)finish()});
  motion.addEventListener?.('change',()=>{if(motion.matches&&jobs.length)finish()});
  window.addEventListener('studio:play',()=>{if(!enabled()&&jobs.length)finish()});
  document.querySelectorAll('.lead .typeCell').forEach((node,k)=>node.style.setProperty('--at',k));
  document.querySelectorAll('#nav>:is(a,div)').forEach((node,k)=>node.style.setProperty('--step',k));
  // Prevent the browser's scroll restoration from fighting an anchor after a history traversal.
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  return {turn,project,enabled,travel,focusOn};
})();
