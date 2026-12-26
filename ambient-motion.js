/* Small canvas layers leave the original typography available to assistive technology. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const quality=matchMedia('(max-width: 640px)').matches?'mobile':matchMedia('(max-width: 1100px)').matches?'mid':'full';
 function fluidCanvas(host,kind){
  if(reduced.matches)return;
  const canvas=document.createElement('canvas');canvas.className='fluid-field';canvas.setAttribute('aria-hidden','true');host.prepend(canvas);
  const ctx=canvas.getContext('2d',{alpha:true}),count=quality==='full'?34:quality==='mid'?22:12,points=Array.from({length:count},(_,i)=>({a:Math.random()*Math.PI*2,r:.16+Math.random()*.42,s:.25+Math.random()*.65,phase:Math.random()*Math.PI*2,hue:kind==='loader'&&i%7===0?42+Math.random()*10:178+Math.random()*26}));
  let w=0,h=0,dpr=1,raf=0,visible=true,last=0;
  const resize=()=>{const box=host.getBoundingClientRect();w=box.width;h=box.height;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=w*dpr;canvas.height=h*dpr;canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0)};
  const draw=t=>{raf=0;if(document.hidden||!visible)return;const dt=Math.min((t-(last||t-16))/16,2);last=t;ctx.clearRect(0,0,w,h);const cx=w*(kind==='loader'?.54:.5),cy=h*(kind==='loader'?.48:.5),scale=Math.min(w,h);
   for(const p of points){p.a+=.0014*p.s*dt;const swirl=Math.sin(t*.00028+p.phase)*.32+Math.cos(t*.00017+p.phase*.7)*.16;const rr=scale*p.r*(1+Math.sin(t*.00024+p.phase)*.045);const x=cx+Math.cos(p.a+swirl)*rr*(kind==='loader'?1.2:1.5);const y=cy+Math.sin(p.a+swirl)*rr*.62;const g=ctx.createRadialGradient(x,y,0,x,y,scale*(kind==='loader'?.09:.07));g.addColorStop(0,`hsla(${p.hue},36%,${kind==='loader'?78:92}%,${kind==='loader'?.18:.075})`);g.addColorStop(.42,`hsla(${p.hue},28%,${kind==='loader'?68:77}%,${kind==='loader'?.075:.035})`);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,scale*(kind==='loader'?.11:.085),0,Math.PI*2);ctx.fill();}
   ctx.save();ctx.translate(cx,cy);ctx.rotate(Math.sin(t*.00018)*.16);ctx.lineWidth=1;for(let j=0;j<(kind==='loader'?6:3);j++){ctx.strokeStyle=kind==='loader'?(j%3===0?'rgba(173,139,70,.12)':'rgba(75,126,125,.13)'):'rgba(168,199,198,.08)';ctx.beginPath();for(let k=0;k<=90;k++){const a=k/90*Math.PI*2;const petals=kind==='loader'?Math.sin(a*5+t*.00025+j):Math.sin(a*3+t*.00025+j);const r=scale*(.105+j*.04)+petals*scale*(kind==='loader'?.032:.025);const x=Math.cos(a)*r,y=Math.sin(a)*r*.6; k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}ctx.restore();raf=requestAnimationFrame(draw)};
  const start=()=>{if(!raf&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(draw)};resize();start();new ResizeObserver(resize).observe(host);new IntersectionObserver(es=>{visible=es[0].isIntersecting;start()}).observe(host);document.addEventListener('visibilitychange',start);return()=>{cancelAnimationFrame(raf);canvas.remove()}
 }
  const hero=document.querySelector('.hero'),loader=document.querySelector('.opening-curtain');if(hero){const wash=document.createElement('div');wash.className='ambient-wash';hero.prepend(wash);fluidCanvas(hero,'hero')}if(loader)fluidCanvas(loader,'loader');
  if(hero)hero.querySelectorAll('.hero-title,.hero-top,.hero-bottom,.paper-exhibit').forEach(el=>el.style.zIndex='3');
 reduced.addEventListener('change',()=>{if(reduced.matches)document.querySelectorAll('.fluid-field,.ambient-wash').forEach(e=>e.remove())});
 document.addEventListener('click',e=>{if(reduced.matches||e.detail===0)return;const target=e.target.closest('h1,h2,h3,.hero-title p,.section-heading,.project-meta h3,.loader-theme');if(!target)return;const text=(target.textContent||'').trim();if(!text)return;const node=document.createElement('span');node.className='glitch-trail';node.dataset.text=text.slice(0,18);node.textContent=text.slice(0,18);node.style.left=Math.min(innerWidth-180,Math.max(12,e.clientX+10))+'px';node.style.top=Math.min(innerHeight-30,Math.max(14,e.clientY-16))+'px';document.body.append(node);setTimeout(()=>node.remove(),760)});
 })();

(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer: fine)');
 const states=new Map();let frame=0,last=0,pointer={x:-10000,y:-10000};
 const selector='.name-mask,.loader-theme,.type-line,.detail-head h1,.about-label h2';
 function build(s){
  const el=s.el,r=el.getBoundingClientRect();if(!r.width||!r.height)return;
  el.classList.remove('particle-ready');
  const pad=s.strong?42:16,w=Math.ceil(r.width+pad*2),h=Math.ceil(r.height+pad*2);
  const ink=document.createElement('canvas');ink.width=w;ink.height=h;
  const ctx=ink.getContext('2d',{willReadFrequently:true});
  const walker=document.createTreeWalker(s.source,NodeFilter.SHOW_TEXT);let node;
  while(node=walker.nextNode()){
   const style=getComputedStyle(node.parentElement),size=parseFloat(style.fontSize);
   ctx.font=`${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`;
   ctx.fillStyle=style.color;ctx.strokeStyle=style.webkitTextStrokeColor;ctx.lineWidth=parseFloat(style.webkitTextStrokeWidth)||0;
   const chars=Array.from(node.textContent);let offset=0;
   for(const char of chars){
    const range=document.createRange();range.setStart(node,offset);offset+=char.length;range.setEnd(node,offset);
    const box=range.getBoundingClientRect();if(!box.width||!char.trim())continue;
    const m=ctx.measureText(char),ascent=m.fontBoundingBoxAscent??size*.8,descent=m.fontBoundingBoxDescent??size*.2;
    const x=box.left-r.left+pad,y=box.top-r.top+pad+(box.height-ascent-descent)/2+ascent;
    ctx.fillText(char,x,y);if(ctx.lineWidth&&style.webkitTextStrokeWidth!=='0px')ctx.strokeText(char,x,y);
   }
  }
  const pixels=ctx.getImageData(0,0,w,h).data,step=s.strong?1.7:1.25,points=[];
  for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
   const i=(Math.floor(y)*w+Math.floor(x))*4;if(pixels[i+3]<65)continue;
   points.push({x,y,homeX:x,homeY:y,vx:0,vy:0,phase:Math.random()*Math.PI*2,color:`rgba(${pixels[i]},${pixels[i+1]},${pixels[i+2]},${Math.min(1,pixels[i+3]/210)})`});
  }
  if(!points.length)return;
  Object.assign(s,{points,pad,w,h});
  const dpr=Math.min(devicePixelRatio||1,2);s.canvas.width=Math.round(w*dpr);s.canvas.height=Math.round(h*dpr);
  Object.assign(s.canvas.style,{width:w+'px',height:h+'px',left:-pad+'px',top:-pad+'px'});
  s.ctx.setTransform(dpr,0,0,dpr,0,0);el.classList.add('particle-ready');draw(s,0,1);start();
 }
 function draw(s,time,dt){
  const r=s.el.getBoundingClientRect(),ctx=s.ctx;ctx.clearRect(0,0,s.w,s.h);
  const mx=pointer.x-r.left+s.pad,my=pointer.y-r.top+s.pad,radius=s.strong?68:35;
  for(const p of s.points){
   const dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy),wave=Math.sin(time*.00065+p.phase)*(s.strong?.38:.12);
   p.vx+=(p.homeX+wave-p.x)*.016*dt;p.vy+=(p.homeY+wave*.6-p.y)*.016*dt;
   if(fine.matches&&d<radius&&d>.1){const push=(1-d/radius)*(s.strong?.7:.16)*dt;p.vx+=dx/d*push;p.vy+=dy/d*push}
   const friction=Math.pow(.87,dt);p.vx*=friction;p.vy*=friction;p.x+=p.vx*dt;p.y+=p.vy*dt;
   ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,s.strong?.75:.64,0,Math.PI*2);ctx.fill();
  }
 }
 function tick(time){
  frame=0;if(reduced.matches||document.hidden)return;
  const dt=Math.min((time-(last||time-16.7))/16.7,2);last=time;let active=false;
  for(const s of states.values())if(s.visible&&s.points&&s.el.getClientRects().length&&getComputedStyle(s.el).visibility!=='hidden'){draw(s,time,dt);active=true}
  if(active)frame=requestAnimationFrame(tick);else last=0;
 }
 function start(){if(!frame&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick)}
 const visibility=new IntersectionObserver(entries=>{for(const e of entries){const s=states.get(e.target);if(s){s.visible=e.isIntersecting;if(s.visible&&!s.points)build(s)}}start()});
 const sizes=new ResizeObserver(entries=>{if(!reduced.matches)for(const e of entries){const s=states.get(e.target);if(s)build(s)}});
 function sync(){
  for(const [el,s] of states)if(!el.isConnected){visibility.unobserve(el);sizes.unobserve(el);states.delete(el)}
  if(reduced.matches)return;
  document.querySelectorAll(selector).forEach(el=>{
   if(states.has(el))return;
   const source=document.createElement('span');source.className='particle-source';source.append(...el.childNodes);el.append(source);
   const canvas=document.createElement('canvas');canvas.className='particle-type';canvas.setAttribute('aria-hidden','true');el.append(canvas);el.classList.add('particle-host');
   const s={el,source,canvas,ctx:canvas.getContext('2d'),strong:el.matches('.name-mask,.loader-theme'),visible:false};states.set(el,s);sizes.observe(el);visibility.observe(el);
  });
  start();
 }
 document.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')pointer={x:e.clientX,y:e.clientY}},{passive:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)pointer={x:-10000,y:-10000}});
 document.addEventListener('portfolio:render',()=>requestAnimationFrame(sync));
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;last=0;pointer={x:-10000,y:-10000}}else start()});
 reduced.addEventListener('change',()=>{
  if(reduced.matches){cancelAnimationFrame(frame);frame=0;for(const s of states.values())s.el.classList.remove('particle-ready')}
  else{sync();for(const s of states.values())build(s)}
 });
 document.fonts.ready.then(sync);
})();

/* Depth is carried by a few slow points, not by adding more artwork. */
(()=>{
 const canvas=document.querySelector('.hero-particle-field'),hero=document.querySelector('.hero'),ctx=canvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let width=0,height=0,frame=0,visible=false;
 const stars=Array.from({length:48},()=>({x:Math.random(),y:Math.random(),r:.55+Math.random()*1.15,phase:Math.random()*6.28}));
 function resize(){width=hero.clientWidth;height=hero.clientHeight;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
 function tick(t){frame=0;if(!visible||document.hidden||reduced.matches)return;ctx.clearRect(0,0,width,height);
  for(const s of stars){const x=s.x*width+Math.sin(t*.00007+s.phase)*14,y=s.y*height+Math.cos(t*.00009+s.phase)*12;ctx.fillStyle=`rgba(70,92,102,${.16+Math.sin(t*.00035+s.phase)*.07})`;ctx.beginPath();ctx.arc(x,y,s.r,0,Math.PI*2);ctx.fill()}
  frame=requestAnimationFrame(tick);
 }
 function start(){if(!frame&&visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick)}
 new ResizeObserver(resize).observe(hero);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;start()}).observe(hero);
 document.addEventListener('visibilitychange',start);reduced.addEventListener('change',()=>{ctx.clearRect(0,0,width,height);start()});
})();

