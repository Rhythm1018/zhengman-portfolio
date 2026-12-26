/* Contexts own their animations; filtering and routing never accumulate triggers. */
(()=>{
 if(!window.gsap||!window.ScrollTrigger)return;
 gsap.registerPlugin(ScrollTrigger);
 const seen=new WeakSet();
 let context,frame=0,refreshFrame=0;
 const media=gsap.matchMedia();
 document.querySelectorAll('.section-heading .eyebrow,.section-display,.footer-top .eyebrow').forEach(el=>{
   const text=el.textContent;
   el.textContent='';
   const mask=document.createElement('span'),line=document.createElement('span');
   mask.className='type-mask';line.className='type-line';line.textContent=text;mask.append(line);el.append(mask);
 });
 media.add('(prefers-reduced-motion: no-preference)',()=>{
   const home=document.querySelector('#home-view'),hero=document.querySelector('.hero');
   if(!home.hidden&&(!location.hash||location.hash==='#home')){
     hero.classList.add('hero-opening');
     const intro=gsap.timeline({defaults:{ease:'sine.out'},onComplete:()=>hero.classList.remove('hero-opening')});
     intro.set('.opening-curtain',{display:'flex'})
       .from('.loader-index,.loader-status,.loader-mark',{y:10,opacity:0,duration:.9},0)
       .from('.opening-curtain i',{scaleX:0,duration:1.5},.1)
       .to('.opening-curtain',{opacity:0,duration:1.5,ease:'sine.inOut'},1.6)
       .from('.name-mask',{opacity:0,duration:1.65,clearProps:'opacity'},1.8)
       .from('.paper-sheet',{y:35,opacity:0,duration:1.8,stagger:.16,clearProps:'transform,opacity'},1.75)
       .from('.hero-title>p',{y:12,opacity:0,duration:1.3,stagger:.16,clearProps:'transform,opacity'},2)
       .from('.hero-top,.hero-bottom',{y:10,opacity:0,duration:1.2,clearProps:'transform,opacity'},2.3)
       .set('.opening-curtain',{display:'none'});
   }
   function reveal(item,index=0){
     if(seen.has(item))return;
     const image=item.matches('.project-row')?null:item.querySelector('img');
     const tl=gsap.timeline({scrollTrigger:{trigger:item,start:'top 92%',once:true},defaults:{ease:'power4.out'},onStart:()=>seen.add(item)});
     tl.from(item,{y:65,opacity:0,duration:1.2,delay:.3+(index%2)*.13,clearProps:'transform,opacity'});
     // Keep full artwork visible at rest; the reveal is a temporary mask, not a crop.
     if(image)tl.from(image,{clipPath:'inset(0 0 100% 0)',duration:1.55,clearProps:'clipPath'},.35+(index%2)*.13);
   }
   function build(){
     frame=0;
     context?.revert();
     context=gsap.context(()=>{
       const root=home.hidden?document.querySelector('#detail-view'):home;
       root.querySelectorAll('.section-heading,.section-display').forEach(heading=>{
         if(seen.has(heading))return;
         const type=heading.querySelector('.type-line'),sub=heading.querySelector('h2,h1');
         const tl=gsap.timeline({scrollTrigger:{trigger:heading,start:'top 86%',once:true},onStart:()=>seen.add(heading)});
         if(type)tl.from(type,{y:16,opacity:0,duration:1.55,ease:'sine.out',clearProps:'transform,opacity'});
         if(sub)tl.from(sub,{y:44,clipPath:'inset(100% 0 0 0)',duration:1.25,ease:'power4.out',clearProps:'transform,clipPath'},type ? .3 : 0);
       });
       if(home.hidden){
         // Detail pages unfold like a quiet gallery: text fades first, photographs settle afterward.
         const head=root.querySelector('.detail-head');
         if(!seen.has(head)){
           seen.add(head);
           gsap.from(head.querySelectorAll('.back-link,.eyebrow,h1,.detail-info,.selection-note'),{opacity:0,y:10,duration:1.15,stagger:.12,ease:'sine.out',clearProps:'transform,opacity'});
         }
         root.querySelectorAll('.gallery-item,.video-section figure,.article-content,.pdf-reading>a').forEach((item,i)=>{
           if(seen.has(item))return;
           gsap.from(item,{opacity:0,y:14,duration:1.35,delay:(i%2)*.12,ease:'sine.out',clearProps:'transform,opacity',scrollTrigger:{trigger:item,start:'top 94%',once:true},onStart:()=>seen.add(item)});
         });
       }else root.querySelectorAll('.project-row,.portrait-frame,.about-label h2,.about-copy>p,.about-facts,.skills,.timeline article,.award').forEach(reveal);
       if(!home.hidden&&matchMedia('(min-width: 951px) and (pointer: fine)').matches){
         gsap.to('.paper-exhibit',{y:55,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:1.3}});
       }
       const footer=document.querySelector('.footer');
       if(!seen.has(footer))gsap.timeline({scrollTrigger:{trigger:footer,start:'top 88%',once:true},onStart:()=>seen.add(footer)})
         .from(footer.querySelector('.type-line'),{yPercent:110,xPercent:-8,duration:1.5,ease:'power4.out',clearProps:'transform'})
         .from('.contact-title,.contact-details',{y:45,opacity:0,duration:1.25,stagger:.12,ease:'power4.out',clearProps:'transform,opacity'},.3);
     });
     ScrollTrigger.refresh();
   }
   function schedule(){if(!frame)frame=requestAnimationFrame(build)}
   function refresh(e){if(e.target.tagName==='IMG'&&!refreshFrame)refreshFrame=requestAnimationFrame(()=>{refreshFrame=0;ScrollTrigger.refresh()})}
   document.addEventListener('portfolio:render',schedule);
   document.addEventListener('load',refresh,true);
   schedule();
   return()=>{cancelAnimationFrame(frame);cancelAnimationFrame(refreshFrame);frame=refreshFrame=0;context?.revert();context=null;hero.classList.remove('hero-opening');document.removeEventListener('portfolio:render',schedule);document.removeEventListener('load',refresh,true)};
 });
})();
