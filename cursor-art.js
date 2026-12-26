(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)');
 if(reduced.matches||!fine.matches)return;
 const canvas=document.createElement('canvas');canvas.className='cursor-art';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
 const ctx=canvas.getContext('2d');let width,height,frame=0,glow=null,letters=[];
 const chars=[...new Set(window.PORTFOLIO.projects.map(p=>p.title+p.desc).join('').match(/[\u3400-\u9fff]/g)||[])];
 function resize(){width=innerWidth;height=innerHeight;const scale=1;canvas.width=width*scale;canvas.height=height*scale;ctx.setTransform(scale,0,0,scale,0,0)}
 function draw(time){
  ctx.clearRect(0,0,width,height);
  if(glow&&time-glow.time<1100){const alpha=(1-(time-glow.time)/1100)*.64;const gradient=ctx.createRadialGradient(glow.x,glow.y,0,glow.x,glow.y,104);gradient.addColorStop(0,`rgba(255,255,255,${alpha})`);gradient.addColorStop(.36,`rgba(245,249,250,${alpha*.58})`);gradient.addColorStop(1,'rgba(239,245,239,0)');ctx.fillStyle=gradient;ctx.fillRect(glow.x-104,glow.y-104,208,208)}else glow=null;
  letters=letters.filter(p=>time-p.time<1700);
  for(const p of letters){const age=(time-p.time)/1850;ctx.font='25px "Songti SC", "SimSun", serif';ctx.textAlign='center';ctx.fillStyle=`rgba(255,255,255,${Math.min(1,(1-age)*1.9)})`;ctx.shadowColor='rgba(42,61,65,.8)';ctx.shadowBlur=7;ctx.strokeStyle=`rgba(62,78,83,${(1-age)*.66})`;ctx.lineWidth=1;ctx.strokeText(p.char,p.x+age*6,p.y-age*34);ctx.fillText(p.char,p.x+age*6,p.y-age*34);ctx.shadowBlur=0}
  frame=glow||letters.length?requestAnimationFrame(draw):0;
 }
 function start(){if(!frame)frame=requestAnimationFrame(draw)}
 document.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||reduced.matches||document.hidden)return;glow={x:e.clientX,y:e.clientY,time:performance.now()};start()},{passive:true});
 document.addEventListener('click',e=>{
  if(reduced.matches||e.detail===0)return;
  if(!chars.length)return;
  letters.push({x:Math.max(12,Math.min(width-12,e.clientX)),y:Math.max(40,e.clientY-8),time:performance.now(),char:chars[Math.random()*chars.length|0]});letters=letters.slice(-12);start();
 });
 function clear(){cancelAnimationFrame(frame);frame=0;glow=null;letters=[];ctx.clearRect(0,0,width,height)}
 reduced.addEventListener('change',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});addEventListener('resize',resize);resize();
})();