/* A sparse original pentatonic phrase, with a soft strike and long music-box decay. */
(()=>{
 const button=document.createElement('button');button.className='sound-toggle';button.type='button';button.setAttribute('aria-pressed','false');button.textContent='音境 / 开启';button.setAttribute('aria-label','开启轻柔八音盒音境');document.querySelector('.hero-bottom').append(button);
 let audio,master,enabled=false,index=0,lastNote=-Infinity;
 const melody=[74,78,81,85,81,78,76,81,83,78,76,73];
 button.addEventListener('click',async()=>{
  const next=!enabled;
  if(next){
   try{
    if(!audio){
     const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)return;
     audio=new AudioContext();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);
    }
    await audio.resume();
   }catch{return}
  }
  enabled=next;master?.gain.setTargetAtTime(enabled?.18:0,audio.currentTime,.28);
  button.setAttribute('aria-pressed',String(enabled));button.textContent=enabled?'音境 / 已开启':'音境 / 开启';button.setAttribute('aria-label',enabled?'关闭八音盒音境':'开启轻柔八音盒音境');
 });
 function note(e){
  if(!enabled||audio?.state!=='running'||document.hidden||e.pointerType==='touch')return;
  const now=audio.currentTime;if(now-lastNote<.65)return;lastNote=now;
  const hz=440*Math.pow(2,(melody[index++%melody.length]-69)/12);
  const envelope=audio.createGain();envelope.gain.setValueAtTime(0,now);envelope.gain.linearRampToValueAtTime(.065,now+.065);envelope.gain.exponentialRampToValueAtTime(.0001,now+3.2);envelope.connect(master);
  [1,2,3.99].forEach((ratio,i)=>{const oscillator=audio.createOscillator(),partial=audio.createGain();oscillator.type='sine';oscillator.frequency.value=hz*ratio;partial.gain.value=[1,.18,.035][i];oscillator.connect(partial);partial.connect(envelope);oscillator.start(now);oscillator.stop(now+3.3);oscillator.onended=()=>{oscillator.disconnect();partial.disconnect();if(i===2)envelope.disconnect()}});
 }
 document.querySelector('#hero-title').addEventListener('pointermove',note,{passive:true});
 function hush(){if(master){master.gain.cancelScheduledValues(audio.currentTime);master.gain.setTargetAtTime(0,audio.currentTime,.18)}}
 function restore(){if(enabled&&!document.hidden&&!document.querySelector('#lightbox').open&&!document.querySelector('#home-view').hidden)master.gain.setTargetAtTime(.18,audio.currentTime,.3)}
 document.addEventListener('visibilitychange',()=>document.hidden?hush():restore());
 document.addEventListener('portfolio:render',()=>document.querySelector('#home-view').hidden?hush():restore());
 new MutationObserver(()=>document.querySelector('#lightbox').open?hush():restore()).observe(document.querySelector('#lightbox'),{attributes:true,attributeFilter:['open']});
})();

