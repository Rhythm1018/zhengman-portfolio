const {projects,categories}=window.PORTFOLIO;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=name=>`<i data-lucide="${name}"></i>`;
const icons=()=>window.lucide?.createIcons();
let category=-1,query='',activeProject=null,imageIndex=0,returnFocus=null,savedScroll=0,previewMode='gallery';
const imageURL=(id,thumb=false)=>thumb&&window.MEDIA?.[id]?.thumb?window.MEDIA[id].thumb:typeof id==='number'?`assets/${thumb?'thumb':'work'}-${id}.webp`:`assets/${id}.webp`;
const imageSize=id=>{const m=window.MEDIA?.[id];return m?`width="${m.width}" height="${m.height}"`:''};
const privacyMasks='<span class="name-blur name-blur-lead" aria-hidden="true"></span><span class="name-blur name-blur-tutor" aria-hidden="true"></span>';
const protectImage=(id,html)=>id==='folder3/hands-full'?'<span class="private-art">'+html+privacyMasks+'</span>':html;
const photoCovers=new Set([142,69,23,0,100,105,113]);
function renderFilters(){
 $('#filters').innerHTML=['全部作品',...categories].map((name,i)=>`<button role="tab" id="filter-${i}" aria-controls="project-grid" aria-selected="${category===i-1}" tabindex="${category===i-1?0:-1}" data-category="${i-1}">${name}<sup>${i?projects.filter(p=>p.category===i-1).length:projects.length}</sup></button>`).join('');
 $('#project-grid').setAttribute('aria-labelledby',`filter-${category+1}`);
}
// Keep adjacent covers in related palettes and media; horizontal covers have their own row.
const coverRows=[
 ['menu','dazhou','tianyi','lize','zhuyin','swan','dialect','internship','green-speech','hands','youth-speech','three-colors','knee','letters','teachers','nuclear','motion-9','motion-7','motion-8','motion-4','motion-1','motion-2','feiji'],
 ['type','boundless','film-analysis','infinite','ocean','illustrations','online','motion-5','motion-6'],
 ['bamboo','huzhou','mountains','tea','scent','sanpu','village','gusu'],
 ['luoluo','shadow','liaoxi','integrity','butterfly']
];
function renderProjects(){
 const visible=projects.filter(p=>(category===-1||p.category===category)&&[p.title,p.en,p.desc,...p.tags].join(' ').toLowerCase().includes(query.toLowerCase()));
 const rows=coverRows.map(ids=>ids.map(id=>visible.find(p=>p.id===id)).filter(Boolean));
 const assigned=new Set(coverRows.flat());
 visible.filter(p=>!assigned.has(p.id)).forEach(p=>rows[p.coverFormat==='landscape'?0:1].push(p));
 const card=p=>`<a class="project-link format-${p.coverFormat}" href="#project/${p.id}" aria-label="查看${esc(p.title)}"><div class="project-image cover-${p.coverFormat} ${photoCovers.has(p.cover)?'photo':''}">${p.type==='editorial'?`<div class="editorial-cover"><span class="serial">${p.id==='letters'?'文':'策'}</span><div><h4>${esc(p.title)}</h4><p>${esc(p.en)}</p></div></div>`:protectImage(p.cover??p.images[0],`<img src="${imageURL(p.cover??p.images[0],true)}" alt="${esc(p.title)}作品" loading="lazy" decoding="async" ${imageSize(p.cover??p.images[0])}>`)}<span class="project-number">${String(projects.indexOf(p)+1).padStart(2,'0')} / SELECTED</span>${p.videos.length?`<span class="play-mark">${icon('play')}</span>`:''}<span class="open-arrow">${icon('arrow-up-right')}</span></div><div class="project-meta"><div><h3>${esc(p.title)}</h3><p>${esc(p.en)}</p>${p.selectionNote?'<small class="selection-badge">材料节选</small>':''}</div><div class="project-tags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div></div></a>`;
 $('#project-grid').innerHTML=rows.map((row,i)=>row.length?`<div class="project-row" data-format="${i?'portrait':'landscape'}"><div class="rail-label"><span>${i?'竖版作品 / '+['','墨色与数字','自然与文化','图形与色彩'][i]:'横版作品'}</span><span>${row.length} WORKS</span></div><div class="project-rail-shell"><div class="project-rail" tabindex="0" aria-label="${i?'竖版':'横版'}作品，左右滑动浏览"><div class="rail-track"><div class="rail-group">${row.map(card).join('')}</div></div></div><button class="rail-button rail-prev" aria-label="上一组作品">${icon('arrow-left')}</button><button class="rail-button rail-next" aria-label="下一组作品">${icon('arrow-right')}</button></div></div>`:'').join('');
 $('.empty').hidden=visible.length>0;$('#result-count').textContent=`${visible.length} 个项目`;icons();document.dispatchEvent(new Event('portfolio:render'));
}
$('#filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;category=Number(b.dataset.category);renderFilters();renderProjects();$(`#filter-${category+1}`).focus({preventScroll:true});});
$('#filters').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const n=categories.length+1;category=e.key==='Home'?-1:e.key==='End'?categories.length-1:((category+1+(e.key==='ArrowRight'?1:-1)+n)%n)-1;renderFilters();renderProjects();$(`#filter-${category+1}`).focus();});
$('.search-toggle').addEventListener('click',()=>{const open=$('.search-row').hidden;$('.search-row').hidden=!open;$('.search-toggle').setAttribute('aria-expanded',String(open));if(open)$('#search').focus();else{query='';$('#search').value='';renderProjects()}});
$('#search').addEventListener('input',e=>{query=e.target.value.trim();renderProjects()});
$('#reset-search').addEventListener('click',()=>{category=-1;query='';$('#search').value='';renderFilters();renderProjects()});
function detail(p){
 const siblings=projects.filter(item=>item.category===p.category); const next=siblings[(siblings.indexOf(p)+1)%siblings.length];
 $('#detail-view').innerHTML=`<div class="detail-head"><a class="back-link" href="#works">${icon('arrow-left')} 返回作品</a><p class="eyebrow">${esc(categories[p.category])} / ${esc(p.en)}</p><h1 tabindex="-1">${esc(p.title)}</h1><div class="detail-info"><p>${esc(p.desc)}</p><dl><dt>项目方向</dt><dd>${p.tags.map(esc).join(' / ')}</dd><dt>创作参与</dt><dd>${esc(p.role)}</dd></dl></div>${p.selectionNote?`<p class="selection-note">${esc(p.selectionNote)}</p>`:''}</div><div class="detail-gallery project-${p.id} ${p.layout==='single'?'gallery-single':p.layout==='pair'?'gallery-pair':p.layout==='type-specimen'?'gallery-type':''}">${p.images.map((id,i)=>`<button class="gallery-item ${p.omitNameStrip&&i===0?'omit-names':''}" data-image="${i}" aria-label="放大${esc(p.title)}第${i+1}张图">${protectImage(id,`<img src="${imageURL(id)}" decoding="async" ${imageSize(id)} alt="${esc(p.title)} · 作品图 ${i+1}" loading="${i?'lazy':'eager'}">`)}${p.captions?.[i]?`<span class="image-caption">${esc(p.captions[i])}</span>`:''}</button>`).join('')}</div>${p.videos.length?`<section class="video-section"><h2>影像作品</h2>${p.videos.map(v=>`<figure><video controls playsinline preload="none" ${p.cover!==undefined?`poster="${imageURL(p.cover)}"`:''} aria-label="${esc(v.title)}"><source src="${esc(v.src)}" type="video/mp4"></video><figcaption><span>${esc(v.title)}</span><a href="${esc(v.originalSrc||v.src)}" data-original-video>打开原视频 ${icon('external-link')}</a></figcaption></figure>`).join('')}</section>`:''}${p.sections?p.sections.map(s=>`<section class="article-content"><h2>${esc(s.title)}</h2>${s.paragraphs.map(t=>`<p>${esc(t)}</p>`).join('')}</section>`).join(''):''}${p.article?`<section class="article-content"><h2>文稿与策划节选</h2>${p.article.filter(t=>!/(19857289651|2755684985|身份证|联系电话|手机号码)/.test(t)).slice(0,26).map(t=>`<p>${esc(t)}</p>`).join('')}</section>`:''}${p.pdfImages?`<section class="pdf-reading"><h2>完整设计方案 · PDF逐页阅读</h2><p>点击任意页面放大查看，点击空白处返回。</p>${p.pdfImages.map((id,i)=>`<a href="${imageURL(id)}" data-original-image><img loading="lazy" src="${imageURL(id)}" alt="完整设计方案第${i+1}页"></a>`).join('')}</section>`:''}${p.pdf?`<a class="pdf-link" href="${esc(p.pdf)}" target="_blank" rel="noopener">查看完整设计方案 ${icon('file-text')}</a>`:''}<a class="next-project" href="#project/${next.id}"><div><span>NEXT IN CATEGORY / 同类下一个作品</span><h2>${esc(next.title)}</h2></div>${icon('arrow-up-right')}</a>`;
 $('#detail-view').querySelectorAll('video').forEach(v=>v.addEventListener('play',()=>$('#detail-view').querySelectorAll('video').forEach(other=>{if(other!==v)other.pause()})));
 icons();
}
function route(){
 document.querySelectorAll('#detail-view video').forEach(v=>v.pause());
 const rawHash=decodeURIComponent(location.hash.slice(1)||'home');const match=rawHash.match(/^works\/([0-4])$/);const hash=match?'works':rawHash;if(match){category=Number(match[1]);query='';$('#search').value='';savedScroll=0;renderFilters();renderProjects();}const p=hash.startsWith('project/')?projects.find(p=>p.id===hash.split('/')[1]):null;
 if(hash.startsWith('project/')&&!p){location.replace('#works');return}
 if(p){if(!activeProject)savedScroll=window.scrollY;activeProject=p;$('#home-view').hidden=true;$('#detail-view').hidden=false;detail(p);document.title=`${p.title} · 郑蔓作品集`;window.scrollTo({top:0,behavior:'instant'});$('#detail-view h1').focus({preventScroll:true});}
 else{const wasDetail=!!activeProject;$('#detail-view').querySelectorAll('video').forEach(v=>v.pause());activeProject=null;$('#home-view').hidden=false;$('#detail-view').hidden=true;document.title='郑蔓 ZHENG MAN · 作品集';requestAnimationFrame(()=>{if(hash==='home'){window.scrollTo({top:0,behavior:'instant'})}else if(wasDetail&&hash==='works'&&savedScroll>$('#works').offsetTop){window.scrollTo({top:savedScroll,behavior:'instant'})}else{const target=document.getElementById(hash)||$('#home');target.scrollIntoView({behavior:wasDetail?'instant':'smooth'});}})}
 document.dispatchEvent(new Event('portfolio:render'));
 document.querySelectorAll('[data-nav]').forEach(a=>{const selected=a.dataset.nav===hash||(p&&a.dataset.nav==='works');a.classList.toggle('active',selected);if(selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
}
window.addEventListener('hashchange',()=>{if($('#lightbox').open)$('#lightbox').close();route()});
function openPreview(trigger,mode){
 returnFocus=trigger;previewMode=mode;
 const video=$('#lightbox-video'),image=$('#lightbox-image');
 video.pause();video.hidden=mode!=='video';image.hidden=mode==='video';
 $('.lightbox-art').classList.remove('private-art');image.className='';$('.lightbox-canvas').classList.remove('zoomed');
 $('#zoom-toggle').hidden=mode==='video';$('#zoom-toggle').setAttribute('aria-pressed','false');
 $('#prev-image').hidden=$('#next-image').hidden=mode!=='gallery';
 $('#image-counter').textContent='';$('#image-title').textContent=activeProject.title;
 $('#lightbox').setAttribute('aria-label',mode==='video'?'原视频预览':'作品大图');
 if(mode==='gallery')showImage();
 else if(mode==='video'){
  document.querySelectorAll('#detail-view video').forEach(v=>v.pause());
  video.src=trigger.href;video.setAttribute('aria-label',activeProject.title+' 原视频');video.load();
 }else{image.src=trigger.href;image.alt=trigger.querySelector('img')?.alt||activeProject.title}
 $('#lightbox').showModal();document.body.classList.add('locked');$('#close-lightbox').focus();
}
$('#detail-view').addEventListener('click',e=>{
 const b=e.target.closest('[data-image],[data-original-image],[data-original-video]');if(!b)return;
 e.preventDefault();
 if(b.hasAttribute('data-image')){imageIndex=Number(b.dataset.image);openPreview(b,'gallery')}
 else openPreview(b,b.hasAttribute('data-original-video')?'video':'image');
});
function showImage(){const p=activeProject;if(!p)return;document.querySelector('.lightbox-art').classList.toggle('private-art',p.images[imageIndex]==='folder3/hands-full');$('#lightbox-image').classList.toggle('omit-names',!!p.omitNameStrip&&imageIndex===0);$('#lightbox-image').classList.toggle('poster-trim-blue',p.id==='liaoxi'&&imageIndex===1);$('#lightbox-image').classList.toggle('poster-trim-green',p.id==='liaoxi'&&imageIndex===2);$('#lightbox-image').src=imageURL(p.images[imageIndex]);$('#lightbox-image').alt=p.title+' 第'+(imageIndex+1)+'张';
 $('#image-counter').textContent=String(imageIndex+1).padStart(2,'0')+' / '+String(p.images.length).padStart(2,'0');$('#image-title').textContent=p.title;$('.lightbox-canvas').classList.remove('zoomed');$('#zoom-toggle').setAttribute('aria-pressed','false');$('#prev-image').hidden=$('#next-image').hidden=p.images.length<2;
}
function moveImage(n){if(previewMode!=='gallery')return;imageIndex=(imageIndex+n+activeProject.images.length)%activeProject.images.length;showImage()}
$('#prev-image').onclick=()=>moveImage(-1);$('#next-image').onclick=()=>moveImage(1);$('#close-lightbox').onclick=()=>$('#lightbox').close();
// Compare against the actual media bounds: object-fit letterboxing is empty space too.
$('#lightbox').addEventListener('click',e=>{
 if(e.target.closest('button,video,a'))return;
 const image=$('#lightbox-image');
 if(!image.hidden&&image.naturalWidth){
  const r=image.getBoundingClientRect(),scale=Math.min(r.width/image.naturalWidth,r.height/image.naturalHeight);
  const w=image.naturalWidth*scale,h=image.naturalHeight*scale,x=r.x+(r.width-w)/2,y=r.y+(r.height-h)/2;
  if(e.clientX>=x&&e.clientX<=x+w&&e.clientY>=y&&e.clientY<=y+h)return;
 }
 $('#lightbox').close();
});
$('#lightbox').addEventListener('close',()=>{
 const video=$('#lightbox-video');video.pause();video.removeAttribute('src');video.load();
 document.body.classList.remove('locked');if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
});
$('#lightbox').addEventListener('keydown',e=>{if(previewMode!=='gallery')return;if(e.key==='ArrowLeft'){e.preventDefault();moveImage(-1)}if(e.key==='ArrowRight'){e.preventDefault();moveImage(1)}});
$('#zoom-toggle').onclick=()=>{const zoom=$('.lightbox-canvas').classList.toggle('zoomed');$('#zoom-toggle').setAttribute('aria-pressed',String(zoom))};
let toastTimer;function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600)}
$('#copy-email').onclick=async()=>{try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText('2755684985@qq.com');else{const t=document.createElement('textarea');t.value='2755684985@qq.com';document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok)throw Error('copy failed')}toast('邮箱已复制')}catch{toast('邮箱：2755684985@qq.com')}};
renderFilters();renderProjects();route();icons(); document.querySelector('[data-nav="works"] sup').textContent=projects.length;