/* Each rail has a canonical group and visual copies; wrapping never changes direction. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');const controllers=new Map();
 function create(rail){
  const track=rail.querySelector('.rail-track'),group=rail.querySelector('.rail-group'),shell=rail.parentElement;
  const events=new AbortController(),options={signal:events.signal};
  let cycle=0,base=0,position=0,frame=0,last=0,visible=false,hover=false,focused=false,dragging=false,hold=0,step=0;
  function stop(){cancelAnimationFrame(frame);frame=0;last=0}
  function normalize(){if(!base||focused)return;const current=rail.scrollLeft;if(current<base||current>=base+cycle)rail.scrollLeft=base+((current-base)%cycle+cycle)%cycle;position=rail.scrollLeft}
  function setup(){
   stop();track.querySelectorAll('[data-copy]').forEach(el=>el.remove());cycle=group.getBoundingClientRect().width;base=0;step=0;
   if(!cycle)return;
   if(!reduced.matches&&group.children.length>1){
    const count=Math.ceil(rail.clientWidth/cycle)+1;
    for(let i=0;i<count*2;i++){
     const copy=group.cloneNode(true);copy.dataset.copy='';copy.setAttribute('aria-hidden','true');copy.querySelectorAll('a').forEach(a=>a.tabIndex=-1);
     if(i<count)track.insertBefore(copy,group);else track.append(copy);
    }
    base=count*cycle;
   }
   rail.scrollLeft=base;position=rail.scrollLeft;rail.dataset.cycle=String(cycle);rail.dataset.base=String(base);start();
  }
  function tick(time){
   frame=0;if(!visible||document.hidden)return;
   const delta=Math.min(time-(last||time),40);last=time;
   const paused=hover||focused||dragging||time<hold||reduced.matches;
   rail.dataset.motion=paused?'paused':'playing';
   if(Math.abs(step)>.5){const move=step*(1-Math.exp(-delta/150));step-=move;position+=move;rail.scrollLeft=position;normalize()}
   else if(!paused&&base){position+=delta*(innerWidth<641?.018:.027);rail.scrollLeft=position;const fractional=position-Math.round(position);normalize();position+=fractional}
   if((base&&!paused)||Math.abs(step)>.5||time<hold)frame=requestAnimationFrame(tick);else last=0;
  }
  function start(){if(!frame&&visible&&!document.hidden){position=rail.scrollLeft;frame=requestAnimationFrame(tick)}}
  function pauseForGesture(){hold=performance.now()+1600;step=0;start()}
  rail.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;start()}},options);
  rail.addEventListener('pointerleave',()=>{hover=false;start()},options);
  rail.addEventListener('focusin',()=>{focused=true;step=0;start()},options);
  rail.addEventListener('focusout',e=>{focused=rail.contains(e.relatedTarget);if(!focused){normalize();start()}},options);
  rail.addEventListener('pointerdown',()=>{dragging=true;pauseForGesture()},options);
  for(const type of ['pointerup','pointercancel'])window.addEventListener(type,()=>{if(dragging){dragging=false;pauseForGesture()}},options);
  rail.addEventListener('wheel',pauseForGesture,{...options,passive:true});
  rail.addEventListener('scroll',()=>{if(hover||focused||dragging||performance.now()<hold){normalize();position=rail.scrollLeft}},{...options,passive:true});
  rail.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();move(e.key==='ArrowRight'?1:-1)},options);
  function move(direction){if(reduced.matches){rail.scrollBy({left:direction*rail.clientWidth*.65,behavior:'instant'});return}step+=direction*rail.clientWidth*.65;hold=performance.now()+1800;start()}
  shell.querySelector('.rail-prev').addEventListener('click',()=>move(-1),options);shell.querySelector('.rail-next').addEventListener('click',()=>move(1),options);
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;visible?start():stop()});observer.observe(rail);
  let oldWidth=0;const sizes=new ResizeObserver(()=>{if(rail.clientWidth&&rail.clientWidth!==oldWidth){oldWidth=rail.clientWidth;setup()}});sizes.observe(rail);
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start(),options);reduced.addEventListener('change',setup,options);
  setup();return()=>{events.abort();observer.disconnect();sizes.disconnect();stop()};
 }
 function sync(){for(const [rail,cleanup] of controllers)if(!rail.isConnected){cleanup();controllers.delete(rail)}document.querySelectorAll('.project-rail').forEach(rail=>{if(!controllers.has(rail))controllers.set(rail,create(rail))})}
 document.addEventListener('portfolio:render',sync);sync();
})();
